import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { fileURLToPath } from "node:url";
import { readConfig } from "../config.js";
import { prepareDatabase } from "../start.js";
import { changePassword, createAccount } from "./accounts.js";

const migrationsDir = fileURLToPath(new URL("../../migrations", import.meta.url));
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
  const db = prepareDatabase(config, migrationsDir);
  try {
    if (command === "create") {
      await createAccount(db, await ask("Nombre para entrar: "), await askPassword());
      return "Cuenta creada. Ya puedes entrar a Retenia";
    }
    if (command === "password") {
      await changePassword(db, await askPassword());
      return "Clave cambiada. Se cerraron todas las sesiones";
    }
    throw new Error("Uso: account:create | account:password");
  } finally {
    db.close();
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
