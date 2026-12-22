import { execFile } from "node:child_process";
import { access, mkdir, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import pg from "pg";

const run = promisify(execFile);

/** Los datos de conexión van por el entorno: como argumento se verían en la lista de procesos. */
export function connectionEnv(databaseUrl: string): Record<string, string> {
  const url = new URL(databaseUrl);
  const env: Record<string, string> = {
    PGHOST: url.hostname.replace(/^\[|\]$/g, ""),
    PGPORT: url.port || "5432",
    PGUSER: decodeURIComponent(url.username),
    PGPASSWORD: decodeURIComponent(url.password),
    PGDATABASE: decodeURIComponent(url.pathname.slice(1)),
  };
  const sslMode = url.searchParams.get("sslmode");
  if (sslMode) env.PGSSLMODE = sslMode;
  return env;
}

async function runTool(tool: string, args: string[], databaseUrl?: string): Promise<void> {
  const env = { ...process.env, ...(databaseUrl ? connectionEnv(databaseUrl) : {}) };
  try {
    await run(tool, args, { env, maxBuffer: 64 * 1024 * 1024 });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new Error(`No se encontró ${tool}. Instala las herramientas de PostgreSQL`);
    }
    const detail = (error as { stderr?: string }).stderr?.trim();
    throw new Error(`Falló ${tool}: ${detail || String(error)}`);
  }
}

/** Copia toda la base en un archivo. Solo recibe su nombre final si se pudo leer entero. */
export async function backup(databaseUrl: string, dir: string, now: Date): Promise<string> {
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const file = join(dir, `retenia-${now.toISOString().replaceAll(/[:.]/g, "-")}.dump`);
  const partial = `${file}.partial`;
  try {
    await runTool(
      "pg_dump",
      ["--format=custom", "--no-owner", "--no-privileges", `--file=${partial}`],
      databaseUrl,
    );
    // Sin --dbname, pg_restore recorre el archivo sin tocar ninguna base.
    await runTool("pg_restore", [
      `--file=${process.platform === "win32" ? "NUL" : "/dev/null"}`,
      partial,
    ]);
    await rename(partial, file);
  } catch (error) {
    await rm(partial, { force: true });
    throw error;
  }
  return file;
}

/** Restaura una copia en una base vacía. Nunca escribe sobre datos existentes. */
export async function restore(databaseUrl: string, file: string): Promise<void> {
  await access(file);
  const client = new pg.Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    const result = await client.query(
      "SELECT 1 FROM pg_class WHERE relnamespace = 'public'::regnamespace LIMIT 1",
    );
    if (result.rows.length > 0) {
      throw new Error("La base de destino no está vacía. Crea una nueva y restaura en ella");
    }
  } finally {
    await client.end();
  }
  const { PGDATABASE } = connectionEnv(databaseUrl);
  await runTool(
    "pg_restore",
    ["--single-transaction", "--exit-on-error", "--no-owner", `--dbname=${PGDATABASE}`, file],
    databaseUrl,
  );
}
