import { NavLink, Outlet, useLocation } from "react-router";
import { useSettings } from "../settings-context";
import { Icon, type IconName } from "../ui/icon";
import { useNotice } from "../ui/toast";
import { useServerStatus } from "../use-server-status";
import { Assistant } from "./assistant";

interface Destination {
  to: string;
  icon: IconName;
  label: "home" | "routes" | "materials" | "exams" | "progress" | "shop" | "settings" | "more";
}

const main: Destination[] = [
  { to: "/", icon: "home", label: "home" },
  { to: "/rutas", icon: "routes", label: "routes" },
  { to: "/materiales", icon: "folder", label: "materials" },
];

const secondary: Destination[] = [
  { to: "/examenes", icon: "exams", label: "exams" },
  { to: "/progreso", icon: "progress", label: "progress" },
  { to: "/tienda", icon: "shop", label: "shop" },
  { to: "/ajustes", icon: "settings", label: "settings" },
];

/** En el celular, lo que no cabe en la barra inferior queda dentro de «Más». */
const more: Destination = { to: "/mas", icon: "more", label: "more" };

/** Menú lateral en la computadora y barra inferior en el celular. */
export function Shell() {
  const { settings, t } = useSettings();
  const notify = useNotice();
  const { pathname } = useLocation();
  const inMore = secondary.some(({ to }) => pathname.startsWith(to));

  const links = [...main, ...secondary, more].filter(
    ({ label }) => settings.rewards || label !== "shop",
  );

  return (
    <div className="shell">
      <a className="skip" href="#contenido">
        {t("nav.skip")}
      </a>
      <header className="sidebar">
        <NavLink className="brand" to="/">
          Retenia
        </NavLink>
        <button type="button" className="search" onClick={() => notify("notice.soon")}>
          {t("nav.search")}
        </button>
        <nav className="nav" aria-label={t("nav.label")}>
          {links.map(({ to, icon, label }) => {
            const group = secondary.some((item) => item.to === to)
              ? "desktop-only"
              : to === more.to
                ? "phone-only"
                : "";
            const active = to === more.to && inMore ? "active" : "";
            return (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  [group, active, isActive ? "active" : ""].filter(Boolean).join(" ")
                }
              >
                <Icon name={icon} />
                {t(`nav.${label}`)}
              </NavLink>
            );
          })}
        </nav>
      </header>
      <main id="contenido" tabIndex={-1}>
        <ServerNotice />
        <Outlet />
      </main>
      <Assistant />
    </div>
  );
}

/** El diseño no muestra el estado del servidor: solo se avisa cuando no responde. */
function ServerNotice() {
  const { t } = useSettings();
  const { status, retry } = useServerStatus();
  return (
    <div role="status">
      {status === "offline" && (
        <div className="offline">
          {t("server.offline")}
          <button type="button" className="btn" onClick={retry}>
            {t("server.retry")}
          </button>
        </div>
      )}
    </div>
  );
}
