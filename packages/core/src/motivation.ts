/** Reglas de lo que Retenia muestra para animar a seguir: semáforo, nivel y carrera. */

export type Light = "off" | "green" | "yellow" | "red";

export interface Pace {
  /** Falso hasta la primera sesión. */
  started: boolean;
  /** Días de esta semana en los que ya se estudió. */
  daysStudied: number;
  weeklyGoal: number;
  /** Días de la semana que quedan por usar, contando hoy si todavía no se estudió. */
  daysLeft: number;
  pendingReviews: number;
}

/**
 * Color del semáforo.
 *
 * Regla provisional: rojo si para cumplir la meta de la semana hacen falta todos los días
 * que quedan (o ya no alcanzan), amarillo si hay repasos pendientes y verde si no.
 */
export function studyLight(pace: Pace): Light {
  if (!pace.started) return "off";
  const missing = pace.weeklyGoal - pace.daysStudied;
  if (missing > 0 && missing >= pace.daysLeft) return "red";
  return pace.pendingReviews > 0 ? "yellow" : "green";
}

/** Conceptos dominados que hacen falta para cada nivel. Provisional. */
export const levelThresholds: readonly number[] = [0, 1, 5, 15, 40];

export interface Level {
  /** Desde 0. */
  level: number;
  /** Conceptos dominados que pide el nivel siguiente; `null` en el último. */
  next: number | null;
  /** Avance hacia el nivel siguiente, de 0 a 1. */
  progress: number;
}

export function studyLevel(mastered: number): Level {
  const level = Math.max(0, levelThresholds.filter((needed) => mastered >= needed).length - 1);
  const next = levelThresholds[level + 1] ?? null;
  const from = levelThresholds[level] ?? 0;
  return { level, next, progress: next === null ? 1 : (mastered - from) / (next - from) };
}

export interface Race {
  /** Repasos de lunes a hoy. */
  thisWeek: number;
  /** Repasos de toda la semana anterior. */
  lastWeek: number;
  /** Repasos que faltan para superar la semana anterior. */
  toBeat: number;
}

/**
 * La carrera contra uno mismo. `reviewsPerDay` va del día más viejo a hoy y `weekday` es
 * el día de hoy, con el lunes como 0.
 */
export function weekRace(reviewsPerDay: readonly number[], weekday: number): Race {
  const soFar = weekday + 1;
  const sum = (days: readonly number[]) => days.reduce((total, value) => total + value, 0);
  const thisWeek = sum(reviewsPerDay.slice(-soFar));
  const lastWeek = sum(reviewsPerDay.slice(-(soFar + 7), -soFar));
  return { thisWeek, lastWeek, toBeat: lastWeek > 0 ? Math.max(0, lastWeek + 1 - thisWeek) : 0 };
}
