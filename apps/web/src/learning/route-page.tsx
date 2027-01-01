import { Link, useNavigate } from "react-router";
import { type Lesson, type LessonStatus, useData } from "../data";
import { useSettings } from "../settings-context";
import { Page } from "../shell/page";
import { Bar } from "../ui/controls";
import { Icon, type IconName } from "../ui/icon";
import { useNotice } from "../ui/toast";

const marks: Record<LessonStatus, IconName> = {
  mastered: "check",
  current: "play",
  locked: "lock",
};
const statuses = ["mastered", "current", "locked"] as const;

export function RoutePage() {
  const { t } = useSettings();
  const notify = useNotice();
  const { course } = useData();
  if (!course) {
    return (
      <Page
        title={t("nav.routes")}
        actions={
          <Link className="btn solid" to="/rutas/nueva">
            {t("route.new")}
          </Link>
        }
      >
        <p>{t("route.empty")}</p>
      </Page>
    );
  }
  const mastered = t("route.mastered", {
    done: course.sectionsDone,
    total: course.sectionsTotal,
  });

  return (
    <Page
      title={course.name}
      actions={
        <>
          <button type="button" className="btn" onClick={() => notify("notice.soon")}>
            {t("route.all")}
          </button>
          <button type="button" className="btn" onClick={() => notify("notice.soon")}>
            {t("route.edit")}
          </button>
          <Link className="btn solid" to="/rutas/nueva">
            {t("route.new")}
          </Link>
        </>
      }
    >
      <div className="route-summary">
        <Bar value={course.sectionsDone / course.sectionsTotal} label={mastered} />
        <p className="muted">{mastered}</p>
        <ul className="legend" aria-label={t("route.legend")}>
          {statuses.map((status) => (
            <li key={status} className={status}>
              {t(`route.status.${status}`)}
            </li>
          ))}
        </ul>
      </div>

      {course.modules.map((module, moduleIndex) => (
        <section className="module" key={module.title}>
          <header className={`module-bar ${module.status}`}>
            <h2>{t("route.module", { number: moduleIndex + 1, title: module.title })}</h2>
            <span>
              {t(
                module.status === "current"
                  ? "route.module.current"
                  : `route.status.${module.status}`,
              )}
            </span>
          </header>
          {module.sections.map((section, sectionIndex) => (
            <div className="section" key={section.title}>
              <h3>{t("route.section", { number: sectionIndex + 1, title: section.title })}</h3>
              <ol className="path">
                {section.lessons.map((lesson, lessonIndex) => (
                  <LessonNode key={lesson.title} lesson={lesson} number={lessonIndex + 1} />
                ))}
              </ol>
            </div>
          ))}
        </section>
      ))}
    </Page>
  );
}

function LessonNode({ lesson, number }: { lesson: Lesson; number: number }) {
  const { t } = useSettings();
  const notify = useNotice();
  const navigate = useNavigate();
  const status =
    lesson.percent === undefined
      ? t(`route.status.${lesson.status}`)
      : t("route.lessonProgress", { percent: lesson.percent });

  return (
    <li className={`lesson ${lesson.status} step-${lesson.step + 1}`}>
      <button
        type="button"
        className="node"
        aria-label={`${lesson.title}. ${status}`}
        onClick={() => (lesson.status === "locked" ? notify("route.locked") : navigate("/sesion"))}
      >
        <Icon name={marks[lesson.status]} />
      </button>
      <p>
        <span className="muted">{t("route.lesson", { number })}</span>
        <strong>{lesson.title}</strong>
        {lesson.percent !== undefined && <span className="muted">{status}</span>}
      </p>
      {lesson.status === "current" && (
        <Link className="btn primary" to="/sesion">
          {t("route.start")}
        </Link>
      )}
    </li>
  );
}
