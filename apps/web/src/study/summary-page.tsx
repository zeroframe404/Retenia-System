import { sessionNeurobits } from "@retenia/core";
import { Link, Navigate } from "react-router";
import { useData } from "../data";
import { Scoreboard } from "../score/scoreboard";
import { useSettings } from "../settings-context";
import { useNotice } from "../ui/toast";
import { usePageTitle } from "../use-page-title";

export function SummaryPage() {
  const { settings, t } = useSettings();
  const notify = useNotice();
  usePageTitle(t("summary.title"));
  const { session, daysThisWeek, weeklyGoal } = useData();
  if (!session) return <Navigate to="/sesion" replace />;
  const { exercises, withoutHelp, errors } = session.result;

  return (
    <main className="full narrow center">
      <h1>{t("summary.title")}</h1>
      <div className="sheet">
        <Scoreboard variant="strip" />
        <dl className="stats">
          <div>
            <dt>{t("summary.exercises")}</dt>
            <dd>{exercises}</dd>
          </div>
          <div>
            <dt>{t("summary.withoutHelp")}</dt>
            <dd>{withoutHelp}</dd>
          </div>
          {settings.rewards && (
            <>
              <div>
                <dt>{t("summary.neurobits")}</dt>
                <dd>+{sessionNeurobits(session.result)}</dd>
              </div>
              <div>
                <dt>{t("summary.days.label")}</dt>
                <dd>{t("summary.days", { done: daysThisWeek, goal: weeklyGoal })}</dd>
              </div>
            </>
          )}
        </dl>
        <table className="table">
          <thead>
            <tr>
              <th scope="col">{t("summary.concept")}</th>
              <th scope="col">{t("summary.before")}</th>
              <th scope="col">{t("summary.now")}</th>
              <th scope="col">{t("summary.next")}</th>
            </tr>
          </thead>
          <tbody>
            {session.changes.map((change) => (
              <tr key={change.concept}>
                <td>{change.concept}</td>
                <td>{t(`progress.status.${change.before}`)}</td>
                <td>{t(`progress.status.${change.now}`)}</td>
                <td>{t("summary.inDays", { days: change.days })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="actions centered">
        <Link className="btn primary big" to="/">
          {t("summary.home")}
        </Link>
        <button type="button" className="btn big" onClick={() => notify("summary.rest.done")}>
          {t("summary.rest")}
        </button>
        <Link className="btn plain" to="/progreso?vista=errores">
          {t("summary.errors", { count: errors })}
        </Link>
      </div>
    </main>
  );
}
