import { useState } from "react";
import { Link } from "react-router";
import { type Material, useData } from "../data";
import type { MessageKey, MessageParams } from "../messages";
import { useSettings } from "../settings-context";
import { Page } from "../shell/page";
import { Icon } from "../ui/icon";
import { useNotice } from "../ui/toast";

const sorts = ["recent", "name"] as const;

export function MaterialsPage() {
  const { settings, t } = useSettings();
  const notify = useNotice();
  const { course, materials } = useData();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [sort, setSort] = useState<(typeof sorts)[number]>("recent");

  const kinds = [...new Set(materials.map((item) => item.kind))];
  const needle = query.trim().toLocaleLowerCase();
  const found = materials
    .filter((item) => kind === "all" || item.kind === kind)
    .filter((item) => item.name.toLocaleLowerCase().includes(needle))
    .sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name, settings.language) : a.ageHours - b.ageHours,
    );

  const status = ({ status }: Material): [MessageKey, MessageParams?] => {
    if (status.type === "uploading") return ["materials.uploading", { ...status }];
    if (status.type === "transcribing") return ["materials.transcribing", { ...status }];
    return ["materials.ready"];
  };

  const modified = ({ ageHours }: Material) => {
    if (ageHours < 2) return t("date.today");
    if (ageHours < 24) return t("date.hoursAgo", { hours: ageHours });
    if (ageHours < 26) return t("date.yesterday");
    return new Date(Date.now() - ageHours * 3_600_000).toLocaleDateString(settings.language, {
      weekday: "long",
    });
  };

  const addFiles = () => notify("notice.soon");

  return (
    <Page
      title={t("materials.title")}
      actions={
        <>
          <button type="button" className="btn desktop-only" onClick={() => notify("notice.soon")}>
            {t("materials.fromUrl")}
          </button>
          <button type="button" className="btn desktop-only" onClick={addFiles}>
            {t("materials.fromFolder")}
          </button>
          <button type="button" className="btn solid desktop-only" onClick={addFiles}>
            {t("materials.new")}
          </button>
          <button type="button" className="btn solid phone-only" onClick={addFiles}>
            {t("materials.add")}
          </button>
        </>
      }
    >
      {course && (
        <nav className="breadcrumb" aria-label={t("materials.path")}>
          <Link to="/materiales">{t("materials.title")}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{course.name}</span>
        </nav>
      )}
      {materials.length === 0 ? (
        <p>{t("materials.empty")}</p>
      ) : (
        <>
          <div className="filters">
            <input
              className="input"
              type="search"
              aria-label={t("materials.search")}
              placeholder={t("materials.search")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <select
              className="input auto"
              aria-label={t("materials.type")}
              value={kind}
              onChange={(event) => setKind(event.target.value)}
            >
              <option value="all">{t("materials.type.all")}</option>
              {kinds.map((option) => (
                <option key={option} value={option}>
                  {t(`materials.kind.${option}`)}
                </option>
              ))}
            </select>
            <select
              className="input auto"
              aria-label={t("materials.sort")}
              value={sort}
              onChange={(event) => setSort(event.target.value === "name" ? "name" : "recent")}
            >
              {sorts.map((option) => (
                <option key={option} value={option}>
                  {t(`materials.sort.${option}`)}
                </option>
              ))}
            </select>
          </div>

          {found.length === 0 ? (
            <p role="status">{t("materials.none")}</p>
          ) : (
            <table className="table stacked">
              <thead>
                <tr>
                  <th scope="col">{t("materials.name")}</th>
                  <th scope="col">{t("materials.kind")}</th>
                  <th scope="col">{t("materials.status")}</th>
                  <th scope="col">{t("materials.modified")}</th>
                </tr>
              </thead>
              <tbody>
                {found.map((item) => (
                  <tr key={item.name}>
                    <td>
                      <Icon name={item.kind === "folder" ? "folder" : "note"} />
                      {item.name}
                    </td>
                    <td className="desktop-only">{t(`materials.kind.${item.kind}`)}</td>
                    <td>{t(...status(item))}</td>
                    <td className="desktop-only">{modified(item)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      <button type="button" className="drop" onClick={addFiles}>
        <Icon name="upload" />
        <strong>{t("materials.drop")}</strong>
        <span className="muted">{t("materials.formats")}</span>
      </button>
    </Page>
  );
}
