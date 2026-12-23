import { createId } from "@retenia/core";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "../app.js";
import { migrate, readMigrations } from "../db/migrate.js";
import { createPool } from "../db/pool.js";
import { createTestDatabase, hasTestDatabase, type TestDatabase } from "../db/test-database.js";
import { changePassword, createAccount } from "./accounts.js";
import { hashPassword, verifyPassword } from "./password.js";
import { isApiUrl } from "./routes.js";
import { openSession, readSession, SESSION_MS } from "./sessions.js";

const NAME = "Ana";
const PASSWORD = "clave larga y segura";
const DAY_MS = 24 * 60 * 60 * 1000;

describe("password", () => {
  it("reconoce la clave correcta y rechaza otra", async () => {
    const stored = await hashPassword("canción larga");
    expect(stored).not.toContain("canción");
    expect(await verifyPassword("canción larga".normalize("NFD"), stored)).toBe(true);
    expect(await verifyPassword("cancion larga", stored)).toBe(false);
  });

  it("guarda distinto dos claves iguales", async () => {
    expect(await hashPassword(PASSWORD)).not.toBe(await hashPassword(PASSWORD));
  });
});

describe("isApiUrl", () => {
  it("distingue la API de las pantallas", () => {
    expect(["/api", "/api/x", "/api?x=1"].every(isApiUrl)).toBe(true);
    expect(["/", "/apicultura", "/ajustes?de=/api/"].some(isApiUrl)).toBe(false);
  });
});

// Calcular una clave es lento a propósito, y más en los equipos del CI.
describe.skipIf(!hasTestDatabase)("inicio de sesión", { timeout: 30_000 }, () => {
  let database: TestDatabase;
  let pool: Pool;
  let app: FastifyInstance;

  beforeEach(async () => {
    database = await createTestDatabase();
    pool = createPool(database.url);
    pool.on("error", () => {});
    await migrate(pool, await readMigrations());
    app = await buildApp({ pool, trustProxy: true });
    app.get("/api/ruta-nueva", async (request) => ({ user: request.user?.name }));
  });

  afterEach(async () => {
    await app.close();
    await pool.end();
    await database.drop();
  });

  /** Una cuenta cuya clave se comprueba rápido, para no alargar las pruebas. */
  async function addCheapAccount() {
    const hash = await hashPassword(PASSWORD, { N: 1024, r: 8, p: 1 });
    const id = createId(0, new Uint8Array(10));
    await pool.query("INSERT INTO users (id, name, password_hash) VALUES ($1, $2, $3)", [
      id,
      NAME,
      hash,
    ]);
  }

  function login(
    password = PASSWORD,
    options: { name?: string; ip?: string; proto?: string } = {},
  ) {
    return app.inject({
      method: "POST",
      url: "/api/session",
      payload: { name: options.name ?? NAME, password },
      headers: {
        "x-forwarded-for": options.ip ?? "203.0.113.1",
        "x-forwarded-proto": options.proto ?? "http",
      },
    });
  }

  async function cookies(): Promise<Record<string, string>> {
    const response = await login();
    expect(response.statusCode).toBe(200);
    return Object.fromEntries(response.cookies.map(({ name, value }) => [name, value]));
  }

  it("sin sesión no responde ninguna ruta, ni siquiera una nueva", async () => {
    await addCheapAccount();
    for (const url of ["/api/session", "/api/ruta-nueva", "/api/no-existe", "/%61pi/ruta-nueva"]) {
      const response = await app.inject(url);
      expect(response.statusCode).toBe(401);
      expect(response.json()).toEqual({ error: "no_session" });
    }
  });

  it("no ofrece registro y avisa si todavía no hay cuenta", async () => {
    expect((await app.inject("/api/session")).json()).toEqual({ error: "no_account" });
    expect((await login()).statusCode).toBe(401);
    expect((await pool.query("SELECT 1 FROM users")).rows).toEqual([]);
  });

  it("entra, usa la sesión y sale", async () => {
    await addCheapAccount();
    const session = await cookies();
    const allowed = await app.inject({ url: "/api/ruta-nueva", cookies: session });
    expect(allowed.json()).toEqual({ user: NAME });

    const closed = await app.inject({ method: "DELETE", url: "/api/session", cookies: session });
    expect(closed.statusCode).toBe(204);
    // Aunque alguien haya copiado la cookie, ya no sirve.
    expect((await app.inject({ url: "/api/session", cookies: session })).statusCode).toBe(401);
  });

  it("acepta el nombre con otras mayúsculas", async () => {
    await addCheapAccount();
    expect((await login(PASSWORD, { name: " ana " })).json()).toEqual({ user: { name: NAME } });
  });

  it("responde igual si falla el nombre o la clave", async () => {
    await addCheapAccount();
    const wrongPassword = await login("otra clave cualquiera");
    const wrongName = await login(PASSWORD, { name: "Eva" });
    expect(wrongPassword.statusCode).toBe(401);
    expect(wrongName.statusCode).toBe(401);
    expect(wrongName.body).toBe(wrongPassword.body);
    expect(wrongName.cookies).toEqual([]);
  });

  it("protege la cookie, y exige HTTPS cuando se entra por HTTPS", async () => {
    await addCheapAccount();
    const [http] = (await login()).cookies;
    expect(http).toMatchObject({ httpOnly: true, sameSite: "Lax", path: "/" });
    expect(http?.secure).toBeUndefined();
    const [https] = (await login(PASSWORD, { proto: "https" })).cookies;
    expect(https?.secure).toBe(true);
  });

  it("frena los intentos repetidos sin bloquear a otra dirección", async () => {
    await addCheapAccount();
    // Un cuerpo no válido también cuenta y evita calcular diez claves.
    for (let attempt = 0; attempt < 10; attempt += 1) {
      expect((await login("")).statusCode).toBe(400);
    }
    const blocked = await login();
    expect(blocked.statusCode).toBe(429);
    expect(blocked.json()).toEqual({ error: "too_many_attempts" });
    expect((await login(PASSWORD, { ip: "203.0.113.2" })).statusCode).toBe(200);
  });

  it("no se deja engañar por una dirección inventada", async () => {
    await addCheapAccount();
    const direct = await buildApp({ pool });
    const statuses: number[] = [];
    for (let attempt = 0; attempt < 11; attempt += 1) {
      const response = await direct.inject({
        method: "POST",
        url: "/api/session",
        payload: {},
        headers: { "x-forwarded-for": `203.0.113.${attempt}` },
      });
      statuses.push(response.statusCode);
    }
    expect(statuses.at(-1)).toBe(429);
    await direct.close();
  });

  it("no guarda en la base el código de sesión", async () => {
    await addCheapAccount();
    const token = (await cookies()).retenia_session ?? "";
    const { rows } = await pool.query("SELECT encode(token_hash, 'escape') h FROM sessions");
    expect(token).toHaveLength(43);
    expect(JSON.stringify(rows)).not.toContain(token);
  });

  it("vence a los 30 días sin uso y se alarga si se usa", async () => {
    await addCheapAccount();
    const { rows } = await pool.query("SELECT id FROM users");
    const start = new Date("2026-12-22T12:00:00Z");
    const after = (ms: number) => new Date(start.getTime() + ms);
    const token = await openSession(pool, rows[0].id, start);

    expect(await readSession(pool, token, after(DAY_MS / 2))).toMatchObject({ renewed: false });
    expect(await readSession(pool, token, after(SESSION_MS - 1))).toMatchObject({ renewed: true });
    expect(await readSession(pool, token, after(SESSION_MS + 1))).not.toBeNull();
    expect(await readSession(pool, token, after(2 * SESSION_MS))).toBeNull();
  });

  it("solo admite una cuenta y una clave larga", async () => {
    await expect(createAccount(pool, NAME, "corta")).rejects.toThrow("12");
    await expect(createAccount(pool, "  ", PASSWORD)).rejects.toThrow("nombre");
    await expect(changePassword(pool, PASSWORD)).rejects.toThrow("account:create");
    await createAccount(pool, NAME, PASSWORD);
    await expect(createAccount(pool, "Eva", PASSWORD)).rejects.toThrow("Ya hay una cuenta");
  });

  it("al cambiar la clave cierra las sesiones y deja de valer la anterior", async () => {
    await createAccount(pool, NAME, PASSWORD);
    const session = await cookies();
    await changePassword(pool, "una clave distinta");
    expect((await app.inject({ url: "/api/session", cookies: session })).statusCode).toBe(401);
    expect((await login()).statusCode).toBe(401);
    expect((await login("una clave distinta")).statusCode).toBe(200);
  });

  it("no muestra detalles internos si falla la base", async () => {
    await pool.query("DROP TABLE sessions");
    const response = await app.inject({ url: "/api/session", cookies: { retenia_session: "x" } });
    expect(response.statusCode).toBe(500);
    expect(response.json()).toEqual({ error: "internal" });
  });
});
