import { type FormEvent, type ReactNode, useCallback, useEffect, useState } from "react";
import { languageNames, languages, type MessageKey } from "./messages";
import {
  loadSession,
  type SessionState,
  type SignInError,
  signIn,
  signOut,
  type User,
} from "./session";
import { SessionContext } from "./session-context";
import { useSettings } from "./settings-context";
import { Segmented } from "./ui/controls";
import { useNotice } from "./ui/toast";
import { usePageTitle } from "./use-page-title";

/** Muestra la app solo si hay una sesión abierta. */
export function SessionGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ status: "loading" });
  // Distingue «acabas de salir» de «todavía no entraste».
  const [left, setLeft] = useState(false);

  const load = useCallback(async () => setState(await loadSession()), []);
  useEffect(() => void load(), [load]);

  const leave = async () => {
    const closed = await signOut();
    if (closed) {
      setLeft(true);
      setState({ status: "signedOut" });
    }
    return closed;
  };

  switch (state.status) {
    case "signedIn":
      return (
        <SessionContext value={{ user: state.user, signOut: state.local ? null : leave }}>
          {children}
        </SessionContext>
      );
    case "signedOut":
      if (left) return <SignedOutPage onAgain={() => setLeft(false)} />;
      return (
        <SignInPage onSignIn={(user) => setState({ status: "signedIn", user, local: false })} />
      );
    case "noAccount":
      return (
        <GateMessage name="login.noAccount" action="login.noAccount.retry" onAction={load}>
          <code>npm run account:create</code>
        </GateMessage>
      );
    case "failed":
      return <GateMessage name="session.failed" action="server.retry" onAction={load} />;
    case "loading":
      return null;
  }
}

function SignInPage({ onSignIn }: { onSignIn: (user: User) => void }) {
  const { t } = useSettings();
  const notify = useNotice();
  const [error, setError] = useState<SignInError | null>(null);
  const [busy, setBusy] = useState(false);
  usePageTitle(t("login.submit"));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(null);
    const result = await signIn(String(form.get("name")), String(form.get("password")));
    if (typeof result !== "string") return onSignIn(result);
    setError(result);
    setBusy(false);
  };

  return (
    <GateFrame>
      <p className="muted">{t("login.tagline")}</p>
      <form onSubmit={submit}>
        <label className="field">
          {t("login.name")}
          <input
            className="input"
            name="name"
            autoComplete="username"
            autoCapitalize="none"
            placeholder={t("login.name.placeholder")}
            required
          />
        </label>
        <label className="field">
          {t("login.password")}
          <input
            className="input"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        {error && (
          <p className="error" role="alert">
            {t(`login.error.${error}`)}
          </p>
        )}
        <button type="submit" className="btn primary big block" disabled={busy}>
          {t(busy ? "login.submitting" : "login.submit")}
        </button>
      </form>
      <p className="or muted">{t("login.or")}</p>
      <button type="button" className="btn big block" onClick={() => notify("login.unavailable")}>
        <span className="google" aria-hidden="true">
          G
        </span>
        {t("login.google")}
      </button>
      <button type="button" className="btn big block" onClick={() => notify("login.unavailable")}>
        {t("login.innovarh")}
      </button>
    </GateFrame>
  );
}

function SignedOutPage({ onAgain }: { onAgain: () => void }) {
  const { t } = useSettings();
  const notify = useNotice();
  usePageTitle(t("signedOut.title"));
  return (
    <GateFrame>
      <h2>{t("signedOut.title")}</h2>
      <p className="muted">{t("signedOut.body")}</p>
      <button type="button" className="btn primary big block" onClick={onAgain}>
        {t("signedOut.again")}
      </button>
      <button type="button" className="btn big block" onClick={() => notify("signedOut.home.demo")}>
        {t("signedOut.home")}
      </button>
    </GateFrame>
  );
}

interface GateMessageProps {
  name: "login.noAccount" | "session.failed";
  action: MessageKey;
  onAction: () => void;
  children?: ReactNode;
}

function GateMessage({ name, action, onAction, children }: GateMessageProps) {
  const { t } = useSettings();
  usePageTitle(t(`${name}.title`));
  return (
    <GateFrame>
      <h2>{t(`${name}.title`)}</h2>
      <p>{t(`${name}.body`)}</p>
      {children}
      <button type="button" className="btn big block" onClick={onAction}>
        {t(action)}
      </button>
    </GateFrame>
  );
}

function GateFrame({ children }: { children: ReactNode }) {
  const { settings, update, t } = useSettings();
  return (
    <main className="gate">
      <h1>Retenia</h1>
      {children}
      <Segmented
        name="language"
        legend={t("settings.language")}
        hideLegend
        options={languages}
        label={(language) => languageNames[language]}
        value={settings.language}
        onChange={(language) => update({ language })}
      />
    </main>
  );
}
