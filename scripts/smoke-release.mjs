// Abre la versión de escritorio como lo haría una persona y comprueba que
// arranca, conserva los datos al reabrirse y restaura una copia.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const windows = process.platform === "win32";
const temp = mkdtempSync(join(tmpdir(), "retenia-"));
// Fuera del repositorio y con espacios: así se ve si falta alguna pieza.
const folder = join(temp, "Mi carpeta");
cpSync(fileURLToPath(new URL("../release/Retenia", import.meta.url)), folder, { recursive: true });

const PORT = "4799";
const URL_BASE = `http://127.0.0.1:${PORT}`;
const DATA_DIR = join(temp, "datos");
const env = { ...process.env, PORT, DATA_DIR, RETENIA_NO_BROWSER: "1" };

function command(name, args) {
  if (!windows) return [process.execPath, [join(folder, "app", "retenia.mjs"), ...args], {}];
  const script = name === "restore" ? "Restaurar copia.cmd" : "Abrir Retenia.cmd";
  const quoted = [join(folder, script), ...args.slice(1)].map((part) => `"${part}"`).join(" ");
  return ["cmd.exe", ["/d", "/s", "/c", `"${quoted}"`], { windowsVerbatimArguments: true }];
}

async function open() {
  const [file, args, options] = command("open", []);
  const child = spawn(file, args, { ...options, env, stdio: ["ignore", "inherit", "inherit"] });
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const ready = await fetch(`${URL_BASE}/api/health`).catch(() => null);
    if (ready?.ok) return child;
    await sleep(200);
  }
  throw new Error("Retenia no arrancó");
}

async function close(child) {
  const closed = new Promise((resolve) => child.once("exit", resolve));
  // Matar el árbol de golpe imita el peor caso: un cierre sin aviso.
  if (windows) spawnSync("taskkill", ["/pid", String(child.pid), "/t", "/f"]);
  else child.kill("SIGKILL");
  await closed;
  await sleep(300);
}

function run(name, args) {
  const [file, list, options] = command(name, args);
  return spawnSync(file, list, { ...options, env, encoding: "utf8", input: "\n", timeout: 30_000 });
}

function owner() {
  const db = new DatabaseSync(join(DATA_DIR, "retenia.db"));
  const { id } = db.prepare("SELECT id FROM users").get();
  db.close();
  return id;
}

let child;
try {
  child = await open();
  const session = await fetch(`${URL_BASE}/api/session`);
  assert.deepEqual(await session.json(), { user: { name: "Retenia" }, local: true });
  const page = await fetch(`${URL_BASE}/ajustes`, { headers: { accept: "text/html" } });
  const script = /src="(\/assets\/[^"]+)"/.exec(await page.text())?.[1];
  assert.equal((await fetch(URL_BASE + script)).status, 200);

  assert.equal(run("open", []).status, 0, "abrirla dos veces no debe fallar");
  const [copy] = readdirSync(join(DATA_DIR, "copias"));
  assert.ok(copy, "debe quedar una copia del día");
  const source = join(DATA_DIR, "copias", copy);
  assert.match(run("restore", ["restore", source]).stderr, /Cierra Retenia/);
  await close(child);
  const id = owner();

  child = await open();
  await close(child);
  assert.equal(owner(), id, "los datos deben seguir ahí al reabrirla");
  assert.match(run("restore", ["restore", source]).stdout, /Copia restaurada/);
  child = await open();
  await close(child);
  child = undefined;
  assert.equal(owner(), id, "la copia debe traer los mismos datos");
  console.log("La versión de escritorio funciona");
} finally {
  if (child) await close(child);
  rmSync(temp, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}
