import { type ReactNode, useCallback, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { summary } from "../demo/data";
import { useDemo } from "../demo/demo-context";
import { useSession } from "../session-context";
import { useSettings } from "../settings-context";
import { Icon } from "../ui/icon";
import { useNotice } from "../ui/toast";
import { useDismiss } from "../ui/use-dismiss";
import { usePageTitle } from "../use-page-title";

interface PageProps {
  title: string;
  /** Texto del encabezado, si es distinto del nombre de la página. */
  heading?: string;
  /** Muestra la flecha de volver en el celular. */
  back?: string;
  /** Botón junto al título, como el de editar widgets. */
  beside?: ReactNode;
  actions?: ReactNode;
  /** Reemplaza la campana y el menú, como en Notificaciones. */
  headerEnd?: ReactNode;
  /** Muestra la racha y los Neurobits. */
  counters?: "all" | "neurobits";
  className?: string;
  children: ReactNode;
}

/** Encabezado y contenido de las pantallas que van dentro del menú. */
export function Page(props: PageProps) {
  const { t } = useSettings();
  usePageTitle(props.title);
  return (
    <section className={props.className ? `page ${props.className}` : "page"}>
      <header className="page-header">
        <div className="page-title">
          {props.back && (
            <Link className="icon-btn back" to={props.back} aria-label={t("header.back")}>
              <Icon name="back" />
            </Link>
          )}
          <h1>{props.heading ?? props.title}</h1>
          {props.beside}
        </div>
        {props.actions && <div className="actions page-actions">{props.actions}</div>}
        <div className="header-end">
          {props.headerEnd ?? (
            <>
              <Link
                className="icon-btn"
                to="/notificaciones"
                aria-label={t("header.notifications")}
              >
                <Icon name="bell" />
              </Link>
              <UserMenu />
              {props.counters && <Counters show={props.counters} />}
            </>
          )}
        </div>
      </header>
      {props.children}
    </section>
  );
}

function Counters({ show }: { show: "all" | "neurobits" }) {
  const { settings, t } = useSettings();
  const { neurobits } = useDemo();
  if (!settings.rewards) return null;
  return (
    <div className="counters">
      {show === "all" && (
        <span className="counter" title={t("header.streak", { days: summary.streakDays })}>
          <Icon name="fire" />
          <span aria-hidden="true">{summary.streakDays}</span>
          <span className="visually-hidden">
            {t("header.streak", { days: summary.streakDays })}
          </span>
        </span>
      )}
      <Link className="counter" to="/tienda">
        <Icon name="coins" />
        {t("header.neurobits", { count: neurobits })}
      </Link>
    </div>
  );
}

function UserMenu() {
  const { t } = useSettings();
  const { user, signOut } = useSession();
  const notify = useNotice();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, ref, close);

  const leave = async () => {
    close();
    if (!(await signOut?.())) return notify("header.signOut.error");
    navigate("/");
  };

  return (
    <div className="user-menu" ref={ref}>
      <button
        type="button"
        className="icon-btn"
        aria-label={t("header.menu")}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon name="user" />
        <Icon name="down" />
      </button>
      {open && (
        <div className="menu card">
          {signOut && <p className="menu-name">{user.name}</p>}
          <button
            type="button"
            onClick={() => {
              close();
              notify("demo.profile");
            }}
          >
            {t("header.profile")}
          </button>
          <Link to="/ajustes" onClick={close}>
            {t("nav.settings")}
          </Link>
          {signOut && (
            <button type="button" className="menu-last" onClick={leave}>
              {t("header.signOut")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
