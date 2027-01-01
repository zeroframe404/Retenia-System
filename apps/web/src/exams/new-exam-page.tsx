import { type FormEvent, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useData } from "../data";
import { useSettings } from "../settings-context";
import { Page } from "../shell/page";
import { Check, Segmented } from "../ui/controls";
import { useNotice } from "../ui/toast";

const days = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
const units = ["hours", "minutes"] as const;

type Day = (typeof days)[number];
type Time = { unit: (typeof units)[number]; amount: number };
type Week = Partial<Record<Day, Time>>;

const fallbackTime: Time = { unit: "hours", amount: 1 };

export function NewExamPage() {
  const { t } = useSettings();
  const notify = useNotice();
  const [params] = useSearchParams();
  const { course, exam } = useData();
  // Solo al editar hay algo que traer; un examen nuevo empieza en blanco.
  const editing = params.has("editar") && exam !== null;
  const saved = editing ? exam : null;
  const [week, setWeek] = useState<Week>({});
  const [general, setGeneral] = useState<Time>(fallbackTime);
  const [advanced, setAdvanced] = useState(false);
  const examTopics = saved?.topics ?? [];
  const [topics, setTopics] = useState<string[]>(() => examTopics.map((topic) => topic.name));

  const toggleDay = (day: Day) => {
    const { [day]: current, ...rest } = week;
    setWeek(current ? rest : { ...week, [day]: general });
  };

  const create = (event: FormEvent) => {
    event.preventDefault();
    notify("newExam.unavailable");
  };

  const title = t(editing ? "newExam.editTitle" : "newExam.title");

  return (
    <Page title={title} back="/examenes" className="narrow">
      {advanced ? (
        <DayTime
          week={week}
          setWeek={setWeek}
          toggleDay={toggleDay}
          close={() => setAdvanced(false)}
        />
      ) : (
        <form className="stack" onSubmit={create}>
          <label className="field">
            {t("newExam.name")}
            <input className="input" defaultValue={saved?.name} required />
          </label>
          <label className="field">
            {t("newExam.course")}
            <select className="input">
              {course ? (
                <option>{course.name}</option>
              ) : (
                <option value="">{t("newExam.noCourse")}</option>
              )}
            </select>
          </label>
          <label className="field">
            {t("newExam.date")}
            <input className="input" type="date" defaultValue={saved?.date} required />
          </label>

          <fieldset className="group">
            <legend>{t("newExam.days")}</legend>
            <div className="days">
              {days.map((day) => (
                <button
                  type="button"
                  key={day}
                  className="day"
                  aria-pressed={day in week}
                  aria-label={t(`day.${day}`)}
                  onClick={() => toggleDay(day)}
                >
                  {t(`day.${day}.short`)}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="group">
            <legend>{t("newExam.perDay")}</legend>
            <div className="actions">
              <Segmented
                name="unit"
                legend={t("newExam.unit")}
                hideLegend
                options={units}
                label={(unit) => t(`newExam.${unit}`)}
                value={general.unit}
                onChange={(unit) => setGeneral({ ...general, unit })}
              />
              <input
                className="input short"
                type="number"
                min="1"
                max="600"
                aria-label={t("newExam.amount")}
                value={general.amount}
                onChange={(event) => setGeneral({ ...general, amount: Number(event.target.value) })}
              />
              <button type="button" className="btn" onClick={() => setAdvanced(true)}>
                {t("newExam.advanced")}
              </button>
            </div>
          </fieldset>

          <fieldset className="group">
            <legend>{t("newExam.topics")}</legend>
            <p className="muted">{t("newExam.topics.note")}</p>
            {examTopics.length === 0 && <p className="muted">{t("newExam.noTopics")}</p>}
            {examTopics.map((topic) => (
              <div className="topic" key={topic.name}>
                <Check
                  checked={topics.includes(topic.name)}
                  onChange={(on) =>
                    setTopics(on ? [...topics, topic.name] : topics.filter((n) => n !== topic.name))
                  }
                >
                  {topic.name}
                </Check>
                <input
                  className="input short"
                  type="number"
                  min="0"
                  max="100"
                  defaultValue={topic.weight}
                  aria-label={t("newExam.weight", { topic: topic.name })}
                />
              </div>
            ))}
          </fieldset>

          <p className="muted">{t("newExam.note")}</p>
          <div className="actions end">
            <Link className="btn" to="/examenes">
              {t("newExam.cancel")}
            </Link>
            <button type="submit" className="btn primary">
              {t("newExam.create")}
            </button>
          </div>
        </form>
      )}
    </Page>
  );
}

function DayTime({
  week,
  setWeek,
  toggleDay,
  close,
}: {
  week: Week;
  setWeek: (week: Week) => void;
  toggleDay: (day: Day) => void;
  close: () => void;
}) {
  const { t } = useSettings();
  // Cancelar devuelve la semana como estaba al entrar.
  const [before] = useState(week);
  return (
    <section className="stack">
      <h2>{t("dayTime.title")}</h2>
      <p className="muted">{t("dayTime.note")}</p>
      <ul className="stack">
        {days.map((day) => {
          const time = week[day];
          const name = t(`day.${day}`);
          const change = (value: Partial<Time>) =>
            setWeek({ ...week, [day]: { ...(time ?? fallbackTime), ...value } });
          return (
            <li className="card day-row" key={day}>
              <button
                type="button"
                className="day"
                aria-pressed={time !== undefined}
                aria-label={name}
                onClick={() => toggleDay(day)}
              >
                {t(`day.${day}.short`)}
              </button>
              <span className="day-name">{name}</span>
              {time ? (
                <>
                  <select
                    className="input auto"
                    aria-label={t("dayTime.unit", { day: name })}
                    value={time.unit}
                    onChange={(event) =>
                      change({ unit: event.target.value === "minutes" ? "minutes" : "hours" })
                    }
                  >
                    {units.map((unit) => (
                      <option key={unit} value={unit}>
                        {t(`newExam.${unit}`)}
                      </option>
                    ))}
                  </select>
                  <input
                    className="input short"
                    type="number"
                    min="1"
                    max="600"
                    aria-label={t("dayTime.amount", { day: name })}
                    value={time.amount}
                    onChange={(event) => change({ amount: Number(event.target.value) })}
                  />
                </>
              ) : (
                <span className="muted">{t("dayTime.off")}</span>
              )}
            </li>
          );
        })}
      </ul>
      <div className="actions end">
        <button
          type="button"
          className="btn"
          onClick={() => {
            setWeek(before);
            close();
          }}
        >
          {t("newExam.cancel")}
        </button>
        <button type="button" className="btn primary" onClick={close}>
          {t("dayTime.save")}
        </button>
      </div>
    </section>
  );
}
