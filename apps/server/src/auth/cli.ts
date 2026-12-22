import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { readConfig } from "../config.js";
import { createPool } from "../db/pool.js";
import { migrateWithBackup } from "../db/setup.js";
import { changePassword, createAccount } from "./accounts.js";

const isTerminal = process.stdin.isTTY === true;
let hidden = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stdout.write(chunk);
    done();
  },
});
const prompt = createInterface({ input: process.stdin, output, terminal: isTerminal });
// Se leen como líneas para aceptar también datos enviados por otro programa.
const lines = prompt[Symbol.asyncIterator]();

async function ask(question: string, secret = false): Promise<string> {
  process.stdout.write(question);
  hidden = secret;
  const line = await lines.next();
  hidden = false;
  if (secret) process.stdout.write("\n");
  return line.done ? "" : line.value;
}

async function askPassword(): Promise<string> {
  const password = await ask("Clave (mínimo 12 caracteres, no se ve al escribir): ", true);
  if (password !== (await ask("Repite la clave: ", true)))
    throw new Error("Las claves no coinciden");
  return password;
}

async function main(command: string | undefined): Promise<string> {
  const config = readConfig(process.env);
  const pool = createPool(config.databaseUrl);
  try {
    await migrateWithBackup(pool, config);
    if (command === "create") {
      await createAccount(pool, await ask("Nombre para entrar: "), await askPassword());
      return "Cuenta creada. Ya puedes entrar a Retenia";
    }
    if (command === "password") {
      await changePassword(pool, await askPassword());
      return "Clave cambiada. Se cerraron todas las sesiones";
    }
    throw new Error("Uso: account:create | account:password");
  } finally {
    await pool.end();
  }
}

try {
  console.log(await main(process.argv[2]));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  prompt.close();
}
