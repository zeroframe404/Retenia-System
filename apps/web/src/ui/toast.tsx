import { createContext, type ReactNode, use, useCallback, useEffect, useState } from "react";
import type { MessageKey, MessageParams } from "../messages";
import { useSettings } from "../settings-context";

type Notify = (key: MessageKey, params?: MessageParams) => void;

const ToastContext = createContext<Notify | null>(null);

const VISIBLE_MS = 4_000;

/** Aviso corto abajo de la pantalla. Se cierra solo, al tocarlo o con Esc. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useSettings();
  const [notice, setNotice] = useState<{ key: MessageKey; params?: MessageParams } | null>(null);

  const notify = useCallback<Notify>(
    (key, params) => setNotice(params ? { key, params } : { key }),
    [],
  );

  useEffect(() => {
    if (!notice) return;
    const close = () => setNotice(null);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    const timer = setTimeout(close, VISIBLE_MS);
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
    };
  }, [notice]);

  return (
    <ToastContext value={notify}>
      {children}
      {/* La región queda siempre, para que el lector de pantalla anuncie cada aviso. */}
      <div role="status">
        {notice && (
          <button type="button" className="toast" onClick={() => setNotice(null)}>
            {t(notice.key, notice.params)}
          </button>
        )}
      </div>
    </ToastContext>
  );
}

export function useNotice(): Notify {
  const value = use(ToastContext);
  if (!value) throw new Error("useNotice necesita estar dentro de ToastProvider");
  return value;
}
