import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useData } from "../data";
import { useSettings } from "../settings-context";
import { Page } from "../shell/page";
import { Icon } from "../ui/icon";
import { useNotice } from "../ui/toast";

export function NotificationsPage() {
  const { t } = useSettings();
  const notify = useNotice();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(true);
  const { notifications } = useData();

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
      {notifications.length === 0 && <p>{t("notifications.empty")}</p>}
      <ul className="rows">
        {notifications.map((item) => (
          <li className={unread ? "card unread" : "card"} key={item.id}>
            <Link to={item.to}>
              {item.text}
              {unread && <span className="visually-hidden">. {t("notifications.unread")}</span>}
            </Link>
          </li>
        ))}
      </ul>
      <div className="actions">
        {notifications.length > 0 && (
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
        )}
        <button type="button" className="btn plain" onClick={() => navigate(-1)}>
          {t("header.back")}
        </button>
      </div>
    </Page>
  );
}
