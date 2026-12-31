import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { session } from "../demo/data";
import { useSettings } from "../settings-context";
import { Bar } from "../ui/controls";
import { Icon } from "../ui/icon";
import { usePageTitle } from "../use-page-title";

/** Una pregunta por vez. Las preguntas son las dos de ejemplo del diseño. */
export function SessionPage() {
  const { t } = useSettings();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  usePageTitle(t("study.title"));

  const question = session.questions[index] ?? session.questions[0];
  const current = session.startAt + index;
  const right = chosen === question.answer;
  const last = index === session.questions.length - 1;
  const progress = t("study.progress", { current, total: session.total });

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
        <Bar value={current / session.total} label={progress} />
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
