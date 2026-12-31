import { useSyncExternalStore } from "react";
import type { MessageKey } from "../messages";

export type WidgetSize = "small" | "wide" | "tall" | "large";

/** El orden de este objeto es el de la galería. */
export const widgets = {
  session: { size: "wide", title: "quick.title" },
  exam: { size: "small", title: "nextExam.title" },
  weather: { size: "small", title: "weather.title" },
  clock: { size: "small", title: "clock.title" },
  calendar: { size: "small", title: "calendar.title" },
  reminders: { size: "small", title: "reminders.title" },
  note: { size: "small", title: "note.title" },
  music: { size: "small", title: "music.title" },
  streak: { size: "small", title: "streak.title" },
  timer: { size: "wide", title: "timer.title" },
  shortcuts: { size: "tall", title: "shortcuts.title" },
  word: { size: "small", title: "word.title" },
  countdown: { size: "small", title: "countdown.title" },
  studyTime: { size: "large", title: "studyTime.title" },
  pending: { size: "wide", title: "pending.title" },
  route: { size: "wide", title: "continueRoute.title" },
  sounds: { size: "small", title: "sounds.title" },
} as const satisfies Record<string, { size: WidgetSize; title: MessageKey }>;

export type WidgetId = keyof typeof widgets;

export const widgetIds = Object.keys(widgets) as WidgetId[];

/** Cada dispositivo tiene su propia lista: no caben los mismos widgets. */
export type Device = "desktop" | "phone";

export const defaultWidgets: Record<Device, readonly WidgetId[]> = {
  desktop: ["session", "exam", "weather", "clock", "calendar", "reminders", "note", "music"],
  phone: ["session", "weather", "clock", "reminders"],
};

const STORAGE_KEY = "retenia.widgets";

function readStored(): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  } catch {
    // Almacenamiento bloqueado o dañado: se usan los widgets iniciales.
    return {};
  }
}

export function loadWidgets(device: Device): WidgetId[] {
  const saved = readStored()[device];
  if (!Array.isArray(saved)) return [...defaultWidgets[device]];
  // Se descartan los que ya no existan y los repetidos.
  return [...new Set(saved.filter((id): id is WidgetId => widgetIds.includes(id as WidgetId)))];
}

export function saveWidgets(device: Device, ids: readonly WidgetId[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readStored(), [device]: ids }));
  } catch {
    // Sin almacenamiento, el cambio vale hasta recargar.
  }
}

const PHONE_QUERY = "(max-width: 45rem)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia?.(PHONE_QUERY);
  media?.addEventListener("change", onChange);
  return () => media?.removeEventListener("change", onChange);
}

const currentDevice = (): Device =>
  window.matchMedia?.(PHONE_QUERY).matches ? "phone" : "desktop";

export function useDevice(): Device {
  return useSyncExternalStore(subscribe, currentDevice);
}
