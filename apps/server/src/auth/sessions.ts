import { createHash, randomBytes } from "node:crypto";
import type { Pool } from "pg";
import type { User } from "./accounts.js";

const DAY_MS = 24 * 60 * 60 * 1000;
export const SESSION_MS = 30 * DAY_MS;

export interface Session {
  user: User;
  /** Indica que se alargó la sesión y hay que volver a enviar la cookie. */
  renewed: boolean;
}

function hashToken(token: string): Buffer {
  return createHash("sha256").update(token).digest();
}

export async function openSession(pool: Pool, userId: string, now: Date): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await pool.query("DELETE FROM sessions WHERE expires_at <= $1", [now]);
  await pool.query("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)", [
    hashToken(token),
    userId,
    new Date(now.getTime() + SESSION_MS),
  ]);
  return token;
}

/** Busca una sesión vigente. Mientras se use, se alarga como mucho una vez al día. */
export async function readSession(pool: Pool, token: string, now: Date): Promise<Session | null> {
  const tokenHash = hashToken(token);
  const result = await pool.query<User & { expires_at: Date }>(
    `SELECT users.id, users.name, sessions.expires_at
     FROM sessions JOIN users ON users.id = sessions.user_id
     WHERE token_hash = $1 AND expires_at > $2`,
    [tokenHash, now],
  );
  const row = result.rows[0];
  if (!row) return null;
  const renewed = row.expires_at.getTime() - now.getTime() < SESSION_MS - DAY_MS;
  if (renewed) {
    await pool.query("UPDATE sessions SET expires_at = $2 WHERE token_hash = $1", [
      tokenHash,
      new Date(now.getTime() + SESSION_MS),
    ]);
  }
  return { user: { id: row.id, name: row.name }, renewed };
}

export async function closeSession(pool: Pool, token: string): Promise<void> {
  await pool.query("DELETE FROM sessions WHERE token_hash = $1", [hashToken(token)]);
}
