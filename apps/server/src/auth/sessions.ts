import { createHash, randomBytes } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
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

export function openSession(db: DatabaseSync, userId: string, now: Date): string {
  const token = randomBytes(32).toString("base64url");
  db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(now.getTime());
  db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(
    hashToken(token),
    userId,
    now.getTime() + SESSION_MS,
  );
  return token;
}

/** Busca una sesión vigente. Mientras se use, se alarga como mucho una vez al día. */
export function readSession(db: DatabaseSync, token: string, now: Date): Session | null {
  const tokenHash = hashToken(token);
  const row = db
    .prepare(
      `SELECT users.id, users.name, sessions.expires_at AS expiresAt
       FROM sessions JOIN users ON users.id = sessions.user_id
       WHERE token_hash = ? AND expires_at > ?`,
    )
    .get(tokenHash, now.getTime()) as (User & { expiresAt: number }) | undefined;
  if (!row) return null;
  const renewed = row.expiresAt - now.getTime() < SESSION_MS - DAY_MS;
  if (renewed) {
    db.prepare("UPDATE sessions SET expires_at = ? WHERE token_hash = ?").run(
      now.getTime() + SESSION_MS,
      tokenHash,
    );
  }
  return { user: { id: row.id, name: row.name }, renewed };
}

export function closeSession(db: DatabaseSync, token: string): void {
  db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
}
