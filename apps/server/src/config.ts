export interface Config {
  host: string;
  port: number;
  databaseUrl: string;
  backupDir: string;
  trustProxy: boolean;
}

/** Lee la configuración del entorno y falla al arrancar si no es válida. */
export function readConfig(env: Record<string, string | undefined>): Config {
  const rawPort = env.PORT ?? "3000";
  const port = Number(rawPort);
  if (!/^\d+$/.test(rawPort) || port < 1 || port > 65535) {
    throw new Error(`PORT debe ser un número entre 1 y 65535, y es "${rawPort}"`);
  }
  const databaseUrl = env.DATABASE_URL ?? "";
  // No se muestra el valor recibido porque puede contener la contraseña.
  if (!/^postgres(ql)?:\/\/[^/]+\/.+/.test(databaseUrl) || !URL.canParse(databaseUrl)) {
    throw new Error("DATABASE_URL debe tener la forma postgres://usuario:clave@servidor:5432/base");
  }
  return {
    // Sin HTTPS la clave viajaría a la vista, así que solo se abre desde el propio equipo.
    host: env.HOST || "127.0.0.1",
    port,
    databaseUrl,
    backupDir: env.BACKUP_DIR || "backups",
    trustProxy: env.TRUST_PROXY === "true",
  };
}
