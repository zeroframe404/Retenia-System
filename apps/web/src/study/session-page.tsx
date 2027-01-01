import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { type Session, useData } from "../data";
import { useSettings } from "../settings-context";
import { Bar } from "../ui/controls";
import { Icon } from "../ui/icon";
import { usePageTitle } from "../use-page-title";

export function SessionPage() {
  const { t } = useSettings();
  const { session } = useData();
  usePageTitle(t("study.title"));

  if (!session || session.questions.length === 0) {
    return (
      <main className="full narrow center">
        <h1>{t("study.title")}</h1>
        <p>{t("study.empty")}</p>
        <div className="actions centered">
          <Link className="btn primary" to="/">
            {t("summary.home")}
          </Link>
        </div>
      </main>
    );
  }
  return <Questions session={session} />;
}

/** Una pregunta por vez. */
function Questions({ session }: { session: Session }) {
  const { t } = useSettings();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);

  const question = session.questions[index];
  if (!question) return null;
  const total = session.questions.length;
  const current = index + 1;
  const right = chosen === question.answer;
  const last = current === total;
  const progress = t("study.progress", { current, total });

  const next = () => {
    if (last) return navigate("/sesion/fin");
    setIndex(index + 1);
    setChosen(null);
  };

  return (
    <main className="session">
      <header className="session-bar">
        <Link className="btn plain" to="/">
          <Icon name="close" />
          {t("study.exit")}
        </Link>
        <Bar value={current / total} label={progress} />
        <span>{progress}</span>
      </header>

      <div className="question">
        <p className="tag">{session.topic}</p>
        <h1>{question.text}</h1>
        <fieldset className="options">
          <legend className="visually-hidden">{t("study.options")}</legend>
          {question.options.map((option, position) => {
            const picked = chosen === position;
            const state = picked ? (right ? " right" : " wrong") : "";
            return (
              <button
                type="button"
                key={option}
                className={`option${state}`}
                aria-pressed={picked}
                disabled={chosen !== null && !picked}
                onClick={() => chosen === null && setChosen(position)}
              >
                {option}
                {picked && (
                  <>
                    <Icon name={right ? "check" : "close"} />
                    <span className="visually-hidden">
                      {t(right ? "study.chosenRight" : "study.chosenWrong")}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </fieldset>
        <p className="muted">{t("study.source", { name: session.source })}</p>
      </div>

      <div role="status">
        {chosen !== null && (
          <div className={right ? "feedback right" : "feedback wrong"}>
            <div>
              <h2>{t(right ? "study.right" : "study.wrong")}</h2>
              <p>{right ? question.explanation : question.hint}</p>
            </div>
            {right ? (
              <button type="button" className="btn solid big" onClick={next}>
                {t(last ? "study.finish" : "study.continue")}
              </button>
            ) : (
              <button type="button" className="btn solid big" onClick={() => setChosen(null)}>
                {t("study.retry")}
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
