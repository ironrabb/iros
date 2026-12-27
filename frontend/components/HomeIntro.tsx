import { useQuery } from "@apollo/client/react";
import { formatShortPrice } from "@/libs/apartments";
import { FLOORS } from "@/libs/building";
import { type Apartment, type ApartmentStatus, GET_APARTMENTS } from "@/libs/queries";
import type { Text } from "@/libs/language";
import { useLanguage } from "@/libs/useLanguage";
import { HowButton } from "./HowItWorks";
import Icon, { type IconName } from "./Icon";
import Sparkline from "./Sparkline";

const floors = Array.from({ length: FLOORS }, (_, index) => index + 1);

/** Around the whole building: a narrow screen only shows the title and the button */
export default function HomeIntro() {
  const { language, t } = useLanguage();
  const { data } = useQuery(GET_APARTMENTS);

  const all = data?.getApartments.list ?? [];
  const withStatus = (status: ApartmentStatus) => all.filter(({ apartmentStatus }) => apartmentStatus === status);
  const perFloor = (list: Apartment[]) =>
    floors.map((number) => list.filter(({ apartmentFloor }) => apartmentFloor === number).length);
  const available = withStatus("AVAILABLE");
  const reserved = withStatus("RESERVED");
  const sold = withStatus("SOLD");
  const lowestPrices = floors.map((number) =>
    Math.min(...all.filter(({ apartmentFloor }) => apartmentFloor === number).map((one) => one.apartmentPrice)),
  );
  const lowestPrice = available.length ? Math.min(...available.map(({ apartmentPrice }) => apartmentPrice)) : null;

  /** The chart is left out where the card also shows the total */
  const stats: {
    label: Text;
    value: React.ReactNode;
    icon: IconName;
    color: string;
    total?: number;
    values?: number[];
  }[] = [
    { label: "Available", value: available.length, icon: "home", color: "#4fc98a", total: all.length },
    { label: "Reserved", value: reserved.length, icon: "calendar", color: "#b07cf0", values: perFloor(reserved) },
    { label: "Sold", value: sold.length, icon: "key", color: "#6d93f5", values: perFloor(sold) },
    {
      label: "Price from",
      value: lowestPrice ? formatShortPrice(lowestPrice, language) : "–",
      icon: "price",
      color: "#e0709f",
      values: lowestPrices,
    },
  ];

  return (
    <div className="home">
      <div className="blossoms" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((petal) => (
          <i key={petal} />
        ))}
      </div>

      <div className="hero">
        <p className="residence">✦ IROS Residence</p>
        <h2>
          {t("Find your")} <em>{t("home")}</em>
          <br />
          {t("above the city")}
        </h2>
        <p>
          {t("Modern apartments. Premium lifestyle.")}
          <br />
          {t("A better tomorrow.")}
        </p>
        <HowButton />
      </div>

      {data && (
        <>
          <ul className="stats">
            {stats.map(({ label, value, icon, color, total, values }) => (
              <li key={label} className="card" style={{ color }}>
                <span className="round">
                  <Icon name={icon} />
                </span>
                {total !== undefined && (
                  <span>
                    {t("Total")}
                    <strong>{total}</strong>
                  </span>
                )}
                <span className={total === undefined ? undefined : "half"}>
                  {t(label)}
                  <strong>{value}</strong>
                </span>
                {values && <Sparkline values={values} />}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
