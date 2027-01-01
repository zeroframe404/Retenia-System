import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router";
import { course, routeMaterials } from "../demo/data";
import { useSettings } from "../settings-context";
import { Page } from "../shell/page";
import { Check } from "../ui/controls";
import { Icon } from "../ui/icon";
import { useNotice } from "../ui/toast";

const origins = ["library", "upload"] as const;

export function NewRoutePage() {
  const { t } = useSettings();
  const notify = useNotice();
  const navigate = useNavigate();
  const [chosen, setChosen] = useState(routeMaterials);
  const [own, setOwn] = useState(true);
  const [web, setWeb] = useState(false);

  const create = (event: FormEvent) => {
    event.preventDefault();
    notify("newRoute.demo");
    navigate("/rutas");
  };

  return (
    <Page title={t("newRoute.title")} back="/rutas" className="narrow">
      <form className="stack" onSubmit={create}>
        <label className="field">
          {t("newRoute.name")}
          <input className="input" defaultValue={course.name} required />
        </label>

        <section className="stack">
          <h3>{t("newRoute.materials")}</h3>
          <div className="actions">
            <Link className="btn" to="/materiales">
              {t("newRoute.choose")}
            </Link>
            <button type="button" className="btn" onClick={() => notify("materials.files.demo")}>
              <Icon name="upload" />
              {t("newRoute.upload")}
            </button>
          </div>
          {chosen.length === 0 && <p className="muted">{t("newRoute.noMaterials")}</p>}
          {origins.map((origin) => {
            const items = chosen.filter((item) => item.from === origin);
            if (items.length === 0) return null;
            return (
              <div className="stack" key={origin}>
                <p className="muted">
                  {t(origin === "library" ? "newRoute.fromMaterials" : "newRoute.uploaded")}
                </p>
                <ul className="rows">
                  {items.map((item) => (
                    <li className="card" key={item.name}>
                      <span>
                        <strong>{item.name}</strong>
                        <span className="muted">{t(`materials.kind.${item.kind}`)}</span>
                      </span>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={t("newRoute.remove", { name: item.name })}
                        onClick={() => setChosen(chosen.filter((other) => other !== item))}
                      >
                        <Icon name="close" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </section>

        <fieldset className="group">
          <legend>{t("newRoute.source")}</legend>
          <Check checked={own} onChange={setOwn} detail={t("newRoute.own.detail")}>
            {t("newRoute.own")}
          </Check>
          <Check checked={web} onChange={setWeb} detail={t("newRoute.web.detail")}>
            {t("newRoute.web")}
          </Check>
        </fieldset>

        <div className="actions end">
          <Link className="btn" to="/rutas">
            {t("newRoute.cancel")}
          </Link>
          <button type="submit" className="btn primary">
            {t("newRoute.create")}
          </button>
        </div>
      </form>
    </Page>
  );
}
