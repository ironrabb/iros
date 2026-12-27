import { useQuery } from "@apollo/client/react";
import { formatBedrooms, formatPrice } from "@/libs/apartments";
import { useMember } from "@/libs/auth";
import { GET_APARTMENTS } from "@/libs/queries";
import { useLanguage } from "@/libs/useLanguage";
import ApartmentList from "./ApartmentList";
import ContactForm from "./ContactForm";
import FavoriteButton from "./FavoriteButton";
import Status from "./Status";

interface FloorPanelProps {
  floor: number;
  apartmentId: string | null;
  /** Only the title is left, so a phone shows more of the rooms */
  isFolded: boolean;
  onFold: () => void;
  onSelect: (apartmentId: string | null) => void;
  onSignIn: () => void;
  onWalk: () => void;
  onClose: () => void;
}

/** Apartments of the floor or, when one is chosen, its details */
export default function FloorPanel({
  floor,
  apartmentId,
  isFolded,
  onFold,
  onSelect,
  onSignIn,
  onWalk,
  onClose,
}: FloorPanelProps) {
  const { t } = useLanguage();
  const member = useMember();
  const { data, error } = useQuery(GET_APARTMENTS);
  const apartments = data?.getApartments.list.filter((apartment) => apartment.apartmentFloor === floor);
  const chosen = apartments?.find((apartment) => apartment._id === apartmentId);

  return (
    <aside
      className={isFolded ? "panel folded" : "panel"}
      aria-label={
        chosen
          ? t("Apartment {number}", { number: chosen.apartmentNumber })
          : t("Apartments on floor {floor}", { floor })
      }
    >
      <button
        type="button"
        className="fold"
        aria-label={t(isFolded ? "Show details" : "Hide details")}
        aria-expanded={!isFolded}
        onClick={onFold}
      >
        {isFolded ? "▴" : "▾"}
      </button>
      <button type="button" className="close" aria-label={t("Close")} onClick={onClose}>
        ×
      </button>
      {!apartments && <p>{t(error ? "Apartments could not be loaded." : "Loading...")}</p>}

      {chosen ? (
        <>
          <button type="button" className="link" onClick={() => onSelect(null)}>
            ← {t("Floor {floor}", { floor })}
          </button>
          <h2>{t("Apartment {number}", { number: chosen.apartmentNumber })}</h2>
          <dl>
            <dt>{t("Status")}</dt>
            <dd>
              <Status status={chosen.apartmentStatus} />
            </dd>
            <dt>{t("Area")}</dt>
            <dd>{chosen.layoutData.layoutSquare} m²</dd>
            <dt>{t("Rooms")}</dt>
            <dd>{formatBedrooms(chosen.layoutData.layoutBedrooms, t)}</dd>
            <dt>{t("Price")}</dt>
            <dd className="price">{formatPrice(chosen.apartmentPrice)}</dd>
          </dl>
          <button type="button" className="primary" onClick={onWalk}>
            {t("Walk inside")}
          </button>
          <FavoriteButton apartmentId={chosen._id} onSignIn={onSignIn} />
          {chosen.apartmentStatus !== "SOLD" && (
            // Another member starts with a new form
            <ContactForm
              key={`${chosen._id} ${member?.accessToken}`}
              apartmentId={chosen._id}
              apartmentNumber={chosen.apartmentNumber}
            />
          )}
        </>
      ) : (
        <>
          <h2>{t("Floor {floor}", { floor })}</h2>
          {apartments && <ApartmentList apartments={apartments} onSelect={({ _id }) => onSelect(_id)} />}
        </>
      )}
    </aside>
  );
}
