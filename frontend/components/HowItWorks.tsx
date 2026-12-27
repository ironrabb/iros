import type { Text } from "@/libs/language";
import { useLanguage } from "@/libs/useLanguage";

const STEPS: [title: Text, text: Text][] = [
  ["Choose a floor", "Click it on the building or in the list at the top. On a phone, tap it twice."],
  ["Choose an apartment", "Compare the area, rooms and price."],
  ["Walk inside or contact us", "Look at the rooms, or leave your phone number and we call you."],
];

/** Button with a short guide, the visitor chooses the floor and the apartment */
export function HowButton() {
  const { t } = useLanguage();
  return (
    <button type="button" className="primary" popoverTarget="how">
      {t("How it works")}
    </button>
  );
}

export function HowGuide() {
  const { t } = useLanguage();
  return (
    <div id="how" popover="auto" className="dialog" role="dialog" aria-labelledby="how-title">
      <button type="button" className="close" aria-label={t("Close")} popoverTarget="how" popoverTargetAction="hide">
        ×
      </button>
      <h2 id="how-title">{t("How it works")}</h2>
      <ol className="how">
        {STEPS.map(([title, text]) => (
          <li key={title}>
            <strong>{t(title)}</strong>
            {t(text)}
          </li>
        ))}
      </ol>
    </div>
  );
}
