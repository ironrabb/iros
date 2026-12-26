import { useQuery } from "@apollo/client/react";
import { formatBedrooms, formatPrice } from "@/libs/apartments";
import { GET_APARTMENTS } from "@/libs/queries";
import ApartmentList from "./ApartmentList";
import ContactForm from "./ContactForm";
import FavoriteButton from "./FavoriteButton";
import Status from "./Status";

interface FloorPanelProps {
  floor: number;
  apartmentId: string | null;
  onSelect: (apartmentId: string | null) => void;
  onSignIn: () => void;
  onWalk: () => void;
  onClose: () => void;
}

/** Apartments of the floor or, when one is chosen, its details */
export default function FloorPanel({ floor, apartmentId, onSelect, onSignIn, onWalk, onClose }: FloorPanelProps) {
  const { data, error } = useQuery(GET_APARTMENTS);
  const apartments = data?.getApartments.list.filter((apartment) => apartment.apartmentFloor === floor);
  const chosen = apartments?.find((apartment) => apartment._id === apartmentId);

  return (
    <aside
      className="panel"
      aria-label={chosen ? `Apartment ${chosen.apartmentNumber}` : `Apartments on floor ${floor}`}
    >
      <button type="button" className="close" aria-label="Close" onClick={onClose}>
        ×
      </button>
      {!apartments && <p>{error ? "Apartments could not be loaded." : "Loading..."}</p>}

      {chosen ? (
        <>
          <button type="button" className="link" onClick={() => onSelect(null)}>
            ← Floor {floor}
          </button>
          <h2>Apartment {chosen.apartmentNumber}</h2>
          <dl>
            <dt>Status</dt>
            <dd>
              <Status status={chosen.apartmentStatus} />
            </dd>
            <dt>Area</dt>
            <dd>{chosen.layoutData.layoutSquare} m²</dd>
            <dt>Rooms</dt>
            <dd>{formatBedrooms(chosen.layoutData.layoutBedrooms)}</dd>
            <dt>Price</dt>
            <dd className="price">{formatPrice(chosen.apartmentPrice)}</dd>
          </dl>
          <button type="button" className="primary" onClick={onWalk}>
            Walk inside
          </button>
          <FavoriteButton apartmentId={chosen._id} onSignIn={onSignIn} />
          {chosen.apartmentStatus !== "SOLD" && <ContactForm key={chosen._id} apartmentId={chosen._id} />}
        </>
      ) : (
        <>
          <h2>Floor {floor}</h2>
          {apartments && <ApartmentList apartments={apartments} onSelect={({ _id }) => onSelect(_id)} />}
        </>
      )}
    </aside>
  );
}
