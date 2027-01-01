import { type FormEvent, useCallback, useRef, useState } from "react";
import { Link } from "react-router";
import { assistantExample } from "../demo/data";
import { useSettings } from "../settings-context";
import { Icon } from "../ui/icon";
import { useDismiss } from "../ui/use-dismiss";

/** Botón «IA» y su globo de chat. La conversación es de ejemplo. */
export function Assistant() {
  const { t } = useSettings();
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState<string[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, ref, close);

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const text = String(new FormData(form).get("message")).trim();
    if (!text) return;
    setSent([...sent, text]);
    form.reset();
  };

  const suggestions = [t("assistant.suggestion.upload"), t("assistant.suggestion.progress")];

  return (
    <div ref={ref}>
      {open && (
        <div className="assistant card" role="dialog" aria-label={t("assistant.title")}>
          <header>
            <h2>{t("assistant.title")}</h2>
            <button
              type="button"
              className="icon-btn"
              aria-label={t("assistant.close")}
              onClick={close}
            >
              <Icon name="close" />
            </button>
          </header>
          <div className="chat" aria-live="polite">
            <p className="bubble">{t("assistant.intro")}</p>
            {suggestions.map((text) => (
              <button
                type="button"
                className="suggestion"
                key={text}
                onClick={() => setSent([...sent, text])}
              >
                {text}
              </button>
            ))}
            <p className="bubble mine">{assistantExample.request}</p>
            <p className="bubble">{assistantExample.answer}</p>
            <Link className="suggestion" to="/examenes" onClick={close}>
              {assistantExample.link}
            </Link>
            {sent.map((text, index) => (
              // Los mensajes solo se agregan al final, así que la posición sirve de clave.
              // biome-ignore lint/suspicious/noArrayIndexKey: lista de solo agregar
              <div className="exchange" key={index}>
                <p className="bubble mine">{text}</p>
                <p className="bubble">{t("assistant.demoReply")}</p>
              </div>
            ))}
          </div>
          <form onSubmit={send}>
            <input
              className="input"
              name="message"
              autoComplete="off"
              aria-label={t("assistant.message")}
              placeholder={t("assistant.placeholder")}
            />
            <button type="submit" className="btn solid">
              {t("assistant.send")}
            </button>
          </form>
        </div>
      )}
      <button
        type="button"
        className="fab"
        aria-label={t("assistant.open")}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {t("assistant.short")}
      </button>
    </div>
  );
}
