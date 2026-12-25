import { useQuery } from "@apollo/client/react";
import { formatBedrooms, formatPrice, STATUS_COLORS, STATUS_LABELS } from "@/libs/apartments";
import { type ApartmentStatus, GET_APARTMENTS } from "@/libs/queries";
import ContactForm from "./ContactForm";

interface FloorPanelProps {
  floor: number;
  apartmentId: string | null;
  onSelect: (apartmentId: string | null) => void;
  onClose: () => void;
}

const Status = ({ status }: { status: ApartmentStatus }) => (
  <span className="status" style={{ color: STATUS_COLORS[status] }}>
    {STATUS_LABELS[status]}
  </span>
);

/** Apartments of the floor or, when one is chosen, its details */
export default function FloorPanel({ floor, apartmentId, onSelect, onClose }: FloorPanelProps) {
  const { data, error } = useQuery(GET_APARTMENTS);
  const apartments = data?.getApartments.list.filter((apartment) => apartment.apartmentFloor === floor);
  const chosen = apartments?.find((apartment) => apartment._id === apartmentId);

  return (
    <aside className="panel" aria-label={chosen ? `Apartment ${chosen.apartmentNumber}` : `Apartments on floor ${floor}`}>
      <button type="button" className="close" aria-label="Close" onClick={onClose}>
        ×
      </button>
      {!apartments && <p>{error ? "Apartments could not be loaded." : "Loading..."}</p>}

      {chosen ? (
        <>
          <button type="button" className="back" onClick={() => onSelect(null)}>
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
          {chosen.apartmentStatus !== "SOLD" && <ContactForm key={chosen._id} apartmentId={chosen._id} />}
        </>
      ) : (
        <>
          <h2>Floor {floor}</h2>
          <ul>
            {apartments?.map(({ _id, apartmentNumber, apartmentPrice, apartmentStatus, layoutData }) => (
              <li key={_id}>
                <button type="button" onClick={() => onSelect(_id)}>
                  <span className="number">{apartmentNumber}</span>
                  <Status status={apartmentStatus} />
                  <span>
                    {layoutData.layoutSquare} m², {formatBedrooms(layoutData.layoutBedrooms)}
                  </span>
                  <span>{formatPrice(apartmentPrice)}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </aside>
  );
}
