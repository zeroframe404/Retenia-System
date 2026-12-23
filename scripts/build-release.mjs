// Arma la carpeta de escritorio: un solo archivo de servidor, sin node_modules.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const release = join(root, "release", "Retenia");
const app = join(release, "app");

rmSync(release, { recursive: true, force: true });
mkdirSync(release, { recursive: true });

await build({
  configFile: false,
  root,
  logLevel: "warn",
  ssr: { noExternal: true, target: "node" },
  build: {
    ssr: join(root, "apps", "server", "dist", "desktop.js"),
    outDir: app,
    target: "node26",
    rollupOptions: { output: { entryFileNames: "retenia.mjs", codeSplitting: false } },
  },
});

cpSync(join(root, "apps", "web", "dist"), join(app, "web"), { recursive: true });
cpSync(join(root, "apps", "server", "migrations"), join(app, "migrations"), { recursive: true });
for (const name of readdirSync(join(root, "desktop"))) {
  // Windows necesita sus propios fines de línea en los .cmd.
  const text = readFileSync(join(root, "desktop", name), "utf8").replaceAll(/\r?\n/g, "\r\n");
  writeFileSync(join(release, name), text);
}
console.log(`Lista en ${release}`);
