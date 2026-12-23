import { type FormEvent, type ReactNode, useCallback, useEffect, useState } from "react";
import { Choice } from "./choice";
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
import { usePageTitle } from "./use-page-title";

/** Muestra la app solo si hay una sesión abierta. */
export function SessionGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ status: "loading" });

  const load = useCallback(async () => setState(await loadSession()), []);
  useEffect(() => void load(), [load]);

  const leave = async () => {
    const closed = await signOut();
    if (closed) setState({ status: "signedOut" });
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
    <GateFrame title={t("login.title")}>
      <form onSubmit={submit}>
        <label className="field">
          {t("login.name")}
          <input name="name" autoComplete="username" autoCapitalize="none" required />
        </label>
        <label className="field">
          {t("login.password")}
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error && (
          <p className="error" role="alert">
            {t(`login.error.${error}`)}
          </p>
        )}
        <button type="submit" className="button primary" disabled={busy}>
          {t(busy ? "login.submitting" : "login.submit")}
        </button>
      </form>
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
    <GateFrame title={t(`${name}.title`)}>
      <p>{t(`${name}.body`)}</p>
      {children}
      <button type="button" className="button" onClick={onAction}>
        {t(action)}
      </button>
    </GateFrame>
  );
}

function GateFrame({ title, children }: { title: string; children: ReactNode }) {
  const { settings, update, t } = useSettings();
  return (
    <main className="gate">
      <div className="brand">
        <img src="/icon.svg" alt="" width="32" height="32" />
        Retenia
      </div>
      <h1>{title}</h1>
      {children}
      <Choice
        name="language"
        legend={t("settings.language")}
        options={languages}
        label={(language) => languageNames[language]}
        value={settings.language}
        onChange={(language) => update({ language })}
      />
    </main>
  );
}
