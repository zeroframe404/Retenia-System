import { describe, expect, it } from "vitest";
import { languages, messages } from "./messages";

const reference = Object.keys(messages.es).sort();

describe("messages", () => {
  it.each(languages)("«%s» tiene todos los textos y ninguno vacío", (language) => {
    expect(Object.keys(messages[language]).sort()).toEqual(reference);
    const empty = Object.entries(messages[language]).filter(([, text]) => text.trim() === "");
    expect(empty).toEqual([]);
  });

  it("no deja textos sin traducir", () => {
    // Palabras que se escriben igual en los dos idiomas.
    const same = [
      "header.neurobits",
      "notifications.task",
      "config.digital",
      "shop.price",
      "settings.textSize.normal",
    ];
    const copied = Object.entries(messages.es)
      .filter(([key, text]) => messages.en[key as keyof typeof messages.en] === text)
      .map(([key]) => key);
    expect(copied).toEqual(same);
  });
});
