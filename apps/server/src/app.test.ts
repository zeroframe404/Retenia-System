import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "./app.js";

const page = { accept: "text/html" };
// Estas pruebas no usan datos: basta con que la consulta de estado responda.
const pool = { query: async () => ({ rows: [] }) } as unknown as Pool;
let webRoot: string;
let app: FastifyInstance;

beforeAll(async () => {
  webRoot = await mkdtemp(join(tmpdir(), "retenia-"));
  await writeFile(join(webRoot, "index.html"), "<title>Retenia</title>");
  app = await buildApp({ webRoot, pool });
});

afterAll(async () => {
  await app.close();
  await rm(webRoot, { recursive: true });
});

describe("buildApp", () => {
  it("informa de que el servidor funciona, sin guardar la respuesta en caché", async () => {
    const response = await app.inject("/api/health");
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: "ok" });
    expect(response.headers["cache-control"]).toBe("no-store");
  });

  it("avisa si no llega a la base de datos", async () => {
    const broken = await buildApp({
      pool: { query: () => Promise.reject(new Error("caída")) } as unknown as Pool,
    });
    const response = await broken.inject("/api/health");
    expect(response.statusCode).toBe(503);
    expect(response.json()).toEqual({ status: "no_database" });
    await broken.close();
  });

  it.each(["/", "/ajustes", "/una/ruta?x=1"])("entrega la interfaz en %s", async (url) => {
    const response = await app.inject({ url, headers: page });
    expect(response.statusCode).toBe(200);
    expect(response.body).toContain("Retenia");
  });

  it.each(["/api", "/api/nada", "/api?x=1"])("no confunde %s con una pantalla", async (url) => {
    const response = await app.inject({ url, headers: page });
    expect(response.statusCode).toBe(401);
    expect(response.json()).toEqual({ error: "no_account" });
  });

  it("da 404 si falta un archivo, en vez de la página", async () => {
    const response = await app.inject({ url: "/assets/viejo.js", headers: { accept: "*/*" } });
    expect(response.statusCode).toBe(404);
  });

  it("solo permite scripts propios y no obliga a usar HTTPS", async () => {
    const { headers } = await app.inject({ url: "/", headers: page });
    expect(headers["content-security-policy"]).toContain("script-src 'self'");
    expect(headers["content-security-policy"]).not.toContain("upgrade-insecure-requests");
    expect(headers["strict-transport-security"]).toBeUndefined();
  });

  it("arranca aunque la interfaz no esté compilada", async () => {
    const apiOnly = await buildApp({ webRoot: join(webRoot, "no-existe"), pool });
    expect((await apiOnly.inject("/api/health")).statusCode).toBe(200);
    expect((await apiOnly.inject({ url: "/", headers: page })).statusCode).toBe(404);
    await apiOnly.close();
  });
});
