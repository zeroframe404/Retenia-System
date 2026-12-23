import { copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { openDatabase } from "./database.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const KEEP = 30;
const NAME = /^retenia-(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z\.db$/;

/** Copia la base aunque esté en uso. El archivo recibe su nombre final si quedó sano. */
export function backup(db: DatabaseSync, dir: string, now: Date): string {
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `retenia-${now.toISOString().replaceAll(/[:.]/g, "-")}.db`);
  const partial = `${file}.partial`;
  rmSync(partial, { force: true });
  try {
    db.prepare("VACUUM INTO ?").run(partial);
    assertHealthy(partial);
    renameSync(partial, file);
  } catch (error) {
    rmSync(partial, { force: true });
    throw error;
  }
  return file;
}

/** Hace una copia si la última tiene más de un día, y conserva las 30 más recientes. */
export function backupIfDue(db: DatabaseSync, dir: string, now: Date): string | null {
  const files = existsSync(dir) ? readdirSync(dir).filter((name) => NAME.test(name)) : [];
  const last = Math.max(0, ...files.map(backupTime));
  if (now.getTime() - last < DAY_MS) return null;
  const file = backup(db, dir, now);
  for (const old of files.sort().slice(0, Math.max(0, files.length + 1 - KEEP))) {
    rmSync(join(dir, old));
  }
  return file;
}

function backupTime(name: string): number {
  return Date.parse(name.replace(NAME, "$1T$2:$3:$4.$5Z"));
}

function assertHealthy(file: string): void {
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    const { integrity_check: result } = db.prepare("PRAGMA integrity_check").get() ?? {};
    if (result !== "ok") throw new Error(`integrity_check: ${result}`);
    db.prepare("SELECT version FROM schema_migrations").all();
  } catch (error) {
    throw new Error(`${file} no es una copia sana de Retenia`, { cause: error });
  } finally {
    db.close();
  }
}

/**
 * Reemplaza la base por una copia, con Retenia cerrada. Lo que había se guarda
 * antes como otra copia, y se devuelve dónde quedó.
 */
export function restore(
  source: string,
  databaseFile: string,
  backupDir: string,
  now: Date,
): string | null {
  if (!existsSync(source)) throw new Error(`No existe el archivo ${source}`);
  assertHealthy(source);
  mkdirSync(dirname(databaseFile), { recursive: true });
  const incoming = `${databaseFile}.partial`;
  copyFileSync(source, incoming);
  let previous: string | null = null;
  if (existsSync(databaseFile)) {
    const db = openDatabase(databaseFile);
    try {
      previous = backup(db, backupDir, now);
    } finally {
      db.close();
    }
  }
  // Son de la base anterior: junto a la restaurada la dañarían.
  for (const suffix of ["-wal", "-shm"]) rmSync(databaseFile + suffix, { force: true });
  renameSync(incoming, databaseFile);
  return previous;
}
