import { fileURLToPath } from "node:url";
import { buildApp } from "./app.js";
import { readConfig } from "./config.js";

const config = readConfig(process.env);
const webRoot = fileURLToPath(new URL("../../web/dist", import.meta.url));
const app = await buildApp({ webRoot, logger: true });

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => {
    app.close().then(
      () => process.exit(0),
      () => process.exit(1),
    );
  });
}

await app.listen(config);
