import { fileURLToPath } from "node:url";
import { buildApp } from "./app.js";
import { readConfig } from "./config.js";
import { createPool } from "./db/pool.js";
import { migrateWithBackup } from "./db/setup.js";

const config = readConfig(process.env);
const webRoot = fileURLToPath(new URL("../../web/dist", import.meta.url));
const pool = createPool(config.databaseUrl);
const app = await buildApp({ pool, webRoot, logger: true, trustProxy: config.trustProxy });
// Sin este aviso, perder una conexión inactiva cerraría el servidor.
pool.on("error", (error) => app.log.error(error, "Se perdió una conexión con la base de datos"));
app.addHook("onClose", () => pool.end());

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => {
    app.close().then(
      () => process.exit(0),
      () => process.exit(1),
    );
  });
}

const applied = await migrateWithBackup(pool, config);
if (applied.length > 0) app.log.info({ applied }, "Migraciones aplicadas");

await app.listen({ host: config.host, port: config.port });
