import ApartmentSummary from "@/components/ApartmentSummary";
import SceneLoader from "@/components/scene/SceneLoader";

export default function Home() {
  return (
    <main>
      <div className="scene">
        <SceneLoader />
      </div>
      <header>
        <h1>IROS</h1>
        <ApartmentSummary />
      </header>
    </main>
  );
}
