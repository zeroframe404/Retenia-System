import { randomBytes } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { createId } from "@retenia/core";
import { transaction } from "../db/database.js";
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

const LOCAL_NAME = "Retenia";

// Se compara contra esta clave si el nombre no existe, para tardar lo mismo.
let decoy: Promise<string> | undefined;

function insertUser(db: DatabaseSync, name: string, passwordHash: string | null): User {
  const user = { id: createId(Date.now(), randomBytes(10)), name };
  db.prepare("INSERT INTO users (id, name, password_hash, created_at) VALUES (?, ?, ?, ?)").run(
    user.id,
    user.name,
    passwordHash,
    Date.now(),
  );
  return user;
}

export function hasAccount(db: DatabaseSync): boolean {
  return db.prepare("SELECT 1 FROM users WHERE password_hash IS NOT NULL").get() !== undefined;
}

/** El dueño de los datos en el uso local. Es el mismo si después se le pone clave. */
export function ensureLocalUser(db: DatabaseSync): User {
  return transaction(db, () => {
    const row = db.prepare("SELECT id, name FROM users").get() as User | undefined;
    return row ? { id: row.id, name: row.name } : insertUser(db, LOCAL_NAME, null);
  });
}

export async function findByCredentials(
  db: DatabaseSync,
  name: string,
  password: string,
): Promise<User | null> {
  const row = db
    .prepare("SELECT id, name, password_hash AS hash FROM users WHERE name = ?")
    .get(name.trim()) as (User & { hash: string | null }) | undefined;
  decoy ??= hashPassword(randomBytes(16).toString("hex"));
  const valid = await verifyPassword(password, row?.hash ?? (await decoy));
  return row?.hash && valid ? { id: row.id, name: row.name } : null;
}

function assertPassword(password: string): void {
  if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    throw new Error(
      `La clave debe tener entre ${MIN_PASSWORD_LENGTH} y ${MAX_PASSWORD_LENGTH} caracteres`,
    );
  }
}

/** Crea la única cuenta. Si ya hay datos de uso local, pasan a ser suyos. */
export async function createAccount(
  db: DatabaseSync,
  name: string,
  password: string,
): Promise<void> {
  const cleanName = name.trim();
  if (cleanName === "") throw new Error("El nombre no puede estar vacío");
  assertPassword(password);
  const hash = await hashPassword(password);
  transaction(db, () => {
    if (hasAccount(db)) throw new Error("Ya hay una cuenta. Usa account:password");
    const local = db
      .prepare("UPDATE users SET name = ?, password_hash = ?")
      .run(cleanName, hash).changes;
    if (local === 0) insertUser(db, cleanName, hash);
  });
}

/** Cambia la clave y cierra todas las sesiones abiertas. */
export async function changePassword(db: DatabaseSync, password: string): Promise<void> {
  assertPassword(password);
  const hash = await hashPassword(password);
  transaction(db, () => {
    if (!hasAccount(db)) throw new Error("Todavía no hay una cuenta. Usa account:create");
    db.prepare("UPDATE users SET password_hash = ?").run(hash);
    db.exec("DELETE FROM sessions");
  });
}
