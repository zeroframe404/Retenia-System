import { describe, expect, it } from "vitest";
import { detectLanguage, parseSettings } from "./settings";

const initial = { language: "es", theme: "system", textSize: "normal", rewards: true };

describe("detectLanguage", () => {
  it.each([
    [["en-GB", "es"], "en"],
    [["es-AR"], "es"],
    [["fr", "en"], "en"],
    [["fr"], "es"],
    [[], "es"],
  ])("con %j elige %s", (preferred, expected) => {
    expect(detectLanguage(preferred)).toBe(expected);
  });
});

describe("parseSettings", () => {
  it("respeta lo guardado aunque el navegador esté en otro idioma", () => {
    const saved = { language: "en", theme: "dark", textSize: "large", rewards: false };
    expect(parseSettings(JSON.stringify(saved), ["es"])).toEqual(saved);
  });

  it.each([null, "", "{", "null", "3", '{"language":"xx","theme":1}'])(
    "vuelve a los valores iniciales con %j",
    (raw) => {
      expect(parseSettings(raw, ["es"])).toEqual(initial);
    },
  );
});
