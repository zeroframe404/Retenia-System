import { type FormEvent, useCallback, useEffect, useState } from "react";
import {
  type AiError,
  loadKey,
  type Result,
  removeKey,
  type SavedKey,
  saveKey,
  testKey,
} from "./ai-key";
import { useSettings } from "./settings-context";

const CONSOLE_URL = "https://platform.claude.com/keys/api-keys";

type Busy = "save" | "test" | "remove" | null;

/** Clave de Claude: se carga, se prueba, se cambia y se quita. */
export function AiKeySection() {
  const { settings, t } = useSettings();
  const [saved, setSaved] = useState<SavedKey | "loading" | "failed">("loading");
  const [mode, setMode] = useState<"view" | "edit" | "remove">("view");
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<AiError | null>(null);
  const [reply, setReply] = useState<string | null>(null);

  const load = useCallback(async () => {
    const result = await loadKey();
    setSaved(result.ok ? result.value.key : "failed");
  }, []);
  useEffect(() => void load(), [load]);

  const run = async <T,>(
    name: Busy,
    action: () => Promise<Result<T>>,
    onSuccess: (value: T) => void,
  ) => {
    setBusy(name);
    setError(null);
    setReply(null);
    const result = await action();
    setBusy(null);
    if (result.ok) onSuccess(result.value);
    else setError(result.error);
  };
  const change = (next: typeof mode) => {
    setMode(next);
    setError(null);
    setReply(null);
  };
  const showSaved = ({ key }: { key: SavedKey }) => {
    setSaved(key);
    setMode("view");
  };
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const key = String(new FormData(event.currentTarget).get("key"));
    void run("save", () => saveKey(key), showSaved);
  };

  if (saved === "loading") return null;

  const hasKey = saved !== null && saved !== "failed";
  const editing = saved === null || (hasKey && mode === "edit");
  const problem = error && (
    <p className="error" role="alert">
      {t(`ai.error.${error}`)}
    </p>
  );
  return (
    <section className="ai-key" aria-labelledby="ai-key-title">
      <h2 id="ai-key-title">{t("ai.title")}</h2>
      {saved === "failed" && (
        <>
          <p className="error">{t("ai.loadFailed")}</p>
          <button type="button" className="button" onClick={load}>
            {t("server.retry")}
          </button>
        </>
      )}

      {hasKey && mode === "view" && (
        <>
          <p>
            {t("ai.saved")} <code>…{saved.ending}</code>
          </p>
          <div className="options">
            <button
              type="button"
              className="button primary"
              disabled={busy !== null}
              onClick={() =>
                run(
                  "test",
                  () => testKey(settings.language),
                  (value) => setReply(value.reply),
                )
              }
            >
              {t(busy === "test" ? "ai.testing" : "ai.test")}
            </button>
            <button type="button" className="button" onClick={() => change("edit")}>
              {t("ai.change")}
            </button>
            <button type="button" className="button" onClick={() => change("remove")}>
              {t("ai.remove")}
            </button>
          </div>
          <p className="hint">{t("ai.test.cost")}</p>
        </>
      )}

      {hasKey && mode === "remove" && (
        <>
          <p>{t("ai.remove.confirm")}</p>
          <div className="options">
            <button
              type="button"
              className="button"
              disabled={busy !== null}
              onClick={() => run("remove", removeKey, showSaved)}
            >
              {t("ai.remove.yes")}
            </button>
            <button type="button" className="button" onClick={() => change("view")}>
              {t("ai.cancel")}
            </button>
          </div>
        </>
      )}

      {editing && (
        <form onSubmit={submit}>
          <p className="lead">{t("ai.body")}</p>
          <ol>
            <li>
              {t("ai.step.open")}{" "}
              <a href={CONSOLE_URL} target="_blank" rel="noreferrer">
                {t("ai.step.link")}
              </a>
              .
            </li>
            <li>{t("ai.step.create")}</li>
            <li>{t("ai.step.paste")}</li>
          </ol>
          <label className="field">
            {t("ai.key")}
            <input
              name="key"
              type="password"
              autoComplete="off"
              spellCheck={false}
              placeholder="sk-ant-…"
              maxLength={500}
              required
            />
          </label>
          {problem}
          <div className="options">
            <button type="submit" className="button primary" disabled={busy !== null}>
              {t(busy === "save" ? "ai.saving" : "ai.save")}
            </button>
            {hasKey && (
              <button type="button" className="button" onClick={() => change("view")}>
                {t("ai.cancel")}
              </button>
            )}
          </div>
          <p className="hint">{t("ai.privacy")}</p>
        </form>
      )}

      <div role="status">
        {reply && (
          <p>
            <strong>{t("ai.reply")}</strong> {reply}
          </p>
        )}
      </div>
      {!editing && problem}
    </section>
  );
}
