import { join } from "node:path";

export interface Config {
  host: string;
  port: number;
  databaseFile: string;
  backupDir: string;
  /** Claves de servicios externos, aparte de la base y de sus copias. */
  keysFile: string;
  trustProxy: boolean;
  /** Uso en la propia computadora, sin pedir nombre ni clave. */
  local: boolean;
}

const LOOPBACK = new Set(["127.0.0.1", "::1", "localhost"]);

/** Lee la configuración del entorno y falla al arrancar si no es válida. */
export function readConfig(env: Record<string, string | undefined>): Config {
  const rawPort = env.PORT ?? "3000";
  const port = Number(rawPort);
  if (!/^\d+$/.test(rawPort) || port < 1 || port > 65535) {
    throw new Error(`PORT debe ser un número entre 1 y 65535, y es "${rawPort}"`);
  }
  const host = env.HOST || "127.0.0.1";
  const dataDir = env.DATA_DIR || "data";
  const trustProxy = env.TRUST_PROXY === "true";
  return {
    host,
    port,
    databaseFile: join(dataDir, "retenia.db"),
    backupDir: join(dataDir, "copias"),
    keysFile: join(dataDir, "claves.json"),
    trustProxy,
    // Si se puede llegar desde otro equipo, directamente o por un proxy, la
    // clave es obligatoria y ninguna variable lo cambia.
    local: LOOPBACK.has(host) && !trustProxy && env.REQUIRE_LOGIN !== "true",
  };
}
