import { Link } from "react-router";
import type { MessageKey } from "../messages";
import { useSettings } from "../settings-context";
import { Page } from "../shell/page";
import { Icon, type IconName } from "../ui/icon";

const screens: { to: string; icon: IconName; label: MessageKey }[] = [
  { to: "/examenes", icon: "exams", label: "nav.exams" },
  { to: "/progreso", icon: "progress", label: "nav.progress" },
  { to: "/tienda", icon: "shop", label: "nav.shop" },
];

const sections: { to: string; label: MessageKey }[] = [
  { to: "/ajustes#apariencia", label: "settings.appearance" },
  { to: "/ajustes#estudio", label: "settings.study" },
  { to: "/ajustes#ia", label: "settings.ai" },
  { to: "/ajustes#datos", label: "settings.data" },
];

/** En el celular reúne lo que no entra en la barra inferior. */
export function MorePage() {
  const { settings, t } = useSettings();
  return (
    <Page title={t("nav.more")} className="narrow">
      <ul className="rows">
        {screens
          .filter((screen) => settings.rewards || screen.to !== "/tienda")
          .map((screen) => (
            <li className="card" key={screen.to}>
              <Link to={screen.to}>
                <Icon name={screen.icon} />
                {t(screen.label)}
              </Link>
            </li>
          ))}
      </ul>
      <h2>{t("nav.settings")}</h2>
      <ul className="rows">
        {sections.map((section) => (
          <li className="card" key={section.to}>
            <Link to={section.to}>{t(section.label)}</Link>
          </li>
        ))}
      </ul>
    </Page>
  );
}
