import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { nextExam } from "../demo/data";
import { useSettings } from "../settings-context";
import { Page } from "../shell/page";
import { Icon } from "../ui/icon";
import { useNotice } from "../ui/toast";

export function NotificationsPage() {
  const { t } = useSettings();
  const notify = useNotice();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(true);
  const items = [
    { to: "/sesion", text: t("notifications.reviews", { count: 8 }) },
    {
      to: "/examenes",
      text: t("notifications.exam", { name: nextExam.name, days: nextExam.daysLeft }),
    },
    { to: "/", text: t("notifications.task", { name: "Entregar la guía 2" }) },
    { to: "/rutas", text: t("notifications.unlocked", { name: "Regla de la cadena" }) },
    { to: "/sesion", text: t("notifications.streak") },
  ];

  return (
    <Page
      title={t("notifications.title")}
      back="/"
      className="narrow"
      headerEnd={
        <Link className="icon-btn" to="/ajustes" aria-label={t("notifications.settings")}>
          <Icon name="settings" />
        </Link>
      }
    >
      <ul className="rows">
        {items.map((item) => (
          <li className={unread ? "card unread" : "card"} key={item.text}>
            <Link to={item.to}>
              {item.text}
              {unread && <span className="visually-hidden">. {t("notifications.unread")}</span>}
            </Link>
          </li>
        ))}
      </ul>
      <div className="actions">
        <button
          type="button"
          className="btn"
          onClick={() => {
            setUnread(false);
            notify("notifications.marked");
          }}
        >
          {t("notifications.markRead")}
        </button>
        <button type="button" className="btn plain" onClick={() => navigate(-1)}>
          {t("header.back")}
        </button>
      </div>
    </Page>
  );
}
