"use client";

import { useState } from "react";
import { FLOORS } from "@/libs/building";
import ApartmentSummary from "./ApartmentSummary";
import FloorPanel from "./FloorPanel";
import SceneLoader from "./scene/SceneLoader";

const floors = Array.from({ length: FLOORS }, (_, index) => FLOORS - index);

export default function BuildingView() {
  const [floor, setFloor] = useState<number | null>(null);
  const [apartmentId, setApartmentId] = useState<string | null>(null);

  const selectFloor = (next: number | null) => {
    setFloor(next);
    setApartmentId(null);
  };

  return (
    <main>
      <div className="scene">
        <SceneLoader
          selected={floor}
          onSelect={selectFloor}
          apartmentId={apartmentId}
          onSelectApartment={setApartmentId}
        />
      </div>
      <header>
        <h1>IROS</h1>
        <ApartmentSummary />
        {/* The same choice as in the 3D scene, for the keyboard and screen readers */}
        <select
          aria-label="Choose a floor"
          value={floor ?? ""}
          onChange={(event) => selectFloor(Number(event.target.value) || null)}
        >
          <option value="">Choose a floor</option>
          {floors.map((number) => (
            <option key={number} value={number}>
              Floor {number}
            </option>
          ))}
        </select>
      </header>
      {floor && (
        <FloorPanel
          floor={floor}
          apartmentId={apartmentId}
          onSelect={setApartmentId}
          onClose={() => selectFloor(null)}
        />
      )}
    </main>
  );
}
