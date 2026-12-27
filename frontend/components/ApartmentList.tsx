import { formatBedrooms, formatPrice } from "@/libs/apartments";
import type { Apartment } from "@/libs/queries";
import { useLanguage } from "@/libs/useLanguage";
import Status from "./Status";

interface ApartmentListProps {
  apartments: Apartment[];
  onSelect: (apartment: Apartment) => void;
}

export default function ApartmentList({ apartments, onSelect }: ApartmentListProps) {
  const { t } = useLanguage();
  return (
    <ul>
      {apartments.map((apartment) => (
        <li key={apartment._id}>
          <button type="button" onClick={() => onSelect(apartment)}>
            <span className="number">{apartment.apartmentNumber}</span>
            <Status status={apartment.apartmentStatus} />
            <span>
              {apartment.layoutData.layoutSquare} m², {formatBedrooms(apartment.layoutData.layoutBedrooms, t)}
            </span>
            <span>{formatPrice(apartment.apartmentPrice)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
