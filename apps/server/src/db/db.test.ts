import { mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createId } from "@retenia/core";
import type { Pool } from "pg";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { backup, connectionEnv, restore } from "./backup.js";
import { type Migration, migrate, readMigrations } from "./migrate.js";
import { createPool, isDatabaseReady } from "./pool.js";
import { createTestDatabase, hasTestDatabase, type TestDatabase } from "./test-database.js";

const NOW = new Date("2026-12-22T16:00:00.000Z");
const ID = createId(NOW.getTime(), new Uint8Array(10));

function fake(version: number, sql: string): Migration {
  return { version, name: `${version}.sql`, sql, checksum: sql };
}

describe("connectionEnv", () => {
  it("descifra los caracteres especiales de la clave", () => {
    expect(connectionEnv("postgres://ana:a%40b%2Fc@db/retenia?sslmode=require")).toEqual({
      PGHOST: "db",
      PGPORT: "5432",
      PGUSER: "ana",
      PGPASSWORD: "a@b/c",
      PGDATABASE: "retenia",
      PGSSLMODE: "require",
    });
  });
});

describe("readMigrations", () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "retenia-"));
  });
  afterEach(() => rm(dir, { recursive: true }));

  it("da la misma huella con fines de línea de Windows", async () => {
    await writeFile(join(dir, "0001_a.sql"), "SELECT 1;\nSELECT 2;\n");
    const [unix] = await readMigrations(dir);
    await writeFile(join(dir, "0001_a.sql"), "SELECT 1;\r\nSELECT 2;\r\n");
    expect((await readMigrations(dir))[0]).toEqual(unix);
  });

  it.each(["0002_salto.sql", "1_corto.sql"])("rechaza el nombre %s", async (file) => {
    await writeFile(join(dir, file), "");
    await expect(readMigrations(dir)).rejects.toThrow(file);
  });
});

describe.skipIf(!hasTestDatabase)("con PostgreSQL", () => {
  const databases: TestDatabase[] = [];
  const pools: Pool[] = [];
  let dir: string;
  let url: string;
  let pool: Pool;

  async function createDatabase() {
    const database = await createTestDatabase();
    databases.push(database);
    const created = createPool(database.url);
    created.on("error", () => {});
    pools.push(created);
    return { url: database.url, pool: created };
  }

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "retenia-"));
    ({ url, pool } = await createDatabase());
  });

  afterEach(async () => {
    await Promise.all(pools.splice(0).map((open) => open.end()));
    await Promise.all(databases.splice(0).map((database) => database.drop()));
    await rm(dir, { recursive: true });
  });

  it("aplica las migraciones reales una sola vez", async () => {
    const migrations = await readMigrations();
    expect(await migrate(pool, migrations)).toEqual(migrations.map(({ name }) => name));
    expect(await migrate(pool, migrations)).toEqual([]);
  });

  it("no migra dos veces si arrancan dos servidores a la vez", async () => {
    const migrations = await readMigrations();
    const results = await Promise.all([migrate(pool, migrations), migrate(pool, migrations)]);
    expect(results.flat()).toHaveLength(migrations.length);
  });

  it("deshace entera una migración que falla y conserva las anteriores", async () => {
    const good = fake(1, "CREATE TABLE buena (n int)");
    const bad = fake(2, "CREATE TABLE a_medias (n int); SELECT 1/0");
    await expect(migrate(pool, [good, bad])).rejects.toThrow("2.sql");
    const { rows } = await pool.query("SELECT to_regclass('buena') b, to_regclass('a_medias') m");
    expect(rows).toEqual([{ b: "buena", m: null }]);
  });

  it("rechaza una migración ya aplicada que cambió, y una base más nueva", async () => {
    await migrate(pool, [fake(1, "SELECT 1")]);
    await expect(migrate(pool, [fake(1, "SELECT 2")])).rejects.toThrow("cambió");
    await expect(migrate(pool, [])).rejects.toThrow("más nueva");
  });

  it("hace una copia antes de cambiar una base en uso, y no migra si la copia falla", async () => {
    const beforeChange = vi.fn(async () => {});
    const first = fake(1, "CREATE TABLE a (n int)");
    const second = fake(2, "CREATE TABLE b (n int)");
    await migrate(pool, [first], { beforeChange });
    expect(beforeChange).not.toHaveBeenCalled();

    beforeChange.mockRejectedValueOnce(new Error("disco lleno"));
    await expect(migrate(pool, [first, second], { beforeChange })).rejects.toThrow("disco lleno");
    expect((await pool.query("SELECT to_regclass('b') b")).rows).toEqual([{ b: null }]);

    expect(await migrate(pool, [first, second], { beforeChange })).toEqual(["2.sql"]);
  });

  it("restaura una copia idéntica en otra base", async () => {
    await migrate(pool, await readMigrations());
    await pool.query("INSERT INTO users (id, name, password_hash) VALUES ($1, $2, $3)", [
      ID,
      "Ñandú «日本»\n'\\",
      "x",
    ]);
    const file = await backup(url, dir, NOW);

    const copy = await createDatabase();
    await restore(copy.url, file);
    for (const query of [
      "SELECT id, name, created_at::text FROM users",
      "SELECT version, name, checksum, applied_at::text FROM schema_migrations ORDER BY version",
      `SELECT table_name, column_name, data_type, is_nullable, column_default
       FROM information_schema.columns WHERE table_schema = 'public' ORDER BY 1, 2`,
      `SELECT conrelid::regclass::text t, pg_get_constraintdef(oid) d FROM pg_constraint
       WHERE connamespace = 'public'::regnamespace ORDER BY 1, 2`,
    ]) {
      const original = (await pool.query(query)).rows;
      expect(original.length).toBeGreaterThan(0);
      expect((await copy.pool.query(query)).rows).toEqual(original);
    }
    expect(await migrate(copy.pool, await readMigrations())).toEqual([]);
  });

  it("no restaura sobre una base con datos", async () => {
    await migrate(pool, await readMigrations());
    const file = await backup(url, dir, NOW);
    await expect(restore(url, file)).rejects.toThrow("no está vacía");
  });

  it("no deja archivos a medias ni muestra la clave si la copia falla", async () => {
    const wrong = new URL(url);
    wrong.password = "clave-equivocada";
    wrong.pathname = "/no_existe";
    const error = await backup(wrong.href, dir, NOW).catch((reason: unknown) => reason);
    expect(String(error)).toContain("pg_dump");
    expect(String(error)).not.toContain("clave-equivocada");
    expect(await readdir(dir)).toEqual([]);
  });

  it("detecta si la base responde", async () => {
    expect(await isDatabaseReady(pool)).toBe(true);
    const closed = createPool("postgres://x:x@127.0.0.1:1/x");
    expect(await isDatabaseReady(closed)).toBe(false);
    await closed.end();
  });
});
