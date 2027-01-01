import { type Language, languages } from "./messages";

export const themes = ["system", "light", "dark"] as const;
export const textSizes = ["normal", "large", "larger"] as const;

export interface Settings {
  language: Language;
  theme: (typeof themes)[number];
  textSize: (typeof textSizes)[number];
  /** Muestra la racha, los Neurobits y la tienda. */
  rewards: boolean;
}

const STORAGE_KEY = "retenia.settings";

function pick<T extends string>(options: readonly T[], value: unknown, fallback: T): T {
  return options.find((option) => option === value) ?? fallback;
}

/** El primer idioma del navegador que la app conozca; si no hay ninguno, español. */
export function detectLanguage(preferred: readonly string[]): Language {
  for (const tag of preferred) {
    const match = languages.find((language) => language === tag.toLowerCase().split("-")[0]);
    if (match) return match;
  }
  return "es";
}

export function parseSettings(raw: string | null, preferred: readonly string[]): Settings {
  let saved: Record<string, unknown> = {};
  try {
    const value: unknown = JSON.parse(raw ?? "{}");
    if (typeof value === "object" && value !== null) saved = value as Record<string, unknown>;
  } catch {
    // Un valor dañado no debe impedir abrir la app: se vuelve a los iniciales.
  }
  return {
    language: pick(languages, saved.language, detectLanguage(preferred)),
    theme: pick(themes, saved.theme, "system"),
    textSize: pick(textSizes, saved.textSize, "normal"),
    rewards: saved.rewards !== false,
  };
}

export function loadSettings(): Settings {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    // El navegador puede tener bloqueado el almacenamiento.
  }
  return parseSettings(raw, navigator.languages);
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Sin almacenamiento, los ajustes valen hasta cerrar la pestaña.
  }
}

export function applySettings(settings: Settings, root: HTMLElement): void {
  root.lang = settings.language;
  root.dataset.theme = settings.theme;
  root.dataset.textSize = settings.textSize;
}
