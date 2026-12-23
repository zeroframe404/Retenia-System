import type { DatabaseSync } from "node:sqlite";
import cookie from "@fastify/cookie";
import rateLimit from "@fastify/rate-limit";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { findByCredentials, hasAccount, type User } from "./accounts.js";
import { registerLocalAccess } from "./local.js";
import { MAX_PASSWORD_LENGTH } from "./password.js";
import { closeSession, openSession, readSession, SESSION_MS } from "./sessions.js";

declare module "fastify" {
  interface FastifyRequest {
    user: User | null;
  }
  interface FastifyContextConfig {
    /** Permite usar la ruta sin haber iniciado sesión. */
    public?: boolean;
  }
}

export interface AuthOptions {
  db: DatabaseSync;
  local: boolean;
}

const COOKIE = "retenia_session";
const LOGIN_ATTEMPTS = { max: 10, timeWindow: "15 minutes" };

const credentialsSchema = {
  type: "object",
  required: ["name", "password"],
  additionalProperties: false,
  properties: {
    name: { type: "string", minLength: 1, maxLength: 200 },
    password: { type: "string", minLength: 1, maxLength: MAX_PASSWORD_LENGTH },
  },
} as const;

export function isApiUrl(url: string): boolean {
  return /^\/api(?:[/?]|$)/.test(url);
}

/**
 * La ruta registrada cubre direcciones con caracteres codificados, y la
 * dirección pedida cubre las rutas que no existen.
 */
export function isApiRequest(request: FastifyRequest): boolean {
  return isApiUrl(request.routeOptions.url ?? "") || isApiUrl(request.url);
}

function setCookie(request: FastifyRequest, reply: FastifyReply, token: string): void {
  reply.setCookie(COOKIE, token, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: request.protocol === "https",
    maxAge: SESSION_MS / 1000,
  });
}

/**
 * Cierra toda la API salvo las rutas marcadas como públicas. Así, una ruta
 * nueva queda protegida aunque nadie se acuerde de protegerla.
 */
export async function registerAuth(app: FastifyInstance, options: AuthOptions): Promise<void> {
  const { db } = options;
  app.decorateRequest("user", null);
  if (options.local) return registerLocalAccess(app, options);

  await app.register(cookie);
  await app.register(rateLimit, { global: false });

  app.addHook("onRequest", async (request, reply) => {
    if (!isApiRequest(request) || request.routeOptions.config?.public) return;
    reply.header("cache-control", "no-store");
    const token = request.cookies[COOKIE];
    const session = token ? readSession(db, token, new Date()) : null;
    if (!token || !session) {
      const error = hasAccount(db) ? "no_session" : "no_account";
      return reply.code(401).send({ error });
    }
    if (session.renewed) setCookie(request, reply, token);
    request.user = session.user;
  });

  app.post<{ Body: { name: string; password: string } }>(
    "/api/session",
    { config: { public: true, rateLimit: LOGIN_ATTEMPTS }, schema: { body: credentialsSchema } },
    async (request, reply) => {
      const { name, password } = request.body;
      const user = await findByCredentials(db, name, password);
      if (!user) return reply.code(401).send({ error: "bad_credentials" });
      setCookie(request, reply, openSession(db, user.id, new Date()));
      return { user: { name: user.name } };
    },
  );

  app.get("/api/session", async (request) => ({ user: { name: request.user?.name } }));

  app.delete("/api/session", async (request, reply) => {
    closeSession(db, request.cookies[COOKIE] ?? "");
    reply.clearCookie(COOKIE, { path: "/" });
    return reply.code(204).send();
  });
}
