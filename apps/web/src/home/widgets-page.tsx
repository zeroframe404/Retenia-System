import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useSettings } from "../settings-context";
import { Segmented } from "../ui/controls";
import { Icon } from "../ui/icon";
import { useNotice } from "../ui/toast";
import { usePageTitle } from "../use-page-title";
import { type ConfigurableWidget, ConfigureWidget } from "./configure-widget";
import {
  defaultWidgets,
  loadWidgets,
  saveWidgets,
  useDevice,
  type WidgetId,
  widgetIds,
  widgets,
} from "./widgets";

const tabs = ["gallery", "mine"] as const;
type View = (typeof tabs)[number] | "all" | "order";

const isConfigurable = (id: WidgetId): id is ConfigurableWidget =>
  id === "weather" || id === "clock";

/** Editor de los widgets de Inicio. Nada se guarda hasta tocar «Guardar». */
export function WidgetsPage() {
  const { t } = useSettings();
  const notify = useNotice();
  const navigate = useNavigate();
  const device = useDevice();
  const [params] = useSearchParams();
  const [view, setView] = useState<View>(params.get("vista") === "todos" ? "all" : "gallery");
  const [draft, setDraft] = useState(() => loadWidgets(device));
  const [configuring, setConfiguring] = useState<ConfigurableWidget | null>(null);
  usePageTitle(t("widgets.editTitle"));

  if (configuring) {
    return <ConfigureWidget widget={configuring} onBack={() => setConfiguring(null)} />;
  }

  const save = () => {
    saveWidgets(device, draft);
    notify("widgets.saved");
    navigate("/");
  };
  const toggle = (id: WidgetId) =>
    setDraft(draft.includes(id) ? draft.filter((other) => other !== id) : [...draft, id]);

  return (
    <main className="full">
      <header className="full-header">
        <h1>{t("widgets.editTitle")}</h1>
        <div className="actions">
          <button type="button" className="btn" onClick={() => navigate("/")}>
            {t("widgets.cancel")}
          </button>
          <button type="button" className="btn primary" onClick={save}>
            {t("widgets.save")}
          </button>
        </div>
      </header>

      {view === "gallery" || view === "mine" ? (
        <div className="editor-bar">
          <Segmented
            name="tab"
            legend={t("widgets.editTitle")}
            hideLegend
            options={tabs}
            label={(tab) => t(`widgets.${tab}`)}
            value={view}
            onChange={setView}
          />
          <button type="button" className="btn" onClick={() => setView("order")}>
            {t("widgets.order")}
          </button>
        </div>
      ) : (
        <p>
          <button type="button" className="btn plain" onClick={() => setView("gallery")}>
            <Icon name="back" />
            {t("widgets.back")}
          </button>
        </p>
      )}

      {view === "gallery" && (
        <>
          {/* La galería ofrece los que no vienen puestos; «Ver más» los muestra todos. */}
          <Gallery
            ids={widgetIds.filter((id) => !defaultWidgets[device].includes(id)).slice(0, 8)}
            draft={draft}
            toggle={toggle}
          />
          <p className="center">
            <button type="button" className="btn" onClick={() => setView("all")}>
              {t("widgets.showMore")}
            </button>
          </p>
        </>
      )}
      {view === "all" && <AllWidgets draft={draft} toggle={toggle} />}
      {view === "mine" && <Mine draft={draft} toggle={toggle} configure={setConfiguring} />}
      {view === "order" && <Order draft={draft} setDraft={setDraft} />}
    </main>
  );
}

interface ListProps {
  draft: WidgetId[];
  toggle: (id: WidgetId) => void;
}

function Gallery({ ids, draft, toggle }: ListProps & { ids: WidgetId[] }) {
  const { t } = useSettings();
  return (
    <ul className="gallery">
      {ids.map((id) => {
        const { size, title } = widgets[id];
        const added = draft.includes(id);
        const name = t(title);
        return (
          <li key={id} className={`card size-${size}`}>
            <span className="preview" aria-hidden="true" />
            <strong>{name}</strong>
            <span className="muted">
              {t(`widgets.size.${size}`)}
              {added && ` · ${t("widgets.onHome")}`}
            </span>
            <button
              type="button"
              className="icon-btn"
              aria-label={t(added ? "widgets.remove" : "widgets.add", { name })}
              onClick={() => toggle(id)}
            >
              <Icon name={added ? "check" : "plus"} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function AllWidgets({ draft, toggle }: ListProps) {
  const { t } = useSettings();
  const [query, setQuery] = useState("");
  const found = widgetIds.filter((id) =>
    t(widgets[id].title).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );
  return (
    <>
      <h2>{t("widgets.all")}</h2>
      <input
        className="input"
        type="search"
        aria-label={t("widgets.search")}
        placeholder={t("widgets.search")}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {found.length === 0 && <p role="status">{t("widgets.none")}</p>}
      <Gallery ids={found} draft={draft} toggle={toggle} />
    </>
  );
}

function Mine({
  draft,
  toggle,
  configure,
}: ListProps & { configure: (id: ConfigurableWidget) => void }) {
  const { t } = useSettings();
  if (draft.length === 0) return <p>{t("widgets.empty")}</p>;
  return (
    <ul className="rows">
      {draft.map((id) => {
        const { size, title } = widgets[id];
        const name = t(title);
        return (
          <li key={id} className="card">
            <span>
              <strong>{name}</strong>
              <span className="muted">{t(`widgets.size.${size}`)}</span>
            </span>
            {isConfigurable(id) && (
              <button
                type="button"
                className="icon-btn"
                aria-label={t("widgets.configure", { name })}
                onClick={() => configure(id)}
              >
                <Icon name="settings" />
              </button>
            )}
            <button
              type="button"
              className="icon-btn"
              aria-label={t("widgets.remove", { name })}
              onClick={() => toggle(id)}
            >
              <Icon name="close" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Pasa el elemento de una posición a otra. */
export function move<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  if (to < 0 || to >= next.length) return next;
  const [item] = next.splice(from, 1);
  if (item !== undefined) next.splice(to, 0, item);
  return next;
}

function Order({ draft, setDraft }: { draft: WidgetId[]; setDraft: (ids: WidgetId[]) => void }) {
  const { t } = useSettings();
  const [dragged, setDragged] = useState<number | null>(null);
  return (
    <>
      <h2>{t("widgets.orderTitle")}</h2>
      <p className="muted">{t("widgets.orderNote")}</p>
      <p className="muted">{t("widgets.dragHint")}</p>
      <div className="order">
        <ol className="rows" aria-label={t("widgets.orderList")}>
          {draft.map((id, index) => {
            const name = t(widgets[id].title);
            return (
              <li
                key={id}
                className="card"
                draggable
                onDragStart={() => setDragged(index)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => {
                  if (dragged !== null) setDraft(move(draft, dragged, index));
                  setDragged(null);
                }}
              >
                <span>
                  <span aria-hidden="true">⠿ </span>
                  {index + 1}. {name}
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={t("widgets.up", { name })}
                  disabled={index === 0}
                  onClick={() => setDraft(move(draft, index, index - 1))}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={t("widgets.down", { name })}
                  disabled={index === draft.length - 1}
                  onClick={() => setDraft(move(draft, index, index + 1))}
                >
                  ↓
                </button>
              </li>
            );
          })}
        </ol>
        <section>
          <h3>{t("widgets.preview")}</h3>
          <div className="widgets mini" aria-hidden="true">
            {draft.map((id) => (
              <div key={id} className={`preview widget-${id} size-${widgets[id].size}`}>
                {t(widgets[id].title)}
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
