import { type Light, studyLevel, studyLight, weekRace } from "@retenia/core";
import { Link } from "react-router";
import { useData } from "../data";
import { useNow } from "../home/clock";
import type { MessageKey } from "../messages";
import { useSettings } from "../settings-context";
import { Bar } from "../ui/controls";
import { Plant } from "./plant";

const names = [
  "score.level.0",
  "score.level.1",
  "score.level.2",
  "score.level.3",
  "score.level.4",
] as const satisfies readonly MessageKey[];

/**
 * El marcador que acompaña a todas las pantallas: semáforo, evolución y la carrera contra
 * la semana anterior. En Inicio va grande (`hero`) y en el resto, en una franja (`strip`).
 */
export function Scoreboard({ variant }: { variant: "hero" | "strip" }) {
  const { settings, t } = useSettings();
  const data = useData();
  // El lunes es 0, como en el calendario.
  const weekday = (useNow(60_000).getDay() + 6) % 7;
  const daysLeft = 7 - weekday - (data.studiedToday ? 1 : 0);
  const light = studyLight({
    started:
      data.bestStreakDays > 0 ||
      data.daysThisWeek > 0 ||
      data.pendingReviews > 0 ||
      data.reviewsPerDay.some((reviews) => reviews > 0),
    daysStudied: data.daysThisWeek,
    weeklyGoal: data.weeklyGoal,
    daysLeft,
    pendingReviews: data.pendingReviews,
  });
  const hero = variant === "hero";
  const study = data.course ? (
    <Link className="btn primary" to="/sesion">
      {t("score.go")}
    </Link>
  ) : (
    <Link className="btn primary" to="/rutas/nueva">
      {t("score.start")}
    </Link>
  );

  return (
    <section className={`score score-${variant} light-${light}`} aria-label={t("score.label")}>
      <Semaphore light={light} daysLeft={daysLeft} hero={hero} />
      <Evolution mastered={data.progress.totals.mastered} />
      {settings.rewards && <Race weekday={weekday} hero={hero} />}
      {hero && <div className="score-cta">{study}</div>}
    </section>
  );
}

const lamps = ["red", "yellow", "green"] as const;

function Semaphore({ light, daysLeft, hero }: { light: Light; daysLeft: number; hero: boolean }) {
  const { t } = useSettings();
  const { daysThisWeek, weeklyGoal, pendingReviews } = useData();
  const missing = Math.max(0, weeklyGoal - daysThisWeek);
  const detail = () => {
    if (light === "off") return t("score.light.off.detail");
    if (light === "yellow") return t("score.light.yellow.detail", { count: pendingReviews });
    if (light === "red") {
      return t(missing > daysLeft ? "score.light.red.gone" : "score.light.red.last");
    }
    return missing === 0
      ? t("score.light.done")
      : t("score.light.green.detail", { count: missing });
  };
  return (
    <div className="score-light">
      {/* El color nunca va solo: el estado está escrito al lado. */}
      <span className="semaphore" aria-hidden="true">
        {lamps.map((lamp) => (
          <span key={lamp} className={lamp === light ? `lamp ${lamp} on` : `lamp ${lamp}`} />
        ))}
      </span>
      <div>
        <h2>{t(`score.light.${light}`)}</h2>
        {hero && <p>{detail()}</p>}
      </div>
    </div>
  );
}

function Evolution({ mastered }: { mastered: number }) {
  const { t } = useSettings();
  const { level, next, progress } = studyLevel(mastered);
  const name = names[level] ?? names[0];
  return (
    <div className="score-evolution">
      <Plant level={level} />
      <div>
        <h3>{t(name)}</h3>
        <Bar value={progress} label={t("score.level.bar")} />
        <p>
          {next === null
            ? t("score.level.top", { count: mastered })
            : t("score.level.next", {
                done: mastered,
                next,
                name: t(names[level + 1] ?? name),
              })}
        </p>
      </div>
    </div>
  );
}

function Race({ weekday, hero }: { weekday: number; hero: boolean }) {
  const { t } = useSettings();
  const { reviewsPerDay, daysThisWeek, weeklyGoal, streakDays, bestStreakDays } = useData();
  const { thisWeek, lastWeek, toBeat } = weekRace(reviewsPerDay, weekday);
  const message =
    lastWeek === 0
      ? t("score.race.first")
      : toBeat === 0
        ? t("score.race.won")
        : t("score.race.toBeat", { count: toBeat });
  // La pista termina un poco después del que va primero.
  const length = Math.max(thisWeek, lastWeek, 1) * 1.15;
  const at = (value: number) => `${(value / length) * 100}%`;
  return (
    <div className="score-race">
      <h3>{t("score.race.title")}</h3>
      {hero && (
        <>
          <div className="track-line" aria-hidden="true">
            <span className="track-done" style={{ width: at(thisWeek) }} />
            {lastWeek > 0 && <span className="track-flag" style={{ left: at(lastWeek) }} />}
            <span className="track-runner" style={{ left: at(thisWeek) }} />
          </div>
          <p className="track-names">
            <span className="you">{t("score.race.you", { count: thisWeek })}</span>
            {lastWeek > 0 && <span>{t("score.race.last", { count: lastWeek })}</span>}
          </p>
        </>
      )}
      <p className="race-message">{message}</p>
      {hero && (
        <div className="score-goal">
          <p>{t("score.goal", { done: daysThisWeek, goal: weeklyGoal })}</p>
          <span className="pips" aria-hidden="true">
            {Array.from({ length: weeklyGoal }, (_, index) => index + 1).map((day) => (
              <span key={day} className={day <= daysThisWeek ? "on" : undefined} />
            ))}
          </span>
          {bestStreakDays > 0 && (
            <p>
              {t(streakDays >= bestStreakDays ? "score.record.now" : "score.record", {
                days: bestStreakDays,
              })}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
