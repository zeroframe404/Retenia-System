import { fileURLToPath } from "node:url";
import { readConfig } from "./config.js";
import { start } from "./start.js";

const paths = {
  webRoot: fileURLToPath(new URL("../../web/dist", import.meta.url)),
  migrationsDir: fileURLToPath(new URL("../migrations", import.meta.url)),
};
await start(readConfig(process.env), paths, true);
