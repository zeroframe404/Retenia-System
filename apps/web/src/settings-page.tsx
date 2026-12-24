import { useState } from "react";
import { AiKeySection } from "./ai-key-section";
import { Choice } from "./choice";
import { languageNames, languages } from "./messages";
import { useSession } from "./session-context";
import { textSizes, themes } from "./settings";
import { useSettings } from "./settings-context";
import { usePageTitle } from "./use-page-title";

export function SettingsPage() {
  const { settings, update, t } = useSettings();
  const { user, signOut } = useSession();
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
      <AiKeySection />
      {signOut && <Account name={user.name} signOut={signOut} />}
    </section>
  );
}

function Account({ name, signOut }: { name: string; signOut: () => Promise<boolean> }) {
  const { t } = useSettings();
  const [failed, setFailed] = useState(false);
  return (
    <div className="account">
      <h2>{t("settings.account")}</h2>
      <p>
        {t("settings.signedInAs")} <strong>{name}</strong>
      </p>
      <button type="button" className="button" onClick={async () => setFailed(!(await signOut()))}>
        {t("settings.signOut")}
      </button>
      {failed && (
        <p className="error" role="alert">
          {t("settings.signOut.error")}
        </p>
      )}
    </div>
  );
}
