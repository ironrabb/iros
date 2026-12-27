import { useQuery } from "@apollo/client/react";
import { FLOORS } from "@/libs/building";
import { GET_APARTMENTS } from "@/libs/queries";

const floors = Array.from({ length: FLOORS }, (_, index) => FLOORS - index);

/** Beside the whole building on a wide screen: what the site is for and all floors at a glance */
export default function HomeIntro({ onSelect }: { onSelect: (floor: number) => void }) {
  const { data } = useQuery(GET_APARTMENTS);
  const available = data?.getApartments.list.filter((apartment) => apartment.apartmentStatus === "AVAILABLE");

  return (
    <section className="intro" aria-label="Choose a floor">
      <h2>Find your home above the city</h2>
      <p>Choose a floor, walk inside an apartment and leave your contacts.</p>
      <ul>
        {floors.map((floor) => {
          const count = available?.filter((apartment) => apartment.apartmentFloor === floor).length;
          return (
            <li key={floor}>
              <button
                type="button"
                className={count === 0 ? "full" : undefined}
                aria-label={`Floor ${floor}${count === undefined ? "" : `, ${count} available`}`}
                onClick={() => onSelect(floor)}
              >
                <span className="number">{floor}</span>
                <span className="count">{count === undefined ? "" : count ? `${count} available` : "None"}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
