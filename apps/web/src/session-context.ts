import { createContext, use } from "react";
import type { User } from "./session";

export interface SessionContextValue {
  user: User;
  /** Es nulo en el uso local, donde no hay sesión que cerrar. */
  signOut: (() => Promise<boolean>) | null;
}

export const SessionContext = createContext<SessionContextValue | null>(null);

export function useSession(): SessionContextValue {
  const value = use(SessionContext);
  if (!value) throw new Error("useSession necesita estar dentro de SessionGate");
  return value;
}
