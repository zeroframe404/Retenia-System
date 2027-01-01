import { useState } from "react";
import { Link } from "react-router";
import { useSession } from "../session-context";
import { useSettings } from "../settings-context";
import { Page } from "../shell/page";
import { Icon } from "../ui/icon";
import { WidgetCard } from "./widget-card";
import { loadWidgets, useDevice } from "./widgets";

export function HomePage() {
  const { t } = useSettings();
  const { user, signOut } = useSession();
  const device = useDevice();
  // Se lee una vez por dispositivo; la edición ocurre en otra pantalla.
  const [saved] = useState(() => ({
    desktop: loadWidgets("desktop"),
    phone: loadWidgets("phone"),
  }));
  const ids = saved[device];
  // En el uso local el servidor no sabe cómo te llamas, así que saluda sin nombre.
  const greeting = signOut ? t("home.greeting", { name: user.name }) : t("home.greetingPlain");

  return (
    <Page
      title={t("nav.home")}
      heading={device === "phone" ? t("nav.home") : greeting}
      counters="all"
      beside={
        <Link className="icon-btn" to="/widgets" aria-label={t("home.editWidgets")}>
          <Icon name="note" />
        </Link>
      }
    >
      {ids.length === 0 && <p>{t("widgets.empty")}</p>}
      <div className="widgets">
        {ids.map((id) => (
          <WidgetCard key={id} id={id} />
        ))}
      </div>
      <div className="home-more">
        {device === "phone" && (
          <Link className="btn block" to="/examenes">
            {t("home.nextExams")}
          </Link>
        )}
        <Link className="btn" to="/widgets?vista=todos">
          {t("home.more")}
        </Link>
      </div>
    </Page>
  );
}
