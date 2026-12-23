import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { backup, backupIfDue, restore } from "./backup.js";
import { openDatabase } from "./database.js";
import { type Migration, migrate, readMigrations } from "./migrate.js";

const REAL = fileURLToPath(new URL("../../migrations", import.meta.url));
const NOW = new Date("2026-12-22T16:00:00.000Z");
const HOUR_MS = 60 * 60 * 1000;
const after = (hours: number) => new Date(NOW.getTime() + hours * HOUR_MS);

let dir: string;
let file: string;
let copies: string;
const open: DatabaseSync[] = [];

function openTest(path: string): DatabaseSync {
  const db = openDatabase(path);
  open.push(db);
  return db;
}

function fake(version: number, sql: string): Migration {
  return { version, name: `${version}.sql`, sql, checksum: sql };
}

function tables(db: DatabaseSync): unknown[] {
  return db
    .prepare("SELECT name FROM sqlite_schema WHERE type = 'table' AND length(name) = 1")
    .all()
    .map((row) => row.name);
}

function dump(db: DatabaseSync): unknown {
  const schema = db.prepare("SELECT name, sql FROM sqlite_schema ORDER BY name").all();
  const read = (table: string) => db.prepare(`SELECT * FROM ${table}`).all();
  return { schema, users: read("users"), migrations: read("schema_migrations") };
}

function addUser(db: DatabaseSync, name: string): void {
  db.prepare("INSERT INTO users (id, name, created_at) VALUES (?, ?, 0)").run(name, name);
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "retenia-"));
  file = join(dir, "datos", "retenia.db");
  copies = join(dir, "copias");
});

afterEach(() => {
  // Windows no deja borrar una base abierta.
  for (const db of open.splice(0)) if (db.isOpen) db.close();
  rmSync(dir, { recursive: true });
});

describe("readMigrations", () => {
  it("da la misma huella con fines de línea de Windows", () => {
    writeFileSync(join(dir, "0001_a.sql"), "SELECT 1;\nSELECT 2;\n");
    const [unix] = readMigrations(dir);
    writeFileSync(join(dir, "0001_a.sql"), "SELECT 1;\r\nSELECT 2;\r\n");
    expect(readMigrations(dir)[0]).toEqual(unix);
  });

  it.each(["0002_salto.sql", "1_corto.sql"])("rechaza el nombre %s", (name) => {
    writeFileSync(join(dir, name), "");
    expect(() => readMigrations(dir)).toThrow(name);
  });
});

describe("migrate", () => {
  it("aplica las migraciones reales una sola vez, aunque haya dos procesos", () => {
    const migrations = readMigrations(REAL);
    expect(migrate(openTest(file), migrations)).toEqual(migrations.map(({ name }) => name));
    expect(migrate(openTest(file), migrations)).toEqual([]);
  });

  it("deshace entera una migración que falla y conserva las anteriores", () => {
    const db = openTest(file);
    const bad = fake(2, "CREATE TABLE b (n INTEGER); SELECT * FROM no_existe");
    expect(() => migrate(db, [fake(1, "CREATE TABLE a (n INTEGER)"), bad])).toThrow("2.sql");
    expect(tables(db)).toEqual(["a"]);
  });

  it("rechaza una migración ya aplicada que cambió, y una base más nueva", () => {
    const db = openTest(file);
    migrate(db, [fake(1, "SELECT 1")]);
    expect(() => migrate(db, [fake(1, "SELECT 2")])).toThrow("cambió");
    expect(() => migrate(db, [])).toThrow("más nueva");
  });

  it("copia antes de cambiar una base en uso, y no migra si la copia falla", () => {
    const db = openTest(file);
    const beforeChange = vi.fn();
    const first = fake(1, "CREATE TABLE a (n INTEGER)");
    const second = fake(2, "CREATE TABLE b (n INTEGER)");
    migrate(db, [first], beforeChange);
    expect(beforeChange).not.toHaveBeenCalled();

    beforeChange.mockImplementationOnce(() => {
      throw new Error("disco lleno");
    });
    expect(() => migrate(db, [first, second], beforeChange)).toThrow("disco lleno");
    expect(tables(db)).toEqual(["a"]);
    expect(migrate(db, [first, second], beforeChange)).toEqual(["2.sql"]);
  });
});

describe("copias", () => {
  function openMigrated(): DatabaseSync {
    const db = openTest(file);
    migrate(db, readMigrations(REAL));
    return db;
  }

  it("restaura una base idéntica y guarda lo que había", () => {
    const db = openMigrated();
    addUser(db, "Ñandú «日本»\n'\\");
    const original = dump(db);
    const copy = backup(db, copies, NOW);
    addUser(db, "después");
    db.close();

    const previous = restore(copy, file, copies, after(1));
    expect(dump(openTest(file))).toEqual(original);
    expect(JSON.stringify(dump(openTest(previous ?? "")))).toContain("después");
  });

  it("restaura en una computadora sin datos", () => {
    const db = openMigrated();
    const copy = backup(db, copies, NOW);
    const target = join(dir, "nueva", "retenia.db");
    expect(restore(copy, target, copies, NOW)).toBeNull();
    expect(dump(openTest(target))).toEqual(dump(db));
  });

  it("no toca los datos si el archivo no es una copia sana", () => {
    const db = openMigrated();
    addUser(db, "Ana");
    const original = dump(db);
    db.close();
    const bad = join(dir, "foto.db");
    writeFileSync(bad, "esto no es una base de datos".repeat(50));
    expect(() => restore(bad, file, copies, NOW)).toThrow("copia sana");
    expect(() => restore(join(dir, "nada.db"), file, copies, NOW)).toThrow("No existe");
    expect(dump(openTest(file))).toEqual(original);
  });

  it("copia una vez por día y conserva las 30 más recientes", () => {
    const db = openMigrated();
    expect(backupIfDue(db, copies, NOW)).not.toBeNull();
    expect(backupIfDue(db, copies, after(23))).toBeNull();
    writeFileSync(join(copies, "ajeno.txt"), "no se borra");
    for (let day = 1; day <= 31; day += 1) {
      expect(backupIfDue(db, copies, after(24 * day))).not.toBeNull();
    }
    const files = readdirSync(copies).sort();
    expect(files).toHaveLength(31);
    expect(files[0]).toBe("ajeno.txt");
    expect(files[1]).toContain("2026-12-24");
  });
});
