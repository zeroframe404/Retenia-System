import { Link } from "react-router";
import { useSettings } from "../settings-context";
import { usePageTitle } from "../use-page-title";
import { type AiNeed, plannedGroups, readyTools } from "./catalog";

/** Lista de todas las funciones de estudio, para probar una por una. */
export function LabPage() {
  const { t } = useSettings();
  usePageTitle(t("lab.title"));
  return (
    <section className="page wide">
      <h1>{t("lab.title")}</h1>
      <p className="lead">{t("lab.body")}</p>
      <h2>{t("lab.ready")}</h2>
      <ul className="tools">
        {readyTools.map((id) => (
          <li key={id}>
            <Link className="tool-card" to={`/laboratorio/${id}`}>
              <strong>{t(`lab.tool.${id}`)}</strong>
              <span>{t(`lab.tool.${id}.body`)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <h2>{t("lab.planned")}</h2>
      <p className="lead">{t("lab.planned.body")}</p>
      <div className="planned">
        {plannedGroups.map((group) => (
          <section key={group.id}>
            <h3>{t(`lab.group.${group.id}`)}</h3>
            <ul>
              {group.tools.map((tool) => (
                <li key={tool.id}>
                  {t(`lab.tool.${tool.id}`)}
                  {"ai" in tool && <AiNeeds needs={tool.ai} />}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}

function AiNeeds({ needs }: { needs: readonly AiNeed[] }) {
  const { t } = useSettings();
  return (
    <span className="note">
      {t("lab.ai")} {needs.map((need) => t(`lab.ai.${need}`)).join(", ")}
    </span>
  );
}
