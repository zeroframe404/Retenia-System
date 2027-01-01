import { type ReactNode, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useData } from "../data";
import { useSettings } from "../settings-context";
import { Bar, Check, Segmented } from "../ui/controls";
import { Icon, type IconName } from "../ui/icon";
import { useNotice } from "../ui/toast";
import { Clock, useNow } from "./clock";
import { loadConfig } from "./widget-config";
import { type WidgetId, widgets } from "./widgets";

/** La tarjeta de un widget en Inicio. */
export function WidgetCard({ id }: { id: WidgetId }) {
  const { t } = useSettings();
  const Content = contents[id];
  const { size, title } = widgets[id];
  return (
    <article className={`card widget widget-${id} size-${size}`} aria-label={t(title)}>
      <Content />
    </article>
  );
}

function Heading({ title, icon, to }: { title: string; icon?: IconName; to?: string }) {
  const { t } = useSettings();
  return (
    <header className="widget-heading">
      <h2>{title}</h2>
      {icon && !to && <Icon name={icon} />}
      {icon && to && (
        <Link className="icon-btn" to={to} aria-label={t("widgets.configure", { name: title })}>
          <Icon name={icon} />
        </Link>
      )}
    </header>
  );
}

const durations = ["10", "25", "45", "custom"] as const;

function QuickSession() {
  const { t } = useSettings();
  const navigate = useNavigate();
  const [duration, setDuration] = useState<(typeof durations)[number]>("25");
  const { course } = useData();
  if (!course) {
    return (
      <>
        <Heading title={t("quick.title")} />
        <NoRoute />
      </>
    );
  }
  return (
    <>
      <Heading title={t("quick.title")} />
      <p>
        <Link className="tag" to="/sesion">
          {t("quick.now", { topic: course.currentTopic })}
        </Link>
      </p>
      <h3>{course.name}</h3>
      <Bar
        value={course.sectionsDone / course.sectionsTotal}
        label={t("quick.mastered", { done: course.sectionsDone, total: course.sectionsTotal })}
      />
      <p className="muted">
        {t("quick.mastered", { done: course.sectionsDone, total: course.sectionsTotal })}
      </p>
      <div className="quick-actions">
        <Segmented
          name="duration"
          legend={t("quick.time")}
          hideLegend
          options={durations}
          label={(option) =>
            option === "custom" ? t("quick.custom") : t("quick.minutes", { count: option })
          }
          value={duration}
          onChange={setDuration}
        />
        {duration === "custom" && (
          <input
            className="input short"
            type="number"
            min="1"
            max="240"
            defaultValue="30"
            aria-label={t("quick.customMinutes")}
          />
        )}
        <button type="button" className="btn primary big" onClick={() => navigate("/sesion")}>
          {t("quick.start")}
        </button>
      </div>
    </>
  );
}

function NoRoute() {
  const { t } = useSettings();
  return (
    <>
      <p className="muted">{t("route.empty")}</p>
      <Link className="btn" to="/rutas/nueva">
        {t("route.new")}
      </Link>
    </>
  );
}

function NoExam() {
  const { t } = useSettings();
  return (
    <>
      <p>{t("exams.empty")}</p>
      <Link className="btn" to="/examenes/nuevo">
        {t("exams.new")}
      </Link>
    </>
  );
}

function NextExam() {
  const { t } = useSettings();
  const { exam } = useData();
  return (
    <>
      <Heading title={t("nextExam.title")} />
      {exam ? (
        <>
          <h3>{exam.name}</h3>
          <p className="big-figure">{t("nextExam.days", { days: exam.daysLeft })}</p>
          <p>{t("nextExam.today", { topic: exam.todayTopic })}</p>
          <Link className="btn" to="/examenes">
            {t("nextExam.plan")}
          </Link>
        </>
      ) : (
        <NoExam />
      )}
    </>
  );
}

function Weather() {
  const { t } = useSettings();
  const { weather } = useData();
  const { place, city, shown } = loadConfig().weather;
  const has = (part: (typeof shown)[number]) => shown.includes(part);
  return (
    <>
      <Heading title={t("weather.title")} icon="cloud" to="/widgets/configurar?widget=weather" />
      {weather ? (
        <>
          {has("temperature") && <p className="big-figure">{weather.temperature}°</p>}
          {has("sky") && <p>{t("weather.partlyCloudy")}</p>}
          {(has("max") || has("min")) && (
            <p className="muted">
              {t("weather.rangeShort", { max: weather.max, min: weather.min })}
            </p>
          )}
          {has("feels") && <p className="muted">{t("weather.feels", { temp: weather.feels })}</p>}
          {has("extra") && <p className="muted">{t("weather.extra")}</p>}
          <p className="muted">{(place === "choose" && city) || weather.city}</p>
        </>
      ) : (
        <p className="muted">{t("weather.empty")}</p>
      )}
    </>
  );
}

function ClockWidget() {
  const { t } = useSettings();
  return (
    <>
      <Heading title={t("clock.title")} icon="clock" to="/widgets/configurar?widget=clock" />
      <Clock />
    </>
  );
}

function Calendar() {
  const { settings, t } = useSettings();
  const now = useNow(60_000);
  const year = now.getFullYear();
  const month = now.getMonth();
  // La semana empieza en lunes.
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const length = new Date(year, month + 1, 0).getDate();
  // Del 1 al 7 de enero de 2024 va de lunes a domingo.
  const weekdays = [1, 2, 3, 4, 5, 6, 7].map((date) => ({
    date,
    initial: new Date(2024, 0, date).toLocaleDateString(settings.language, { weekday: "narrow" }),
  }));
  return (
    <>
      <Heading title={t("calendar.title")} />
      <p className="muted">
        {now.toLocaleDateString(settings.language, { month: "long", year: "numeric" })}
      </p>
      <div className="month" aria-hidden="true">
        {weekdays.map(({ date, initial }) => (
          <b key={date}>{initial}</b>
        ))}
        {Array.from({ length }, (_, index) => index + 1).map((date) => (
          <span
            key={date}
            className={date === now.getDate() ? "today" : undefined}
            style={date === 1 ? { gridColumnStart: offset + 1 } : undefined}
          >
            {date}
          </span>
        ))}
      </div>
    </>
  );
}

function Reminders() {
  const { t } = useSettings();
  const notify = useNotice();
  const { reminders } = useData();
  const [items, setItems] = useState(reminders);
  return (
    <>
      <Heading title={t("reminders.title")} />
      {items.length === 0 && <p className="muted">{t("reminders.empty")}</p>}
      <ul className="checklist">
        {items.map((item) => (
          <li key={item.id} className={item.done ? "done" : undefined}>
            <Check
              checked={item.done}
              onChange={(done) =>
                setItems(items.map((other) => (other === item ? { ...item, done } : other)))
              }
            >
              {item.text}
            </Check>
          </li>
        ))}
      </ul>
      <button type="button" className="btn plain" onClick={() => notify("notice.soon")}>
        {t("reminders.add")}
      </button>
    </>
  );
}

function QuickNote() {
  const { t } = useSettings();
  const notify = useNotice();
  const { note } = useData();
  return (
    <>
      <Heading title={t("note.title")} />
      {note ? <p>{note}</p> : <p className="muted">{t("note.empty")}</p>}
      <button type="button" className="btn plain" onClick={() => notify("notice.soon")}>
        {t("note.add")}
      </button>
    </>
  );
}

function Music() {
  const { t } = useSettings();
  const [playing, setPlaying] = useState(false);
  const { track } = useData();
  if (!track) {
    return (
      <>
        <Heading title={t("music.title")} />
        <p className="muted">{t("music.empty")}</p>
      </>
    );
  }
  return (
    <>
      <Heading title={t("music.title")} />
      <div className="track">
        <span className="cover" aria-hidden="true">
          <Icon name="music" />
        </span>
        <p>
          <strong>{track.title}</strong>
          <span className="muted">{track.artist}</span>
        </p>
      </div>
      <Bar value={track.progress} label={t("music.progress")} />
      <div className="player">
        <button type="button" className="icon-btn" aria-label={t("music.previous")}>
          <Icon name="previous" />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label={t(playing ? "music.pause" : "music.play")}
          onClick={() => setPlaying(!playing)}
        >
          <Icon name={playing ? "pause" : "play"} />
        </button>
        <button type="button" className="icon-btn" aria-label={t("music.next")}>
          <Icon name="next" />
        </button>
      </div>
    </>
  );
}

function Streak() {
  const { t } = useSettings();
  const { streakDays, daysThisWeek } = useData();
  return (
    <>
      <Heading title={t("streak.title")} icon="fire" />
      <p className="big-figure">{t("streak.value", { days: streakDays })}</p>
      <div className="dots" aria-hidden="true">
        {[1, 2, 3, 4, 5, 6, 7].map((day) => (
          <span key={day} className={day <= daysThisWeek ? "on" : undefined} />
        ))}
      </div>
    </>
  );
}

function Timer() {
  const { t } = useSettings();
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1_000);
    return () => clearInterval(timer);
  }, [running]);
  const two = (value: number) => String(value).padStart(2, "0");
  return (
    <>
      <Heading title={t("timer.title")} icon="clock" />
      <p className="big-figure">
        {two(Math.floor(seconds / 60))}:{two(seconds % 60)}
      </p>
      <button type="button" className="btn" onClick={() => setRunning(!running)}>
        {t(running ? "timer.stop" : "timer.start")}
      </button>
    </>
  );
}

function Shortcuts() {
  const { t } = useSettings();
  const { materials } = useData();
  return (
    <>
      <Heading title={t("shortcuts.title")} icon="folder" />
      {materials.length === 0 && <p className="muted">{t("materials.empty")}</p>}
      <ul className="links">
        {materials.slice(0, 4).map((material) => (
          <li key={material.name}>
            <Link to="/materiales">{material.name}</Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function Word() {
  const { t } = useSettings();
  const { word } = useData();
  return (
    <>
      <Heading title={t("word.title")} />
      {word ? (
        <>
          <p className="big-figure" lang="en">
            {word.term}
          </p>
          <p className="muted">{word.meaning}</p>
        </>
      ) : (
        <p className="muted">{t("word.empty")}</p>
      )}
    </>
  );
}

function Countdown() {
  const { t } = useSettings();
  const { exam } = useData();
  return (
    <>
      <Heading title={t("countdown.title")} />
      {exam ? (
        <>
          <p className="big-figure">{t("countdown.value", { days: exam.daysLeft })}</p>
          <p className="muted">{exam.name}</p>
        </>
      ) : (
        <NoExam />
      )}
    </>
  );
}

function StudyTime() {
  const { t } = useSettings();
  const { reviewsPerDay, studiedMinutes } = useData();
  const max = Math.max(...reviewsPerDay);
  return (
    <>
      <Heading title={t("studyTime.title")} icon="progress" />
      <p className="big-figure">
        {t("studyTime.value", {
          hours: Math.floor(studiedMinutes / 60),
          minutes: studiedMinutes % 60,
        })}
      </p>
      <div className="columns" role="img" aria-label={t("studyTime.chart")}>
        {reviewsPerDay
          .map((value, day) => ({ day, value }))
          .map(({ day, value }) => (
            <span key={day} style={{ height: `${(value / max) * 100}%` }} />
          ))}
      </div>
    </>
  );
}

function Pending() {
  const { t } = useSettings();
  const { pendingReviews } = useData();
  return (
    <>
      <Heading title={t("pending.title")} />
      <p className="big-figure">{t("pending.value", { count: pendingReviews })}</p>
      {pendingReviews > 0 && (
        <Link className="btn" to="/sesion">
          {t("quick.start")}
        </Link>
      )}
    </>
  );
}

function ContinueRoute() {
  const { t } = useSettings();
  const { course } = useData();
  return (
    <>
      <Heading title={t("continueRoute.title")} icon="routes" />
      {course ? (
        <>
          <h3>{course.name}</h3>
          <Bar
            value={course.sectionsDone / course.sectionsTotal}
            label={t("quick.mastered", { done: course.sectionsDone, total: course.sectionsTotal })}
          />
          <Link className="btn" to="/rutas">
            {t("continueRoute.open")}
          </Link>
        </>
      ) : (
        <NoRoute />
      )}
    </>
  );
}

const sounds = ["rain", "cafe", "noise"] as const;

function Sounds() {
  const { t } = useSettings();
  const [active, setActive] = useState<(typeof sounds)[number] | null>(null);
  return (
    <>
      <Heading title={t("sounds.title")} icon="music" />
      <div className="actions">
        {sounds.map((sound) => (
          <button
            type="button"
            key={sound}
            className={active === sound ? "btn solid" : "btn"}
            aria-pressed={active === sound}
            onClick={() => setActive(active === sound ? null : sound)}
          >
            {t(`sounds.${sound}`)}
          </button>
        ))}
      </div>
    </>
  );
}

const contents: Record<WidgetId, () => ReactNode> = {
  session: QuickSession,
  exam: NextExam,
  weather: Weather,
  clock: ClockWidget,
  calendar: Calendar,
  reminders: Reminders,
  note: QuickNote,
  music: Music,
  streak: Streak,
  timer: Timer,
  shortcuts: Shortcuts,
  word: Word,
  countdown: Countdown,
  studyTime: StudyTime,
  pending: Pending,
  route: ContinueRoute,
  sounds: Sounds,
};
