import type { DatabaseSync } from "node:sqlite";
import type { FastifyInstance } from "fastify";
import { type AppOptions, buildApp } from "./app.js";
import type { Config } from "./config.js";
import { backup, backupIfDue } from "./db/backup.js";
import { openDatabase } from "./db/database.js";
import { migrate, readMigrations } from "./db/migrate.js";

export interface Paths {
  webRoot: string;
  migrationsDir: string;
}

/** Abre la base al día, con una copia previa si hay que cambiarla. */
export function prepareDatabase(config: Config, migrationsDir: string): DatabaseSync {
  const db = openDatabase(config.databaseFile);
  try {
    migrate(db, readMigrations(migrationsDir), () => backup(db, config.backupDir, new Date()));
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

/** Arranca Retenia y la deja lista para cerrarse bien al recibir la señal de salida. */
export async function start(
  config: Config,
  paths: Paths,
  logger: NonNullable<AppOptions["logger"]>,
): Promise<FastifyInstance> {
  const db = prepareDatabase(config, paths.migrationsDir);
  const { local, trustProxy, keysFile } = config;
  const app = await buildApp({
    db,
    local,
    trustProxy,
    webRoot: paths.webRoot,
    logger,
    ai: { keysFile },
  });
  app.addHook("onClose", async () => db.close());
  try {
    await app.listen({ host: config.host, port: config.port });
  } catch (error) {
    await app.close();
    throw error;
  }

  try {
    backupIfDue(db, config.backupDir, new Date());
  } catch (error) {
    // Sin copia se puede estudiar igual, pero hay que decirlo.
    app.log.error(error, "No se pudo hacer la copia de seguridad diaria");
  }

  // SIGHUP llega en Windows al cerrar la ventana.
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) {
    process.once(signal, () => {
      app.close().then(
        () => process.exit(0),
        () => process.exit(1),
      );
    });
  }
  return app;
}
