import { type Attempt, type Confidence, confidences, type Outcome } from "@retenia/core";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Choice } from "../choice";
import { useSettings } from "../settings-context";
import { usePageTitle } from "../use-page-title";
import type { ReadyTool } from "./catalog";
import { examples } from "./examples";
import {
  FillBlanksPlayer,
  FlashcardPlayer,
  MultipleChoicePlayer,
  type PlayerProps,
} from "./players";

/**
 * Una sola función, aislada del resto. Los intentos viven en esta pantalla y
 * desaparecen al salir: nada llega al servidor ni al historial de estudio.
 */
export function LabToolPage({ tool }: { tool: ReadyTool }) {
  const { settings, t } = useSettings();
  const [example, setExample] = useState("0");
  const [round, setRound] = useState(0);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  usePageTitle(t(`lab.tool.${tool}`));

  const options = examples[settings.language][tool].map((_, index) => String(index));
  return (
    <section className="page">
      <Link to="/laboratorio">{t("lab.back")}</Link>
      <h1>{t(`lab.tool.${tool}`)}</h1>
      <p className="lead">{t(`lab.tool.${tool}.body`)}</p>
      <Choice
        name="example"
        legend={t("lab.example")}
        options={options}
        label={(option) => String(Number(option) + 1)}
        value={example}
        onChange={setExample}
      />
      <Bench
        // Cambiar de ejemplo o de idioma, o repetir, empieza de cero.
        key={`${settings.language}-${example}-${round}`}
        tool={tool}
        example={Number(example)}
        onAttempt={(attempt) => setAttempts([attempt, ...attempts])}
        onAgain={() => setRound(round + 1)}
      />
      <AttemptLog attempts={attempts} onClear={() => setAttempts([])} />
    </section>
  );
}

interface BenchProps {
  tool: ReadyTool;
  example: number;
  onAttempt: (attempt: Attempt) => void;
  onAgain: () => void;
}

function Bench({ tool, example, onAttempt, onAgain }: BenchProps) {
  const { settings, t } = useSettings();
  const [startedAt] = useState(Date.now);
  const [helped, setHelped] = useState(false);
  const [confidence, setConfidence] = useState<Confidence | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const again = useRef<HTMLButtonElement>(null);

  // Al responder desaparece el botón usado: el foco pasa a lo siguiente.
  useEffect(() => {
    if (outcome) again.current?.focus();
  }, [outcome]);

  const activity = examples[settings.language][tool][example];
  if (!activity) return null;

  const player: Omit<PlayerProps<never>, "activity"> = {
    onReveal: () => setRevealed(true),
    onResult: (result) => {
      const answeredAt = Date.now();
      setOutcome(result);
      onAttempt({
        ...result,
        activity: tool,
        helped,
        confidence,
        durationMs: answeredAt - startedAt,
        answeredAt,
      });
    },
    children: !revealed && (
      <>
        <Choice
          name="confidence"
          legend={t("lab.confidence")}
          options={confidences}
          label={(option) => t(`lab.confidence.${option}`)}
          value={confidence}
          onChange={setConfidence}
        />
        {!helped && activity.hint && (
          <button type="button" className="button" onClick={() => setHelped(true)}>
            {t("lab.hint")}
          </button>
        )}
        <p role="status">{helped && activity.hint}</p>
      </>
    ),
  };

  return (
    <div className="bench">
      {activity.type === "flashcard" && <FlashcardPlayer activity={activity} {...player} />}
      {activity.type === "multipleChoice" && (
        <MultipleChoicePlayer activity={activity} {...player} />
      )}
      {activity.type === "fillBlanks" && <FillBlanksPlayer activity={activity} {...player} />}
      <p role="status" className="verdict" data-result={outcome && verdict(outcome)}>
        {outcome && t(`lab.result.${verdict(outcome)}`)}
      </p>
      {outcome && (
        <button type="button" className="button primary" ref={again} onClick={onAgain}>
          {t("lab.again")}
        </button>
      )}
    </div>
  );
}

function verdict({ correct, score }: Outcome) {
  if (correct) return "correct";
  return score > 0 ? "partial" : "incorrect";
}

function AttemptLog({ attempts, onClear }: { attempts: Attempt[]; onClear: () => void }) {
  const { settings, t } = useSettings();
  const seconds = new Intl.NumberFormat(settings.language, {
    style: "unit",
    unit: "second",
    maximumFractionDigits: 0,
  });
  const percent = new Intl.NumberFormat(settings.language, {
    style: "percent",
    maximumFractionDigits: 0,
  });
  return (
    <section className="log">
      <h2>{t("lab.log")}</h2>
      <p className="lead">{t("lab.log.body")}</p>
      {attempts.length > 0 && (
        <>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">{t("lab.log.score")}</th>
                  <th scope="col">{t("lab.log.helped")}</th>
                  <th scope="col">{t("lab.log.confidence")}</th>
                  <th scope="col">{t("lab.log.time")}</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((attempt) => (
                  <tr key={attempt.answeredAt}>
                    <td>{percent.format(attempt.score)}</td>
                    <td>{t(attempt.helped ? "lab.log.yes" : "lab.log.no")}</td>
                    <td>{attempt.confidence ? t(`lab.confidence.${attempt.confidence}`) : "–"}</td>
                    <td>{seconds.format(attempt.durationMs / 1000)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" className="button" onClick={onClear}>
            {t("lab.log.clear")}
          </button>
        </>
      )}
    </section>
  );
}
