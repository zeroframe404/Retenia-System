import * as exams from "./messages/exams";
import * as home from "./messages/home";
import * as learning from "./messages/learning";
import * as progress from "./messages/progress";
import * as rewards from "./messages/rewards";
import * as score from "./messages/score";
import * as settings from "./messages/settings";
import * as shell from "./messages/shell";
import * as study from "./messages/study";

export const languages = ["es", "en"] as const;
export type Language = (typeof languages)[number];

const es = {
  ...shell.es,
  ...home.es,
  ...study.es,
  ...learning.es,
  ...exams.es,
  ...progress.es,
  ...rewards.es,
  ...score.es,
  ...settings.es,
};

export type MessageKey = keyof typeof es;
export type MessageParams = Record<string, string | number>;

const en: Record<MessageKey, string> = {
  ...shell.en,
  ...home.en,
  ...study.en,
  ...learning.en,
  ...exams.en,
  ...progress.en,
  ...rewards.en,
  ...score.en,
  ...settings.en,
};

export const messages: Record<Language, Record<MessageKey, string>> = { es, en };

/** Reemplaza `{nombre}` por el valor de `params.nombre`. */
export function format(text: string, params?: MessageParams): string {
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) => String(params[name] ?? match));
}

/** Cada idioma se nombra en su propia lengua, para poder encontrarlo siempre. */
export const languageNames: Record<Language, string> = { es: "Español", en: "English" };
