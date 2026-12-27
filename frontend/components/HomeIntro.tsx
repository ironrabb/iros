import { useQuery } from "@apollo/client/react";
import { formatShortPrice } from "@/libs/apartments";
import { FLOORS } from "@/libs/building";
import { type Apartment, type ApartmentStatus, GET_APARTMENTS } from "@/libs/queries";
import type { Text } from "@/libs/language";
import { useLanguage } from "@/libs/useLanguage";
import Icon, { type IconName } from "./Icon";
import Sparkline from "./Sparkline";

/** Shown first by the buttons of the title */
const FIRST_FLOOR = 10;
const FIRST_APARTMENT = 1003;

const floors = Array.from({ length: FLOORS }, (_, index) => index + 1);

interface HomeIntroProps {
  onSelectFloor: (floor: number) => void;
  onWalk: (apartment: Apartment) => void;
}

/** Around the whole building: a narrow screen only shows the title and the buttons */
export default function HomeIntro({ onSelectFloor, onWalk }: HomeIntroProps) {
  const { language, t } = useLanguage();
  const { data } = useQuery(GET_APARTMENTS);

  const all = data?.getApartments.list ?? [];
  const first = all.find(({ apartmentNumber }) => apartmentNumber === FIRST_APARTMENT);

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

  const stats: { label: Text; value: React.ReactNode; icon: IconName; color: string; values: number[] }[] = [
    { label: "Available", value: available.length, icon: "home", color: "#4fc98a", values: perFloor(available) },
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
        <button type="button" className="primary" onClick={() => onSelectFloor(FIRST_FLOOR)}>
          {t("Explore apartments")} →
        </button>
        <button type="button" className="glass" disabled={!first} onClick={() => first && onWalk(first)}>
          <Icon name="play" /> {t("Walk inside")}
        </button>
      </div>

      {data && (
        <>
          <div className="card total">
            {t("Total apartments")}
            <strong>{all.length}</strong>
            <Icon name="building" />
          </div>

          <ul className="stats">
            {stats.map(({ label, value, icon, color, values }) => (
              <li key={label} className="card" style={{ color }}>
                <span className="round">
                  <Icon name={icon} />
                </span>
                <span>
                  {t(label)}
                  <strong>{value}</strong>
                </span>
                <Sparkline values={values} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
