import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Pool, PoolClient } from "pg";

export interface Migration {
  version: number;
  name: string;
  sql: string;
  checksum: string;
}

export interface MigrateOptions {
  /** Se ejecuta antes de cambiar una base que ya tenía datos. Si falla, no se migra. */
  beforeChange?: () => Promise<void>;
}

export const migrationsDir = fileURLToPath(new URL("../../migrations", import.meta.url));

// Número arbitrario que evita que dos procesos migren a la vez.
const LOCK_ID = 7_383_664;

export async function readMigrations(dir: string = migrationsDir): Promise<Migration[]> {
  const files = (await readdir(dir)).filter((file) => file.endsWith(".sql")).sort();
  return Promise.all(
    files.map(async (file, index) => {
      const version = Number(/^(\d{4})_[a-z0-9_]+\.sql$/.exec(file)?.[1]);
      if (version !== index + 1) {
        throw new Error(`La migración ${file} no sigue la numeración 0001_nombre.sql sin saltos`);
      }
      // Windows puede guardar los archivos con otro fin de línea.
      const sql = (await readFile(join(dir, file), "utf8")).replaceAll("\r\n", "\n");
      const checksum = createHash("sha256").update(sql).digest("hex");
      return { version, name: file, sql, checksum };
    }),
  );
}

/** Aplica las migraciones pendientes, cada una en su transacción, y devuelve sus nombres. */
export async function migrate(
  pool: Pool,
  migrations: Migration[],
  options: MigrateOptions = {},
): Promise<string[]> {
  const client = await pool.connect();
  try {
    await client.query("SELECT pg_advisory_lock($1)", [LOCK_ID]);
    const applied = await readApplied(client);
    const pending = migrations.slice(applied.length);
    assertSameHistory(applied, migrations);
    if (pending.length > 0 && applied.length > 0) await options.beforeChange?.();
    for (const migration of pending) await apply(client, migration);
    return pending.map((migration) => migration.name);
  } finally {
    // Cerrar la conexión libera también el bloqueo.
    client.release(true);
  }
}

type AppliedMigration = Pick<Migration, "version" | "name" | "checksum">;

async function readApplied(client: PoolClient): Promise<AppliedMigration[]> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version integer PRIMARY KEY,
      name text NOT NULL,
      checksum text NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    )`);
  const result = await client.query<AppliedMigration>(
    "SELECT version, name, checksum FROM schema_migrations ORDER BY version",
  );
  return result.rows;
}

function assertSameHistory(applied: AppliedMigration[], migrations: Migration[]): void {
  for (const [index, row] of applied.entries()) {
    const migration = migrations[index];
    if (!migration) {
      throw new Error(`La base de datos es más nueva que esta versión de Retenia (${row.name})`);
    }
    if (row.version !== migration.version || row.checksum !== migration.checksum) {
      throw new Error(`La migración ${row.name} cambió después de aplicarse. Crea una nueva`);
    }
  }
}

async function apply(client: PoolClient, migration: Migration): Promise<void> {
  await client.query("BEGIN");
  try {
    await client.query(migration.sql);
    await client.query(
      "INSERT INTO schema_migrations (version, name, checksum) VALUES ($1, $2, $3)",
      [migration.version, migration.name, migration.checksum],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw new Error(`Falló la migración ${migration.name}`, { cause: error });
  }
}
