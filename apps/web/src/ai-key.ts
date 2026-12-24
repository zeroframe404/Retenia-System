import type { Language } from "./messages";

export const aiErrors = [
  "invalid_key",
  "no_workspace",
  "no_access",
  "no_credit",
  "spend_limit",
  "busy",
  "offline",
  "server",
] as const;
export type AiError = (typeof aiErrors)[number];

/** Final de la clave guardada, o nulo si no hay ninguna. */
export type SavedKey = { ending: string } | null;
export type Result<T> = { ok: true; value: T } | { ok: false; error: AiError };

const URL = "/api/ai/key";
// Supera lo que el servidor espera a Claude, contando su reintento.
const TIMEOUT_MS = 70_000;

async function call<T>(url: string, method: string, body?: object): Promise<Result<T>> {
  try {
    const response = await fetch(url, {
      method,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      ...(body && {
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      }),
    });
    const value = await response.json();
    if (response.ok) return { ok: true, value };
    return { ok: false, error: aiErrors.find((error) => error === value.error) ?? "server" };
  } catch {
    return { ok: false, error: "server" };
  }
}

export const loadKey = () => call<{ key: SavedKey }>(URL, "GET");
export const saveKey = (key: string) => call<{ key: SavedKey }>(URL, "PUT", { key });
export const removeKey = () => call<{ key: SavedKey }>(URL, "DELETE");
export const testKey = (language: Language) =>
  call<{ reply: string }>(`${URL}/test`, "POST", { language });
