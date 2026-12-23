import { randomBytes } from "node:crypto";
import { createId } from "@retenia/core";
import type { Pool } from "pg";
import {
  hashPassword,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  verifyPassword,
} from "./password.js";

export interface User {
  id: string;
  name: string;
}

// Se compara contra esta clave si el nombre no existe, para tardar lo mismo.
const decoy = hashPassword(randomBytes(16).toString("hex"));

export async function hasAccount(pool: Pool): Promise<boolean> {
  const result = await pool.query("SELECT 1 FROM users LIMIT 1");
  return result.rows.length > 0;
}

export async function findByCredentials(
  pool: Pool,
  name: string,
  password: string,
): Promise<User | null> {
  const result = await pool.query<User & { password_hash: string }>(
    "SELECT id, name, password_hash FROM users WHERE lower(name) = lower($1)",
    [name.trim()],
  );
  const row = result.rows[0];
  const valid = await verifyPassword(password, row?.password_hash ?? (await decoy));
  return row && valid ? { id: row.id, name: row.name } : null;
}

function assertPassword(password: string): void {
  if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    throw new Error(
      `La clave debe tener entre ${MIN_PASSWORD_LENGTH} y ${MAX_PASSWORD_LENGTH} caracteres`,
    );
  }
}

/** Crea la única cuenta de Retenia. Falla si ya existe. */
export async function createAccount(pool: Pool, name: string, password: string): Promise<void> {
  const cleanName = name.trim();
  if (cleanName === "") throw new Error("El nombre no puede estar vacío");
  assertPassword(password);
  const hash = await hashPassword(password);
  const id = createId(Date.now(), randomBytes(10));
  const result = await pool.query(
    `INSERT INTO users (id, name, password_hash)
     SELECT $1, $2, $3 WHERE NOT EXISTS (SELECT 1 FROM users)`,
    [id, cleanName, hash],
  );
  if (result.rowCount !== 1) throw new Error("Ya hay una cuenta. Usa account:password");
}

/** Cambia la clave y cierra todas las sesiones abiertas. */
export async function changePassword(pool: Pool, password: string): Promise<void> {
  assertPassword(password);
  const hash = await hashPassword(password);
  // Una sola instrucción, para que no quede la clave nueva con sesiones viejas.
  const result = await pool.query(
    `WITH closed AS (DELETE FROM sessions)
     UPDATE users SET password_hash = $1`,
    [hash],
  );
  if (result.rowCount === 0) throw new Error("Todavía no hay una cuenta. Usa account:create");
}
