import { describe, expect, it } from "vitest";
import { createId, isId } from "./id.js";

const zeros = new Uint8Array(10);

describe("createId", () => {
  it("reproduce el ejemplo del RFC 9562", () => {
    const random = Uint8Array.from([0x0c, 0xc3, 0x18, 0xc4, 0xdc, 0x0c, 0x0c, 0x07, 0x39, 0x8f]);
    expect(createId(0x017f22e279b0, random)).toBe("017f22e2-79b0-7cc3-98c4-dc0c0c07398f");
  });

  it("ordena por fecha al ordenar como texto", () => {
    const dates = [0, 1, 255, 256, 1_766_000_000_000, 2 ** 48 - 1];
    const ids = dates.map((date) => createId(date, zeros));
    expect([...ids].sort()).toEqual(ids);
  });

  it("fija la versión y la variante con cualquier azar", () => {
    expect(isId(createId(1, zeros))).toBe(true);
    expect(isId(createId(1, new Uint8Array(10).fill(255)))).toBe(true);
  });

  it.each([-1, 1.5, Number.NaN, 2 ** 48])("rechaza la fecha %s", (date) => {
    expect(() => createId(date, zeros)).toThrow(RangeError);
  });

  it("rechaza una cantidad de azar distinta de 10 bytes", () => {
    expect(() => createId(1, new Uint8Array(9))).toThrow(RangeError);
  });
});

describe("isId", () => {
  it("rechaza otras versiones de UUID y texto cualquiera", () => {
    expect(isId("017f22e2-79b0-4cc3-98c4-dc0c0c07398f")).toBe(false);
    expect(isId("hola")).toBe(false);
  });
});
