import { useSettings } from "./settings-context";
import { usePageTitle } from "./use-page-title";

export function HomePage() {
  const { t } = useSettings();
  usePageTitle(t("nav.home"));
  return (
    <section className="page">
      <h1>{t("home.title")}</h1>
      <p className="lead">{t("home.body")}</p>
      <figure className="curve">
        <h2>{t("home.curve.title")}</h2>
        <p>{t("home.curve.body")}</p>
        <MemoryCurve label={t("home.curve.alt")} />
        <ul className="legend">
          <li className="reviewed">{t("home.curve.reviewed")}</li>
          <li className="forgotten">{t("home.curve.forgotten")}</li>
        </ul>
        <figcaption>{t("home.curve.note")}</figcaption>
      </figure>
    </section>
  );
}

function MemoryCurve({ label }: { label: string }) {
  return (
    <svg className="memory" viewBox="0 0 640 220" role="img" aria-label={label}>
      <path className="base" d="M12 208H628" />
      <path className="forgotten" d="M12 20C40 130 110 188 628 198" />
      <path
        className="reviewed"
        d="M12 20C24 62 44 88 72 100V20C104 62 144 80 200 88V20C264 48 324 60 396 66V20C470 36 550 44 628 47"
      />
      <circle className="review" cx="72" cy="20" r="6" />
      <circle className="review" cx="200" cy="20" r="6" />
      <circle className="review" cx="396" cy="20" r="6" />
    </svg>
  );
}
