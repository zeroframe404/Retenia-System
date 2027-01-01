import { describe, expect, it } from "vitest";
import { sessionNeurobits } from "./neurobits.js";

describe("sessionNeurobits", () => {
  it("no da nada por una sesión sin repasos ni errores corregidos", () => {
    expect(sessionNeurobits({ reviewsOnTime: 0, errorsFixed: 0 })).toBe(0);
  });

  it("da más cuanto más se repasa y se corrige", () => {
    const small = sessionNeurobits({ reviewsOnTime: 3, errorsFixed: 0 });
    expect(small).toBeGreaterThan(0);
    expect(sessionNeurobits({ reviewsOnTime: 6, errorsFixed: 0 })).toBeGreaterThan(small);
    expect(sessionNeurobits({ reviewsOnTime: 3, errorsFixed: 1 })).toBeGreaterThan(small);
  });
});
