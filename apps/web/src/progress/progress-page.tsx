import { Link, useSearchParams } from "react-router";
import { type Proof, useData } from "../data";
import { useSettings } from "../settings-context";
import { Page } from "../shell/page";
import { Segmented } from "../ui/controls";
import { Icon } from "../ui/icon";
import { useNotice } from "../ui/toast";

const views = ["concepts", "map", "errors"] as const;
const viewParams = { concepts: "conceptos", map: "mapa", errors: "errores" } as const;
const totals = ["mastered", "inProgress", "review", "new"] as const;

export function ProgressPage() {
  const { t } = useSettings();
  const notify = useNotice();
  const [params, setParams] = useSearchParams();
  const { course, progress, reviewsPerDay } = useData();
  const maxReviews = Math.max(...reviewsPerDay);
  const view = views.find((name) => viewParams[name] === params.get("vista")) ?? "concepts";

  return (
    <Page
      title={t("progress.title")}
      actions={
        <>
          <button type="button" className="btn" onClick={() => notify("notice.soon")}>
            {t("progress.export")}
          </button>
          <button type="button" className="btn" onClick={() => notify("notice.soon")}>
            {t("progress.share")}
          </button>
        </>
      }
    >
      <div className="filters">
        <select className="input auto" aria-label={t("progress.route")}>
          <option>{t("progress.route.all")}</option>
          {course && <option>{course.name}</option>}
        </select>
        <select className="input auto" aria-label={t("progress.period")}>
          <option>{t("progress.period.month")}</option>
          <option>{t("progress.period.week")}</option>
        </select>
      </div>

      <dl className="stats totals" aria-label={t("progress.summary")}>
        {totals.map((name) => (
          <div key={name} className={name}>
            <dt>{t(`progress.${name}`)}</dt>
            <dd>{progress.totals[name]}</dd>
          </div>
        ))}
      </dl>

      <div className="columns-2 even">
        <figure className="card stack">
          <figcaption>{t("progress.masteredChart")}</figcaption>
          {progress.masteredSeries.length > 1 ? (
            <LineChart values={progress.masteredSeries} label={t("progress.masteredChart")} />
          ) : (
            <p className="muted">{t("progress.noData")}</p>
          )}
        </figure>
        <figure className="card stack">
          <figcaption>{t("progress.reviewsChart")}</figcaption>
          {reviewsPerDay.length > 0 ? (
            <div
              className="columns"
              role="img"
              aria-label={`${t("progress.reviewsChart")}: ${reviewsPerDay.join(", ")}`}
            >
              {reviewsPerDay
                .map((value, day) => ({ day, value }))
                .map(({ day, value }) => (
                  <span key={day} style={{ height: `${(value / maxReviews) * 100}%` }} />
                ))}
            </div>
          ) : (
            <p className="muted">{t("progress.noData")}</p>
          )}
        </figure>
      </div>

      <Segmented
        name="view"
        legend={t("progress.views")}
        hideLegend
        options={views}
        label={(name) => t(`progress.view.${name}`)}
        value={view}
        onChange={(name) => setParams({ vista: viewParams[name] }, { replace: true })}
      />
      {view === "concepts" && <Concepts />}
      {view === "map" && <ConceptMap />}
      {view === "errors" && <Mistakes />}
    </Page>
  );
}

function LineChart({ values, label }: { values: number[]; label: string }) {
  const max = Math.max(...values);
  const points = values
    .map((value, index) => `${5 + (index * 190) / (values.length - 1)},${75 - (value / max) * 68}`)
    .join(" ");
  return (
    <svg
      className="line-chart"
      viewBox="0 0 200 80"
      role="img"
      aria-label={`${label}: ${values.join(", ")}`}
    >
      <polyline points={points} />
    </svg>
  );
}

const proofMarks = { yes: "check", partial: "more", no: "close" } as const;

function ProofCell({ proof }: { proof: Proof }) {
  const { t } = useSettings();
  return (
    <span className={`proof ${proof}`}>
      <Icon name={proofMarks[proof]} />
      <span className="visually-hidden">{t(`progress.proof.${proof}`)}</span>
    </span>
  );
}

function Concepts() {
  const { t } = useSettings();
  const notify = useNotice();
  const { concepts } = useData().progress;
  if (concepts.length === 0) return <p>{t("progress.noConcepts")}</p>;
  return (
    <>
      <div className="scroll">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">{t("progress.concept")}</th>
              <th scope="col">{t("progress.state")}</th>
              <th scope="col">{t("progress.recall")}</th>
              <th scope="col">{t("progress.explain")}</th>
              <th scope="col">{t("progress.apply")}</th>
              <th scope="col">{t("progress.reason")}</th>
            </tr>
          </thead>
          <tbody>
            {concepts.map((concept) => (
              <tr key={concept.name}>
                <td>
                  <button type="button" className="link" onClick={() => notify("notice.soon")}>
                    {concept.name}
                  </button>
                </td>
                <td>
                  <span className={`state ${concept.status}`}>
                    {t(`progress.status.${concept.status}`)}
                  </span>
                </td>
                {concept.proofs.map((proof, index) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: siempre son las mismas tres columnas
                  <td key={index}>
                    <ProofCell proof={proof} />
                  </td>
                ))}
                <td>{concept.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">{t("progress.hint")}</p>
    </>
  );
}

function ConceptMap() {
  const { t } = useSettings();
  const { map, links: pairs } = useData().progress;
  if (map.length === 0) return <p>{t("progress.noConcepts")}</p>;
  const links = pairs.flatMap(([a, b]) => {
    const from = map[a];
    const to = map[b];
    return from && to ? [{ from, to }] : [];
  });
  return (
    <>
      <div className="map card">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {links.map(({ from, to }) => (
            <line
              key={`${from.name}-${to.name}`}
              x1={from.x + 8}
              y1={from.y}
              x2={to.x + 8}
              y2={to.y}
            />
          ))}
        </svg>
        <ul>
          {map.map((concept) => (
            <li
              key={concept.name}
              className={`concept ${concept.status}`}
              style={{
                // No pasa del borde aunque el texto sea muy grande.
                left: `min(${concept.x}%, 100% - max(20%, 4.5rem))`,
                top: `${concept.y}%`,
              }}
            >
              <strong>{concept.name}</strong>
              <span>{t(`progress.status.${concept.status}`)}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="muted">{t("progress.mapNote")}</p>
    </>
  );
}

function Mistakes() {
  const { t } = useSettings();
  const { mistakes } = useData().progress;
  if (mistakes.length === 0) return <p>{t("progress.noMistakes")}</p>;
  return (
    <ul className="rows">
      {mistakes.map((mistake) => (
        <li className="card" key={mistake.title}>
          <span>
            <strong>{mistake.title}</strong>
            <span className="muted">{mistake.detail}</span>
          </span>
          <Link className="btn" to="/sesion">
            {t("progress.practice")}
          </Link>
        </li>
      ))}
    </ul>
  );
}
