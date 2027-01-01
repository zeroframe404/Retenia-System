import { useState } from "react";
import { characters, protector } from "../demo/data";
import { useDemo } from "../demo/demo-context";
import { useSettings } from "../settings-context";
import { Page } from "../shell/page";
import { Segmented } from "../ui/controls";
import { useNotice } from "../ui/toast";

const tabs = ["characters", "streak", "titles"] as const;
const titles = ["baron", "count", "duke", "archduke"] as const;

/** En el celular se ve una sección por vez; en la computadora, todas. */
export function ShopPage() {
  const { t } = useSettings();
  const [tab, setTab] = useState<(typeof tabs)[number]>("characters");
  const section = (name: (typeof tabs)[number]) =>
    name === tab ? "stack shop-section" : "stack shop-section hidden-phone";

  return (
    <Page title={t("shop.title")} counters="neurobits">
      <div className="phone-only">
        <Segmented
          name="shop"
          legend={t("shop.tabs")}
          hideLegend
          options={tabs}
          label={(name) => t(`shop.tab.${name}`)}
          value={tab}
          onChange={setTab}
        />
      </div>
      <div className={section("characters")}>
        <Characters />
      </div>
      <div className={section("streak")}>
        <Protector />
      </div>
      <div className={section("titles")}>
        <Titles />
      </div>
      <details className="history">
        <summary className="desktop-only">{t("shop.history")}</summary>
        <summary className="phone-only">{t("shop.history.short")}</summary>
        <History />
      </details>
    </Page>
  );
}

function Characters() {
  const { t } = useSettings();
  const notify = useNotice();
  const { neurobits } = useDemo();
  return (
    <>
      <h2>{t("shop.characters")}</h2>
      <ul className="characters">
        {characters.map(({ id, price }) => {
          const missing = price - neurobits;
          return (
            <li className="card stack" key={id}>
              <span className="preview" aria-hidden="true" />
              <h3>{t(`shop.character.${id}`)}</h3>
              <p className="muted">{t(`shop.character.${id}.trait`)}</p>
              {price === 0 ? (
                <button
                  type="button"
                  className="btn solid"
                  onClick={() => notify("shop.inUse.done")}
                >
                  {t("shop.inUse")}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn"
                  onClick={() =>
                    missing > 0
                      ? notify("shop.missing", { count: missing })
                      : notify("shop.demo.character")
                  }
                >
                  {t("shop.price", { count: price })}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Protector() {
  const { t } = useSettings();
  const notify = useNotice();
  const { protectors, buyProtector } = useDemo();

  const buy = () => {
    if (protectors >= protector.max) return notify("shop.protector.full");
    const missing = buyProtector();
    if (missing > 0) return notify("shop.protector.missing", { count: missing });
    notify("shop.protector.done");
  };

  return (
    <section className="card shop-row">
      <div>
        <h2>{t("shop.protector")}</h2>
        <p className="muted">
          {t("shop.protector.body", { count: protectors, max: protector.max })}
        </p>
      </div>
      <button type="button" className="btn" onClick={buy}>
        {t("shop.protector.buy", { price: protector.price })}
      </button>
    </section>
  );
}

function Titles() {
  const { t } = useSettings();
  const notify = useNotice();
  const next = t("shop.title.count");
  return (
    <section className="card stack">
      <h2>{t("shop.titles")}</h2>
      <ol className="titles">
        {titles.map((title, index) => (
          <li key={title} className={index === 0 ? "owned" : undefined}>
            {t(`shop.title.${title}`)}
            {index === 0 && <span aria-hidden="true"> ✓</span>}
            {index === 0 && <span className="visually-hidden">. {t("shop.title.owned")}</span>}
          </li>
        ))}
      </ol>
      <p>
        <button
          type="button"
          className="btn"
          onClick={() => notify("shop.title.demo", { name: next })}
        >
          {t("shop.title.buy", { name: next })}
        </button>
      </p>
    </section>
  );
}

function History() {
  const { t } = useSettings();
  const entries = [
    {
      amount: 14,
      text: t("shop.history.reviews", { reviews: 12, errors: 1 }),
      when: t("date.today"),
    },
    {
      amount: 20,
      text: t("shop.history.mastered", { name: "Límites" }),
      when: t("date.yesterday"),
    },
    { amount: -100, text: t("shop.history.protector"), when: t("day.mon") },
  ];
  return (
    <table className="table">
      <tbody>
        {entries.map((entry) => (
          <tr key={entry.text}>
            <td>{entry.amount > 0 ? `+${entry.amount}` : entry.amount}</td>
            <td>{entry.text}</td>
            <td>{entry.when}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
