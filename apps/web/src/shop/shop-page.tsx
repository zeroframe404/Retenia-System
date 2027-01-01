import { useState } from "react";
import { type TitleId, useData } from "../data";
import { useSettings } from "../settings-context";
import { Page } from "../shell/page";
import { Segmented } from "../ui/controls";
import { useNotice } from "../ui/toast";

const tabs = ["characters", "streak", "titles"] as const;
const titles: readonly TitleId[] = ["baron", "count", "duke", "archduke"];
const characters = [
  { id: "base", price: 0 },
  { id: "strict", price: 500 },
  { id: "funny", price: 500 },
] as const;
const protector = { price: 100, max: 2 };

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
  const { neurobits } = useData();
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
                    missing > 0 ? notify("shop.missing", { count: missing }) : notify("notice.soon")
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
  const { neurobits, protectors } = useData();

  const buy = () => {
    if (protectors >= protector.max) return notify("shop.protector.full");
    const missing = protector.price - neurobits;
    if (missing > 0) return notify("shop.protector.missing", { count: missing });
    notify("notice.soon");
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
  const { ownedTitles } = useData();
  const next = titles.find((title) => !ownedTitles.includes(title));
  return (
    <section className="card stack">
      <h2>{t("shop.titles")}</h2>
      <ol className="titles">
        {titles.map((title) => {
          const owned = ownedTitles.includes(title);
          return (
            <li key={title} className={owned ? "owned" : undefined}>
              {t(`shop.title.${title}`)}
              {owned && <span aria-hidden="true"> ✓</span>}
              {owned && <span className="visually-hidden">. {t("shop.title.owned")}</span>}
            </li>
          );
        })}
      </ol>
      {next && (
        <p>
          <button type="button" className="btn" onClick={() => notify("notice.soon")}>
            {t("shop.title.buy", { name: t(`shop.title.${next}`) })}
          </button>
        </p>
      )}
    </section>
  );
}

function History() {
  const { t } = useSettings();
  const { neurobitsHistory } = useData();
  if (neurobitsHistory.length === 0) return <p className="muted">{t("shop.history.empty")}</p>;
  return (
    <table className="table">
      <tbody>
        {neurobitsHistory.map((entry) => (
          <tr key={entry.id}>
            <td>{entry.amount > 0 ? `+${entry.amount}` : entry.amount}</td>
            <td>{entry.text}</td>
            <td>{entry.when}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
