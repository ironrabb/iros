import BuildingView from "@/components/BuildingView";
import { FLOORS } from "@/libs/building";

/** The address can name an apartment to open, for example /?floor=10&apartment=<id> */
export default async function Home({ searchParams }: PageProps<"/">) {
  const { floor, apartment } = await searchParams;
  const number = Number(floor);
  const isFloor = Number.isInteger(number) && number >= 1 && number <= FLOORS;

  return (
    <BuildingView
      initialFloor={isFloor ? number : null}
      initialApartmentId={isFloor && typeof apartment === "string" ? apartment : null}
    />
  );
}
