import { createContext, type ReactNode, use, useLayoutEffect, useState } from "react";
import { format, type MessageKey, type MessageParams, messages } from "./messages";
import { applySettings, loadSettings, type Settings, saveSettings } from "./settings";

interface SettingsContextValue {
  settings: Settings;
  update: (change: Partial<Settings>) => void;
  t: (key: MessageKey, params?: MessageParams) => string;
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
  const t = (key: MessageKey, params?: MessageParams) =>
    format(messages[settings.language][key], params);

  return <SettingsContext value={{ settings, update, t }}>{children}</SettingsContext>;
}

export function useSettings(): SettingsContextValue {
  const value = use(SettingsContext);
  if (!value) throw new Error("useSettings necesita estar dentro de SettingsProvider");
  return value;
}
