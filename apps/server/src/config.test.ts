import { describe, expect, it } from "vitest";
import { readConfig } from "./config.js";

describe("readConfig", () => {
  it("por defecto solo se abre desde el propio equipo", () => {
    expect(readConfig({})).toEqual({ host: "127.0.0.1", port: 3000 });
  });

  it("toma los valores del entorno", () => {
    expect(readConfig({ HOST: "0.0.0.0", PORT: "8080" })).toEqual({ host: "0.0.0.0", port: 8080 });
  });

  it.each(["", "0", "65536", "80a", "-1", "1.5"])("rechaza el puerto «%s»", (PORT) => {
    expect(() => readConfig({ PORT })).toThrow("PORT");
  });
});
