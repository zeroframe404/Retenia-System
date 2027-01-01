import { Link } from "react-router";
import { useData } from "../data";
import { useSettings } from "../settings-context";
import { Page } from "../shell/page";
import { Bar } from "../ui/controls";
import { Icon } from "../ui/icon";

export function ExamsPage() {
  const { settings, t } = useSettings();
  const { exam } = useData();
  const date = (iso: string, options: Intl.DateTimeFormatOptions) =>
    new Date(`${iso}T12:00:00`).toLocaleDateString(settings.language, options);

  return (
    <Page
      title={t("exams.title")}
      actions={
        <Link className="btn solid" to="/examenes/nuevo">
          {t("exams.new")}
        </Link>
      }
    >
      {!exam && <p>{t("exams.empty")}</p>}
      {exam && (
        <>
          <div className="columns-2">
            <section className="card stack" aria-labelledby="exam-name">
              <h2 id="exam-name">{t("exams.in", { name: exam.name, days: exam.daysLeft })}</h2>
              <dl className="facts">
                <div>
                  <dt>{t("exams.date")}</dt>
                  <dd>{date(exam.date, { day: "2-digit", month: "2-digit", year: "numeric" })}</dd>
                </div>
                <div>
                  <dt>{t("exams.weeklyHours")}</dt>
                  <dd>{exam.weeklyHours}</dd>
                </div>
              </dl>
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">{t("exams.topic")}</th>
                    <th scope="col">{t("exams.weight")}</th>
                    <th scope="col">{t("exams.readiness")}</th>
                  </tr>
                </thead>
                <tbody>
                  {exam.topics.map((topic) => (
                    <tr key={topic.name}>
                      <td>{topic.name}</td>
                      <td>
                        {topic.weight} %
                        <Bar value={topic.weight / 100} label={t("exams.weight")} />
                      </td>
                      <td>
                        <span className={`state ${topic.readiness}`}>
                          {t(`exams.readiness.${topic.readiness}`)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {exam.warning && (
                <p className="warning">
                  <Icon name="alert" />
                  {t("exams.warning", { ...exam.warning })}
                </p>
              )}
              <div className="actions">
                <Link className="btn primary" to="/sesion">
                  {t("exams.mock")}
                </Link>
                <Link className="btn" to="/examenes/nuevo?editar">
                  {t("exams.edit")}
                </Link>
              </div>
            </section>

            <aside className="stack">
              <section className="card stack">
                <h2>{t("exams.plan")}</h2>
                <p className="calendar-box">
                  <Icon name="exams" />
                  {date(exam.date, { month: "long", year: "numeric" })}
                </p>
                <ul className="stack">
                  {exam.plan.map((entry) => (
                    <li key={entry.day}>
                      {t("exams.planLine", {
                        day: t(`exams.planDay.${entry.day}`),
                        topic: entry.topic ?? t("exams.mockTopic"),
                        minutes: entry.minutes,
                      })}
                    </li>
                  ))}
                </ul>
              </section>
            </aside>
          </div>

          {exam.mocks.length > 0 && (
            <>
              <h2>{t("exams.previous")}</h2>
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">{t("exams.date")}</th>
                    <th scope="col">{t("exams.result")}</th>
                    <th scope="col">{t("exams.confidence")}</th>
                    <th scope="col">{t("exams.time")}</th>
                    <th scope="col">{t("exams.detail")}</th>
                  </tr>
                </thead>
                <tbody>
                  {exam.mocks.map((mock) => (
                    <tr key={mock.date}>
                      <td>{date(mock.date, { day: "numeric", month: "short" })}</td>
                      <td>{mock.result} %</td>
                      <td>{mock.confidence} %</td>
                      <td>{t("quick.minutes", { count: mock.minutes })}</td>
                      <td>
                        <Link to="/progreso?vista=errores">{t("exams.errors")}</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </>
      )}
    </Page>
  );
}
