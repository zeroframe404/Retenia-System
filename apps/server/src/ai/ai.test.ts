import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { FastifyInstance, InjectOptions } from "fastify";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildApp } from "../app.js";
import { openDatabase } from "../db/database.js";
import { migrate, readMigrations } from "../db/migrate.js";

const migrations = readMigrations(fileURLToPath(new URL("../../migrations", import.meta.url)));
const KEY = "sk-ant-api03-de-prueba-WXYZ";

const claude = vi.fn<typeof fetch>();
let dir: string;
let keysFile: string;
let app: FastifyInstance;
let close: () => Promise<void>;

function failure(status: number, type: string, details?: object) {
  return async () =>
    Response.json(
      { type: "error", error: { type, message: "x", details } },
      { status, headers: { "x-should-retry": "false" } },
    );
}

const models = async () => Response.json({ data: [], has_more: false });

async function start(local = true) {
  const db = openDatabase(join(dir, "retenia.db"));
  migrate(db, migrations);
  app = await buildApp({ db, local, ai: { keysFile, fetch: claude } });
  close = async () => {
    await app.close();
    db.close();
  };
}

function call(method: InjectOptions["method"], url: string, payload?: object) {
  return app.inject({
    method: method ?? "GET",
    url,
    headers: { host: "127.0.0.1" },
    ...(payload && { payload }),
  });
}

const save = (key = KEY) => call("PUT", "/api/ai/key", { key });

beforeEach(async () => {
  dir = mkdtempSync(join(tmpdir(), "retenia-ai-"));
  keysFile = join(dir, "claves.json");
  claude.mockReset();
  claude.mockImplementation(models);
  await start();
});

afterEach(async () => {
  await close();
  rmSync(dir, { recursive: true, force: true });
});

describe("clave de Claude", () => {
  it("empieza sin clave", async () => {
    const response = await call("GET", "/api/ai/key");
    expect(response.json()).toEqual({ key: null });
    expect(response.headers["cache-control"]).toBe("no-store");
  });

  it("la comprueba con Anthropic, la guarda y nunca la devuelve entera", async () => {
    const response = await save(`  ${KEY}\n`);
    expect(response.json()).toEqual({ key: { ending: "WXYZ" } });
    expect(String(claude.mock.calls[0]?.[0])).toMatch(/^https:\/\/api\.anthropic\.com\/v1\/models/);

    await close();
    await start();
    const saved = await call("GET", "/api/ai/key");
    expect(saved.json()).toEqual({ key: { ending: "WXYZ" } });
    expect(saved.body).not.toContain(KEY);
  });

  it("queda fuera de la base y solo la puede leer su dueño", async () => {
    await save();
    for (const name of ["retenia.db", "retenia.db-wal"]) {
      const file = join(dir, name);
      if (existsSync(file)) expect(readFileSync(file, "latin1")).not.toContain(KEY);
    }
    if (process.platform !== "win32") expect(statSync(keysFile).mode & 0o777).toBe(0o600);
  });

  it.each([
    [401, "authentication_error", "invalid_key"],
    [400, "invalid_request_error", "no_workspace"],
    [403, "permission_error", "no_access"],
    [529, "overloaded_error", "busy"],
  ])("si Anthropic responde %d no la guarda y dice por qué", async (status, type, problem) => {
    claude.mockImplementation(failure(status, type));
    const response = await save();
    expect(response.statusCode).toBe(422);
    expect(response.json()).toEqual({ error: problem });
    expect((await call("GET", "/api/ai/key")).json()).toEqual({ key: null });
  });

  it("conserva la anterior si la nueva no sirve o no hay internet", async () => {
    await save();
    claude.mockRejectedValue(new TypeError("fetch failed"));
    const response = await save("sk-ant-otra-1234");
    expect(response.statusCode).toBe(502);
    expect(response.json()).toEqual({ error: "offline" });
    expect((await call("GET", "/api/ai/key")).json()).toEqual({ key: { ending: "WXYZ" } });
  });

  it.each(["", "   ", "sk-ant con espacios", "clave-ñ"])(
    "rechaza «%s» sin enviarla",
    async (key) => {
      expect((await save(key)).json()).toEqual({ error: "invalid_key" });
      expect(claude).not.toHaveBeenCalled();
    },
  );

  it("se puede quitar", async () => {
    await save();
    expect((await call("DELETE", "/api/ai/key")).json()).toEqual({ key: null });
    expect(readFileSync(keysFile, "utf8")).not.toContain(KEY);
  });

  it("vuelve a pedirla si el archivo se dañó", async () => {
    writeFileSync(keysFile, '{"a": ');
    expect((await call("GET", "/api/ai/key")).json()).toEqual({ key: null });
    expect((await save()).statusCode).toBe(200);
  });

  it("no la deja tocar desde otra página web ni sin sesión", async () => {
    const foreign = await app.inject({
      method: "DELETE",
      url: "/api/ai/key",
      headers: { host: "127.0.0.1", "sec-fetch-site": "cross-site" },
    });
    expect(foreign.statusCode).toBe(403);
    await close();
    await start(false);
    expect((await call("GET", "/api/ai/key")).statusCode).toBe(401);
  });
});

describe("prueba con Claude", () => {
  const test = () => call("POST", "/api/ai/key/test", { language: "es" });

  it("devuelve lo que respondió", async () => {
    await save();
    claude.mockImplementation(async () =>
      Response.json({
        type: "message",
        role: "assistant",
        stop_reason: "end_turn",
        content: [
          { type: "thinking", thinking: "", signature: "x" },
          { type: "text", text: "¡Hola! Empecemos." },
        ],
      }),
    );
    expect((await test()).json()).toEqual({ reply: "¡Hola! Empecemos." });
    const body = JSON.parse(String(claude.mock.lastCall?.[1]?.body));
    expect(body.messages[0].content).toContain("español");
  });

  it.each([
    [402, "billing_error", undefined, "no_credit"],
    [400, "invalid_request_error", undefined, "no_credit"],
    [429, "rate_limit_error", undefined, "busy"],
    [429, "rate_limit_error", { error_code: "enforced_spend_limit_reached" }, "spend_limit"],
  ])("explica un error %d de tipo %s", async (status, type, details, problem) => {
    await save();
    claude.mockImplementation(failure(status, type, details));
    expect((await test()).json()).toEqual({ error: problem });
  });

  it("avisa si no hay clave", async () => {
    const response = await test();
    expect(response.statusCode).toBe(404);
    expect(claude).not.toHaveBeenCalled();
  });
});
