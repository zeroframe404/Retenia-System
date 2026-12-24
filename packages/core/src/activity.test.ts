import { describe, expect, it } from "vitest";
import {
  checkBlank,
  gradeBlanks,
  gradeChoice,
  gradeRecall,
  type MultipleChoice,
  parseBlanks,
} from "./activity.js";

describe("gradeRecall", () => {
  it("solo falla si hay que verla otra vez", () => {
    expect(gradeRecall("again")).toEqual({ score: 0, correct: false });
    expect(gradeRecall("hard")).toEqual({ score: 1, correct: true });
  });
});

describe("gradeChoice", () => {
  const question: MultipleChoice = {
    type: "multipleChoice",
    prompt: "¿Cuáles son pares?",
    options: [
      { text: "2", correct: true },
      { text: "3", correct: false },
      { text: "4", correct: true },
      { text: "5", correct: false },
    ],
  };

  it.each([
    [[0, 2], 1, true],
    [[0], 0.5, false],
    [[0, 1, 2], 0.5, false],
    [[0, 1, 2, 3], 0, false],
    [[1, 3], 0, false],
    [[], 0, false],
  ])("al marcar %j da %d", (selected, score, correct) => {
    expect(gradeChoice(question, new Set(selected))).toEqual({ score, correct });
  });

  it("rechaza una pregunta sin respuesta correcta", () => {
    const broken = { ...question, options: [{ text: "3", correct: false }] };
    expect(() => gradeChoice(broken, new Set())).toThrow(RangeError);
  });
});

describe("parseBlanks", () => {
  it("separa el texto de los huecos y sus alternativas", () => {
    expect(parseBlanks("{{El|Un}} sol {{ sale }}.")).toEqual([
      { answers: ["El", "Un"] },
      { text: " sol " },
      { answers: ["sale"] },
      { text: "." },
    ]);
  });
});

describe("checkBlank", () => {
  it.each([
    ["Lima", "  lima ", "correct"],
    ["Nueva York", "nueva   york", "correct"],
    ["Perú", "peru", "accent"],
    ["Perú", "Peru\u0301", "correct"],
    ["año", "ano", "wrong"],
    ["Lima", "", "wrong"],
  ])("«%s» respondido como «%s» es %s", (accepted, given, result) => {
    expect(checkBlank([accepted], given)).toBe(result);
  });

  it("acepta cualquiera de las alternativas", () => {
    expect(checkBlank(["auto", "coche"], "coche")).toBe("correct");
  });
});

describe("gradeBlanks", () => {
  const activity = { type: "fillBlanks", text: "{{Lima}} es la capital de {{Perú}}." } as const;

  it("puntúa por hueco y no castiga una tilde", () => {
    expect(gradeBlanks(activity, ["Quito", "peru"])).toEqual({
      score: 0.5,
      correct: false,
      blanks: ["wrong", "accent"],
    });
    expect(gradeBlanks(activity, ["lima", "peru"]).correct).toBe(true);
  });

  it("cuenta como error un hueco sin responder", () => {
    expect(gradeBlanks(activity, ["Lima"]).score).toBe(0.5);
  });

  it("rechaza un texto sin huecos", () => {
    expect(() => gradeBlanks({ type: "fillBlanks", text: "Nada" }, [])).toThrow(RangeError);
  });
});
