export interface Config {
  host: string;
  port: number;
}

/** Lee la configuración del entorno y falla al arrancar si no es válida. */
export function readConfig(env: Record<string, string | undefined>): Config {
  const rawPort = env.PORT ?? "3000";
  const port = Number(rawPort);
  if (!/^\d+$/.test(rawPort) || port < 1 || port > 65535) {
    throw new Error(`PORT debe ser un número entre 1 y 65535, y es "${rawPort}"`);
  }
  // Mientras no haya inicio de sesión, solo se abre desde el propio equipo.
  return { host: env.HOST || "127.0.0.1", port };
}
