export interface User {
  name: string;
}

export type SessionState =
  | { status: "loading" | "signedOut" | "noAccount" | "failed" }
  | { status: "signedIn"; user: User; local: boolean };

export type SignInError = "credentials" | "attempts" | "server";

const URL = "/api/session";
const TIMEOUT_MS = 15_000;

function request(init: RequestInit = {}): Promise<Response> {
  return fetch(URL, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
}

async function readUser(response: Response): Promise<User> {
  const body = (await response.json()) as { user: User };
  return { name: body.user.name };
}

export async function loadSession(): Promise<SessionState> {
  try {
    const response = await request();
    if (response.ok) {
      const { user, local } = (await response.json()) as { user: User; local?: boolean };
      return { status: "signedIn", user, local: local === true };
    }
    if (response.status !== 401) return { status: "failed" };
    const body = (await response.json()) as { error: string };
    return { status: body.error === "no_account" ? "noAccount" : "signedOut" };
  } catch {
    return { status: "failed" };
  }
}

export async function signIn(name: string, password: string): Promise<User | SignInError> {
  try {
    const response = await request({
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, password }),
    });
    if (response.ok) return await readUser(response);
    if (response.status === 429) return "attempts";
    return response.status === 401 || response.status === 400 ? "credentials" : "server";
  } catch {
    return "server";
  }
}

/** Devuelve si la sesión quedó cerrada; 401 significa que ya lo estaba. */
export async function signOut(): Promise<boolean> {
  try {
    const response = await request({ method: "DELETE" });
    return response.ok || response.status === 401;
  } catch {
    return false;
  }
}
