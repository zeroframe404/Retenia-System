import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { transaction } from "./database.js";

export interface Migration {
  version: number;
  name: string;
  sql: string;
  checksum: string;
}

type AppliedMigration = Pick<Migration, "version" | "name" | "checksum">;

export function readMigrations(dir: string): Migration[] {
  const files = readdirSync(dir)
    .filter((file) => file.endsWith(".sql"))
    .sort();
  return files.map((file, index) => {
    const version = Number(/^(\d{4})_[a-z0-9_]+\.sql$/.exec(file)?.[1]);
    if (version !== index + 1) {
      throw new Error(`La migración ${file} no sigue la numeración 0001_nombre.sql sin saltos`);
    }
    // Windows puede guardar los archivos con otro fin de línea.
    const sql = readFileSync(join(dir, file), "utf8").replaceAll("\r\n", "\n");
    const checksum = createHash("sha256").update(sql).digest("hex");
    return { version, name: file, sql, checksum };
  });
}

/**
 * Aplica las migraciones pendientes, cada una entera o nada, y devuelve sus
 * nombres. Antes de cambiar una base en uso llama a `beforeChange`; si esa
 * llamada falla, no se cambia nada.
 */
export function migrate(
  db: DatabaseSync,
  migrations: Migration[],
  beforeChange?: () => void,
): string[] {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      checksum TEXT NOT NULL,
      applied_at INTEGER NOT NULL
    ) STRICT`);
  const applied = readApplied(db);
  assertSameHistory(applied, migrations);
  const pending = migrations.slice(applied.length);
  if (pending.length > 0 && applied.length > 0) beforeChange?.();
  return pending.filter((migration) => apply(db, migration)).map(({ name }) => name);
}

function readApplied(db: DatabaseSync): AppliedMigration[] {
  return db
    .prepare("SELECT version, name, checksum FROM schema_migrations ORDER BY version")
    .all() as unknown as AppliedMigration[];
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

/** Devuelve falso si otro proceso la aplicó mientras se esperaba el turno. */
function apply(db: DatabaseSync, migration: Migration): boolean {
  try {
    return transaction(db, () => {
      const done = db
        .prepare("SELECT 1 FROM schema_migrations WHERE version = ?")
        .get(migration.version);
      if (done) return false;
      db.exec(migration.sql);
      db.prepare(
        "INSERT INTO schema_migrations (version, name, checksum, applied_at) VALUES (?, ?, ?, ?)",
      ).run(migration.version, migration.name, migration.checksum, Date.now());
      return true;
    });
  } catch (error) {
    throw new Error(`Falló la migración ${migration.name}`, { cause: error });
  }
}
