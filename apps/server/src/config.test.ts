import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readConfig } from "./config.js";

describe("readConfig", () => {
  it("por defecto es para usar en la propia computadora", () => {
    expect(readConfig({})).toEqual({
      host: "127.0.0.1",
      port: 3000,
      databaseFile: join("data", "retenia.db"),
      backupDir: join("data", "copias"),
      keysFile: join("data", "claves.json"),
      trustProxy: false,
      local: true,
    });
  });

  it("toma los valores del entorno", () => {
    const config = readConfig({ PORT: "8080", DATA_DIR: "datos" });
    expect(config).toMatchObject({ port: 8080, databaseFile: join("datos", "retenia.db") });
  });

  it.each([
    { HOST: "0.0.0.0" },
    { HOST: "192.168.1.5" },
    { TRUST_PROXY: "true" },
    { REQUIRE_LOGIN: "true" },
  ])("pide entrar con %j", (env) => {
    expect(readConfig(env).local).toBe(false);
  });

  it.each(["", "0", "65536", "80a", "-1", "1.5"])("rechaza el puerto «%s»", (PORT) => {
    expect(() => readConfig({ PORT })).toThrow("PORT");
  });
});
