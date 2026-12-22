import { readConfig } from "../config.js";
import { backup, restore } from "./backup.js";
import { migrate, readMigrations } from "./migrate.js";
import { createPool } from "./pool.js";

const USAGE = "Uso: db:migrate | db:backup | db:restore -- <archivo>";

async function main([command, file]: string[]): Promise<string> {
  const { databaseUrl, backupDir } = readConfig(process.env);
  if (command === "backup") {
    return `Copia guardada en ${await backup(databaseUrl, backupDir, new Date())}`;
  }
  if (command === "restore" && file) {
    await restore(databaseUrl, file);
    return `Copia restaurada desde ${file}`;
  }
  if (command === "migrate") {
    const pool = createPool(databaseUrl);
    try {
      const names = await migrate(pool, await readMigrations(), {
        beforeChange: async () => {
          await backup(databaseUrl, backupDir, new Date());
        },
      });
      return names.length > 0 ? `Aplicadas: ${names.join(", ")}` : "No hay migraciones pendientes";
    } finally {
      await pool.end();
    }
  }
  throw new Error(USAGE);
}

try {
  console.log(await main(process.argv.slice(2)));
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
