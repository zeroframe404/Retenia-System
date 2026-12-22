import type { Pool } from "pg";
import type { Config } from "../config.js";
import { backup } from "./backup.js";
import { migrate, readMigrations } from "./migrate.js";

/** Aplica las migraciones pendientes, con una copia previa si la base ya estaba en uso. */
export async function migrateWithBackup(
  pool: Pool,
  config: Pick<Config, "databaseUrl" | "backupDir">,
): Promise<string[]> {
  return migrate(pool, await readMigrations(), {
    beforeChange: async () => {
      await backup(config.databaseUrl, config.backupDir, new Date());
    },
  });
}
