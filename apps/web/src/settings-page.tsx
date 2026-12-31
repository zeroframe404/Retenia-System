import { type ReactNode, useState } from "react";
import { languageNames, languages, type MessageKey } from "./messages";
import { useSession } from "./session-context";
import { textSizes, themes } from "./settings";
import { useSettings } from "./settings-context";
import { Page } from "./shell/page";
import { Bar, Check, Segmented } from "./ui/controls";
import { useNotice } from "./ui/toast";

const assistants = [
  { name: "Claude", connected: true },
  { name: "ChatGPT", connected: false },
  { name: "Cursor", connected: false },
];

export function SettingsPage() {
  const { settings, update, t } = useSettings();
  const { user, signOut } = useSession();
  return (
    <Page title={t("settings.title")} back="/mas">
      <div className="settings-grid">
        <Section id="apariencia" title={t("settings.appearance")}>
          <Segmented
            name="language"
            legend={t("settings.language")}
            options={languages}
            label={(language) => languageNames[language]}
            value={settings.language}
            onChange={(language) => update({ language })}
          />
          <Segmented
            name="theme"
            legend={t("settings.theme")}
            options={themes}
            label={(theme) => t(`settings.theme.${theme}`)}
            value={settings.theme}
            onChange={(theme) => update({ theme })}
          />
          <Segmented
            name="textSize"
            legend={t("settings.textSize")}
            options={textSizes}
            label={(textSize) => t(`settings.textSize.${textSize}`)}
            value={settings.textSize}
            onChange={(textSize) => update({ textSize })}
          />
        </Section>
        <Study />
        <Ai />
        <Data />
        {signOut && <Account name={user.name} signOut={signOut} />}
      </div>
    </Page>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="card stack" id={id} aria-label={title}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Study() {
  const { settings, update, t } = useSettings();
  const [reminder, setReminder] = useState(false);
  const fields: [MessageKey, number][] = [
    ["settings.weeklyGoal", 5],
    ["settings.pomodoroStudy", 25],
    ["settings.pomodoroBreak", 5],
  ];
  return (
    <Section id="estudio" title={t("settings.study")}>
      {fields.map(([label, value]) => (
        <label className="setting" key={label}>
          {t(label)}
          <input className="input short" type="number" min="1" defaultValue={value} />
        </label>
      ))}
      <label className="setting">
        {t("settings.rewards")}
        <input
          className="switch"
          type="checkbox"
          role="switch"
          aria-checked={settings.rewards}
          checked={settings.rewards}
          onChange={(event) => update({ rewards: event.target.checked })}
        />
      </label>
      <Check checked={reminder} onChange={setReminder}>
        {t("settings.reminder", { time: "19:00" })}
      </Check>
    </Section>
  );
}

function Ai() {
  const { t } = useSettings();
  const notify = useNotice();
  return (
    <Section id="ia" title={t("settings.ai")}>
      <div className="setting">
        {t("settings.aiLimit")}
        <span>{t("settings.aiLimit.value", { amount: "10" })}</span>
      </div>
      <p className="muted">{t("settings.aiUsed", { amount: "3,20" })}</p>
      <Bar value={0.32} label={t("settings.aiUsage")} />
      <h3>{t("settings.mcp")}</h3>
      <ul className="stack">
        {assistants.map((assistant) => (
          <li className="setting" key={assistant.name}>
            {assistant.name}
            {assistant.connected ? (
              <span className="state mastered">{t("settings.mcp.connected")}</span>
            ) : (
              <button type="button" className="btn" onClick={() => notify("settings.mcp.demo")}>
                {t("settings.mcp.connect")}
              </button>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}

const dataActions: [MessageKey, MessageKey][] = [
  ["settings.backup", "settings.backup.done"],
  ["settings.restore", "settings.restore.demo"],
  ["settings.exportAll", "settings.exportAll.demo"],
  ["settings.importAnki", "settings.importAnki.demo"],
  ["settings.importRoute", "settings.importRoute.demo"],
];

function Data() {
  const { t } = useSettings();
  const notify = useNotice();
  return (
    <Section id="datos" title={t("settings.data")}>
      <p className="muted">{t("settings.lastCopy", { time: "9:12" })}</p>
      <div className="actions">
        {dataActions.map(([label, notice]) => (
          <button type="button" className="btn" key={label} onClick={() => notify(notice)}>
            {t(label)}
          </button>
        ))}
      </div>
    </Section>
  );
}

function Account({ name, signOut }: { name: string; signOut: () => Promise<boolean> }) {
  const { t } = useSettings();
  const [failed, setFailed] = useState(false);
  return (
    <Section id="cuenta" title={t("settings.account")}>
      <p>
        {t("settings.signedInAs")} <strong>{name}</strong>
      </p>
      <p>
        <button type="button" className="btn" onClick={async () => setFailed(!(await signOut()))}>
          {t("header.signOut")}
        </button>
      </p>
      {failed && (
        <p className="error" role="alert">
          {t("header.signOut.error")}
        </p>
      )}
    </Section>
  );
}
