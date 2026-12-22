import type { ReactNode } from "react";
import { Link, NavLink, Route, Routes } from "react-router";
import { HomePage } from "./home-page";
import { useSettings } from "./settings-context";
import { SettingsPage } from "./settings-page";
import { usePageTitle } from "./use-page-title";
import { useServerStatus } from "./use-server-status";

export function App() {
  const { t } = useSettings();
  return (
    <div className="shell">
      <a className="skip" href="#contenido">
        {t("nav.skip")}
      </a>
      <header className="rail">
        <Link className="brand" to="/">
          <img src="/icon.svg" alt="" width="32" height="32" />
          Retenia
        </Link>
        <nav className="nav" aria-label={t("nav.label")}>
          <NavLink to="/" end>
            <Icon>
              <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
            </Icon>
            {t("nav.home")}
          </NavLink>
          <NavLink to="/ajustes">
            <Icon>
              <path d="M4 7h9m5 0h2M4 17h2m5 0h9" />
              <circle cx="15.5" cy="7" r="2.5" />
              <circle cx="8.5" cy="17" r="2.5" />
            </Icon>
            {t("nav.settings")}
          </NavLink>
        </nav>
        <ServerStatusLine />
      </header>
      <main id="contenido" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/ajustes" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  );
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

function ServerStatusLine() {
  const { t } = useSettings();
  const { status, retry } = useServerStatus();
  return (
    <div className="server" data-status={status}>
      <span role="status">{t(`server.${status}`)}</span>
      {(status === "offline" || status === "noDatabase") && (
        <button type="button" onClick={retry}>
          {t("server.retry")}
        </button>
      )}
    </div>
  );
}

function NotFoundPage() {
  const { t } = useSettings();
  usePageTitle(t("notFound.title"));
  return (
    <section className="page">
      <h1>{t("notFound.title")}</h1>
      <p className="lead">{t("notFound.body")}</p>
      <Link to="/">{t("notFound.back")}</Link>
    </section>
  );
}
