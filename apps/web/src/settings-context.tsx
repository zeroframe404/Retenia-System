import { createContext, type ReactNode, use, useLayoutEffect, useState } from "react";
import { type MessageKey, messages } from "./messages";
import { applySettings, loadSettings, type Settings, saveSettings } from "./settings";

interface SettingsContextValue {
  settings: Settings;
  update: (change: Partial<Settings>) => void;
  t: (key: MessageKey) => string;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(loadSettings);

  useLayoutEffect(() => applySettings(settings, document.documentElement), [settings]);

  const update = (change: Partial<Settings>) => {
    const next = { ...settings, ...change };
    setSettings(next);
    saveSettings(next);
  };
  const t = (key: MessageKey) => messages[settings.language][key];

  return <SettingsContext value={{ settings, update, t }}>{children}</SettingsContext>;
}

export function useSettings(): SettingsContextValue {
  const value = use(SettingsContext);
  if (!value) throw new Error("useSettings necesita estar dentro de SettingsProvider");
  return value;
}
