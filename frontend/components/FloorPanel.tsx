import { useQuery } from "@apollo/client/react";
import { type ApartmentStatus, GET_APARTMENTS } from "@/libs/queries";

const STATUS_LABELS: Record<ApartmentStatus, string> = {
  AVAILABLE: "Available",
  RESERVED: "Reserved",
  SOLD: "Sold",
};

const price = new Intl.NumberFormat("en", { style: "currency", currency: "KRW" });

const bedrooms = (count: number) => (count === 0 ? "Studio" : count === 1 ? "1 bedroom" : `${count} bedrooms`);

export default function FloorPanel({ floor, onClose }: { floor: number; onClose: () => void }) {
  const { data, error } = useQuery(GET_APARTMENTS);
  const apartments = data?.getApartments.list.filter((apartment) => apartment.apartmentFloor === floor);

  return (
    <aside className="panel" aria-label={`Apartments on floor ${floor}`}>
      <h2>Floor {floor}</h2>
      <button type="button" className="close" aria-label="Close" onClick={onClose}>
        ×
      </button>
      {!apartments && <p>{error ? "Apartments could not be loaded." : "Loading..."}</p>}
      <ul>
        {apartments?.map(({ _id, apartmentNumber, apartmentPrice, apartmentStatus, layoutData }) => (
          <li key={_id}>
            <strong>{apartmentNumber}</strong>
            <span className={`status ${apartmentStatus.toLowerCase()}`}>{STATUS_LABELS[apartmentStatus]}</span>
            <span>
              {layoutData.layoutSquare} m², {bedrooms(layoutData.layoutBedrooms)}
            </span>
            <span className="price">{price.format(apartmentPrice)}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
