import { createContext, use } from "react";
import type { User } from "./session";

export interface SessionContextValue {
  user: User;
  signOut: () => Promise<boolean>;
}

export const SessionContext = createContext<SessionContextValue | null>(null);

export function useSession(): SessionContextValue {
  const value = use(SessionContext);
  if (!value) throw new Error("useSession necesita estar dentro de SessionGate");
  return value;
}
