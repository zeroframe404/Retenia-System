import { spawn } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { readConfig } from "./config.js";
import { restore } from "./db/backup.js";
import { start } from "./start.js";

// Entrada de la versión de escritorio. scripts/build-release.mjs la junta con
// sus dependencias y deja al lado las carpetas web y migrations.

function defaultDataDir(): string {
  if (process.platform === "win32") {
    return join(process.env.LOCALAPPDATA ?? join(homedir(), "AppData", "Local"), "Retenia");
  }
  return join(homedir(), ".local", "share", "retenia");
}

async function isRunning(url: string): Promise<boolean> {
  try {
    const response = await fetch(`${url}/api/health`, { signal: AbortSignal.timeout(2_000) });
    const body = (await response.json()) as { app?: string };
    return body.app === "retenia";
  } catch {
    return false;
  }
}

function openBrowser(url: string): void {
  if (process.env.RETENIA_NO_BROWSER) return;
  const [command, args] =
    process.platform === "win32"
      ? ["rundll32", ["url.dll,FileProtocolHandler", url]]
      : [process.platform === "darwin" ? "open" : "xdg-open", [url]];
  const child = spawn(command as string, args as string[], { detached: true, stdio: "ignore" });
  child.on("error", () => console.log(`Abre ${url} en tu navegador.`));
  child.unref();
}

async function main([command, file]: string[]): Promise<void> {
  const config = readConfig({
    PORT: process.env.PORT ?? "4750",
    DATA_DIR: process.env.DATA_DIR ?? defaultDataDir(),
  });
  const url = `http://${config.host}:${config.port}`;
  const running = await isRunning(url);

  if (command === "restore") {
    if (!file) throw new Error("Arrastra una copia sobre «Restaurar copia» para restaurarla.");
    if (running) throw new Error("Cierra Retenia antes de restaurar una copia.");
    const previous = restore(file, config.databaseFile, config.backupDir, new Date());
    console.log("Copia restaurada. Ya puedes abrir Retenia.");
    if (previous) console.log(`Lo que tenías antes quedó guardado en ${previous}`);
    return;
  }

  if (running) {
    openBrowser(url);
    return;
  }
  const paths = {
    webRoot: fileURLToPath(new URL("./web", import.meta.url)),
    migrationsDir: fileURLToPath(new URL("./migrations", import.meta.url)),
  };
  try {
    await start(config, paths, { level: "error" });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EADDRINUSE") throw error;
    throw new Error(`Otro programa ya usa el puerto ${config.port}. Ciérralo y vuelve a probar.`);
  }
  console.log(`Retenia está abierta en ${url}`);
  console.log(`Tus datos y sus copias están en ${join(config.backupDir, "..")}`);
  console.log("Cierra esta ventana para apagarla.");
  openBrowser(url);
}

try {
  await main(process.argv.slice(2));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  if (error instanceof Error && error.cause) console.error(error.cause);
  process.exitCode = 1;
}
