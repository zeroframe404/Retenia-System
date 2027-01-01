import { useState } from "react";
import { useData } from "../data";
import { useSettings } from "../settings-context";
import { Check, Segmented } from "../ui/controls";
import { Icon } from "../ui/icon";
import { useNotice } from "../ui/toast";
import { usePageTitle } from "../use-page-title";
import { Clock } from "./clock";
import {
  clockModels,
  clockStyles,
  loadConfig,
  saveConfig,
  type WidgetConfig,
  weatherParts,
} from "./widget-config";
import { widgets } from "./widgets";

export type ConfigurableWidget = keyof WidgetConfig;

const places = ["auto", "choose"] as const;

/** Ajustes del clima o del reloj. Cada cambio se guarda en el momento. */
export function ConfigureWidget({
  widget,
  onBack,
}: {
  widget: ConfigurableWidget;
  onBack: () => void;
}) {
  const { t } = useSettings();
  const [config, setConfig] = useState(loadConfig);
  const name = t(widgets[widget].title);
  usePageTitle(t("widgets.configure", { name }));

  const change = <K extends ConfigurableWidget>(key: K, value: Partial<WidgetConfig[K]>) => {
    const next = { ...config, [key]: { ...config[key], ...value } };
    setConfig(next);
    saveConfig(next);
  };

  return (
    <main className="full narrow">
      <header className="full-header">
        <button type="button" className="icon-btn" aria-label={t("config.back")} onClick={onBack}>
          <Icon name="back" />
        </button>
        <h1>{t("widgets.configure", { name })}</h1>
      </header>
      {widget === "weather" ? (
        <WeatherOptions config={config.weather} change={(value) => change("weather", value)} />
      ) : (
        <ClockOptions config={config.clock} change={(value) => change("clock", value)} />
      )}
    </main>
  );
}

function WeatherOptions({
  config,
  change,
}: {
  config: WidgetConfig["weather"];
  change: (value: Partial<WidgetConfig["weather"]>) => void;
}) {
  const { t } = useSettings();
  const notify = useNotice();
  const { weather } = useData();
  return (
    <>
      <Segmented
        name="place"
        legend={t("config.place")}
        options={places}
        label={(place) => t(`config.${place}`)}
        value={config.place}
        onChange={(place) => change({ place })}
      />
      {config.place === "choose" && (
        <label className="field">
          {t("config.city")}
          <input
            className="input"
            value={config.city}
            onChange={(event) => change({ city: event.target.value })}
          />
        </label>
      )}
      {weather && (
        <div className="card banner">
          <p>{t("config.detected", { city: weather.city })}</p>
          <div className="actions">
            <button
              type="button"
              className="btn solid"
              onClick={() => {
                change({ place: "choose", city: weather.city });
                notify("config.keep.done");
              }}
            >
              {t("config.keep")}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                change({ place: "auto" });
                notify("config.follow.done");
              }}
            >
              {t("config.follow")}
            </button>
          </div>
        </div>
      )}
      <fieldset className="group">
        <legend>{t("config.shown")}</legend>
        {weatherParts.map((part) => (
          <Check
            key={part}
            checked={config.shown.includes(part)}
            onChange={(on) =>
              change({
                shown: weatherParts.filter((other) =>
                  other === part ? on : config.shown.includes(other),
                ),
              })
            }
          >
            {t(`config.${part}`)}
          </Check>
        ))}
      </fieldset>
    </>
  );
}

function ClockOptions({
  config,
  change,
}: {
  config: WidgetConfig["clock"];
  change: (value: Partial<WidgetConfig["clock"]>) => void;
}) {
  const { t } = useSettings();
  return (
    <>
      <Segmented
        name="style"
        legend={t("config.style")}
        options={clockStyles}
        label={(style) => t(`config.${style}`)}
        value={config.style}
        onChange={(style) => change({ style })}
      />
      <Segmented
        name="model"
        legend={t("config.model")}
        options={clockModels}
        label={(model) => t(`config.model.${model}`)}
        value={config.model}
        onChange={(model) => change({ model })}
      />
      <Check checked={config.date} onChange={(date) => change({ date })}>
        {t("config.date")}
      </Check>
      <div className="card">
        <Clock />
      </div>
    </>
  );
}
