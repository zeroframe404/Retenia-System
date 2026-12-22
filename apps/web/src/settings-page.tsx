import { languageNames, languages } from "./messages";
import { textSizes, themes } from "./settings";
import { useSettings } from "./settings-context";
import { usePageTitle } from "./use-page-title";

export function SettingsPage() {
  const { settings, update, t } = useSettings();
  usePageTitle(t("settings.title"));
  return (
    <section className="page">
      <h1>{t("settings.title")}</h1>
      <p className="lead">{t("settings.scope")}</p>
      <Choice
        name="language"
        legend={t("settings.language")}
        options={languages}
        label={(language) => languageNames[language]}
        value={settings.language}
        onChange={(language) => update({ language })}
      />
      <Choice
        name="theme"
        legend={t("settings.theme")}
        options={themes}
        label={(theme) => t(`settings.theme.${theme}`)}
        value={settings.theme}
        onChange={(theme) => update({ theme })}
      />
      <Choice
        name="textSize"
        legend={t("settings.textSize")}
        options={textSizes}
        label={(textSize) => t(`settings.textSize.${textSize}`)}
        value={settings.textSize}
        onChange={(textSize) => update({ textSize })}
      />
    </section>
  );
}

interface ChoiceProps<T extends string> {
  name: string;
  legend: string;
  options: readonly T[];
  label: (option: T) => string;
  value: T;
  onChange: (option: T) => void;
}

function Choice<T extends string>(props: ChoiceProps<T>) {
  return (
    <fieldset className="choice">
      <legend>{props.legend}</legend>
      <div className="options">
        {props.options.map((option) => (
          <label key={option}>
            <input
              type="radio"
              name={props.name}
              checked={option === props.value}
              onChange={() => props.onChange(option)}
            />
            {props.label(option)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
