import { useCallback, useEffect, useRef, useState } from "react";

export type ServerStatus = "checking" | "online" | "offline" | "noDatabase";

const TIMEOUT_MS = 5_000;
const INTERVAL_MS = 30_000;

export async function checkServer(): Promise<ServerStatus> {
  try {
    const response = await fetch("/api/health", { signal: AbortSignal.timeout(TIMEOUT_MS) });
    const body: unknown = await response.json();
    if (typeof body !== "object" || body === null || !("status" in body)) return "offline";
    if (body.status === "no_database") return "noDatabase";
    return response.ok && body.status === "ok" ? "online" : "offline";
  } catch {
    return "offline";
  }
}

/** Comprueba el servidor al abrir, cada 30 segundos y al volver a la pestaña. */
export function useServerStatus() {
  const [status, setStatus] = useState<ServerStatus>("checking");
  const latest = useRef(0);

  const check = useCallback(async () => {
    latest.current += 1;
    const current = latest.current;
    const result = await checkServer();
    // Si mientras tanto empezó otra comprobación, esta respuesta ya es vieja.
    if (current === latest.current) setStatus(result);
  }, []);

  const retry = useCallback(() => {
    setStatus("checking");
    void check();
  }, [check]);

  useEffect(() => {
    const checkIfVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    void check();
    const timer = setInterval(checkIfVisible, INTERVAL_MS);
    document.addEventListener("visibilitychange", checkIfVisible);
    return () => {
      latest.current += 1;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", checkIfVisible);
    };
  }, [check]);

  return { status, retry };
}
