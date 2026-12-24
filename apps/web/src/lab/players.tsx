import {
  type BlankResult,
  type FillBlanks,
  type Flashcard,
  gradeBlanks,
  gradeChoice,
  gradeRecall,
  type MultipleChoice,
  type Outcome,
  parseBlanks,
  recallRatings,
} from "@retenia/core";
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { useSettings } from "../settings-context";

export interface PlayerProps<A> {
  activity: A;
  /** Se ve la solución: desde aquí ya no valen la pista ni la confianza. */
  onReveal: () => void;
  onResult: (outcome: Outcome) => void;
  /** Pista y confianza: van antes del botón que muestra la solución. */
  children: ReactNode;
}

export function FlashcardPlayer(props: PlayerProps<Flashcard>) {
  const { activity, onReveal, onResult, children } = props;
  const { t } = useSettings();
  const [stage, setStage] = useState<"front" | "back" | "rated">("front");
  const back = useRef<HTMLDivElement>(null);

  // El botón que tenía el foco desaparece al mostrar la respuesta.
  useEffect(() => {
    if (stage === "back") back.current?.focus();
  }, [stage]);

  return (
    <>
      <p className="prompt">{activity.front}</p>
      {children}
      {stage === "front" ? (
        <button
          type="button"
          className="button primary"
          onClick={() => {
            setStage("back");
            onReveal();
          }}
        >
          {t("lab.flashcard.show")}
        </button>
      ) : (
        <div className="answer" ref={back} tabIndex={-1}>
          <p>{activity.back}</p>
        </div>
      )}
      {stage === "back" && (
        <fieldset className="choice">
          <legend>{t("lab.flashcard.rate")}</legend>
          <div className="options">
            {recallRatings.map((rating) => (
              <button
                key={rating}
                type="button"
                className="button"
                onClick={() => {
                  setStage("rated");
                  onResult(gradeRecall(rating));
                }}
              >
                {t(`lab.flashcard.${rating}`)}
              </button>
            ))}
          </div>
        </fieldset>
      )}
    </>
  );
}

export function MultipleChoicePlayer(props: PlayerProps<MultipleChoice>) {
  const { activity, onReveal, onResult, children } = props;
  const { t } = useSettings();
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set());
  const [checked, setChecked] = useState(false);
  const single = activity.options.filter((option) => option.correct).length === 1;

  const toggle = (index: number) => {
    const next = new Set(single ? [] : selected);
    if (!next.delete(index)) next.add(index);
    setSelected(next);
  };
  const check = (event: FormEvent) => {
    event.preventDefault();
    setChecked(true);
    onReveal();
    onResult(gradeChoice(activity, selected));
  };

  return (
    <form className="activity-form" onSubmit={check}>
      <fieldset className="choice" disabled={checked}>
        <legend className="prompt">{activity.prompt}</legend>
        {!single && <p className="note">{t("lab.multipleChoice.several")}</p>}
        <ul className="answers">
          {activity.options.map((option, index) => (
            <li key={option.text} data-result={checked ? resultOf(option.correct) : undefined}>
              <label className="answer-label">
                <input
                  type={single ? "radio" : "checkbox"}
                  name="option"
                  checked={selected.has(index)}
                  onChange={() => toggle(index)}
                />
                {option.text}
              </label>
              {checked && (option.correct || selected.has(index)) && (
                <p className="note">
                  <strong>{t(option.correct ? "lab.result.right" : "lab.result.wrong")}</strong>{" "}
                  {option.feedback}
                </p>
              )}
            </li>
          ))}
        </ul>
      </fieldset>
      {children}
      {!checked && (
        <button type="submit" className="button primary" disabled={selected.size === 0}>
          {t("lab.check")}
        </button>
      )}
    </form>
  );
}

function resultOf(correct: boolean): BlankResult {
  return correct ? "correct" : "wrong";
}

export function FillBlanksPlayer(props: PlayerProps<FillBlanks>) {
  const { activity, onReveal, onResult, children } = props;
  const { t } = useSettings();
  const [results, setResults] = useState<BlankResult[] | null>(null);

  const check = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const given = new FormData(event.currentTarget).getAll("blank").map(String);
    const { blanks, ...outcome } = gradeBlanks(activity, given);
    setResults(blanks);
    onReveal();
    onResult(outcome);
  };

  let blank = 0;
  return (
    <form className="activity-form" onSubmit={check} autoComplete="off">
      <p className="prompt cloze">
        {parseBlanks(activity.text).map((segment, position) => {
          // biome-ignore lint/suspicious/noArrayIndexKey: el texto no cambia mientras se responde
          if ("text" in segment) return <span key={position}>{segment.text}</span>;
          const index = blank++;
          const result = results?.[index];
          const longest = Math.max(...segment.answers.map((answer) => answer.length));
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: el texto no cambia mientras se responde
            <span key={position} className="blank" data-result={result}>
              <input
                name="blank"
                aria-label={`${t("lab.fillBlanks.blank")} ${index + 1}`}
                size={Math.max(6, longest)}
                readOnly={results !== null}
                autoCapitalize="none"
                spellCheck={false}
              />
              {result && result !== "correct" && <strong>{segment.answers[0]}</strong>}
              {result === "accent" && <em>{t("lab.fillBlanks.accent")}</em>}
            </span>
          );
        })}
      </p>
      {children}
      {!results && (
        <button type="submit" className="button primary">
          {t("lab.check")}
        </button>
      )}
    </form>
  );
}
