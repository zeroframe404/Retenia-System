/** Cómo quiere ver cada persona el clima y el reloj. */
export const weatherParts = ["temperature", "sky", "max", "min", "feels", "extra"] as const;
export const clockStyles = ["digital", "analog", "both"] as const;
export const clockModels = ["classic", "minimal"] as const;

export interface WidgetConfig {
  weather: {
    place: "auto" | "choose";
    city: string;
    shown: (typeof weatherParts)[number][];
  };
  clock: {
    style: (typeof clockStyles)[number];
    model: (typeof clockModels)[number];
    date: boolean;
  };
}

const STORAGE_KEY = "retenia.widgetConfig";

export const defaultConfig: WidgetConfig = {
  weather: { place: "auto", city: "", shown: ["temperature", "sky", "max", "min"] },
  clock: { style: "digital", model: "classic", date: true },
};

export function loadConfig(): WidgetConfig {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<WidgetConfig>;
    const weather = { ...defaultConfig.weather, ...saved.weather };
    if (!Array.isArray(weather.shown)) weather.shown = defaultConfig.weather.shown;
    return { weather, clock: { ...defaultConfig.clock, ...saved.clock } };
  } catch {
    return defaultConfig;
  }
}

export function saveConfig(config: WidgetConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Sin almacenamiento, el cambio vale hasta recargar.
  }
}
