"use client";

import { useCallback, useRef, useState } from "react";
import { useMember } from "@/libs/auth";
import { FLOORS } from "@/libs/building";
import SiteMenu from "./SiteMenu";
import ApartmentSummary from "./ApartmentSummary";
import AuthDialog from "./AuthDialog";
import FavoritesPanel from "./FavoritesPanel";
import FloorPanel from "./FloorPanel";
import SceneLoader from "./scene/SceneLoader";
import type { Move } from "./scene/Walker";
import WalkOverlay from "./WalkOverlay";

const floors = Array.from({ length: FLOORS }, (_, index) => FLOORS - index);

interface BuildingViewProps {
  initialFloor: number | null;
  initialApartmentId: string | null;
}

export default function BuildingView({ initialFloor, initialApartmentId }: BuildingViewProps) {
  const [floor, setFloor] = useState(initialFloor);
  const [apartmentId, setApartmentId] = useState(initialApartmentId);

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [isWalking, setIsWalking] = useState(false);
  const [isFolded, setIsFolded] = useState(false);
  const joystickRef = useRef<Move>({ side: 0, forward: 0 });
  const stopWalking = useCallback(() => setIsWalking(false), []);
  const member = useMember();

  const show = (nextFloor: number | null, nextApartmentId: string | null) => {
    if (nextFloor !== floor) setIsFolded(false);
    setFloor(nextFloor);
    setApartmentId(nextApartmentId);
    setIsFavoritesOpen(false);
  };
  const selectFloor = (next: number | null) => show(next, null);
  const selectApartment = (next: string | null) => show(floor, next);

  return (
    <main>
      <div className="scene">
        <SceneLoader
          selected={floor}
          onSelect={selectFloor}
          apartmentId={apartmentId}
          onSelectApartment={selectApartment}
          isWalking={isWalking}
          isPanelFolded={isFolded}
          joystickRef={joystickRef}
        />
      </div>
      {isWalking ? (
        <WalkOverlay joystickRef={joystickRef} onExit={stopWalking} />
      ) : (
        <>
          <header>
            <h1>IROS</h1>
            <ApartmentSummary />
            {/* The same choice as in the 3D scene, for the keyboard and screen readers */}
            <select
              aria-label="Choose a floor"
              // Chrome on iPhone adds its own attribute before React starts, which is harmless
              suppressHydrationWarning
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
            <SiteMenu onSignIn={() => setIsAuthOpen(true)} onFavorites={() => setIsFavoritesOpen(true)} />
          </header>
          {isFavoritesOpen && member ? (
            <FavoritesPanel
              onSelect={(apartment) => show(apartment.apartmentFloor, apartment._id)}
              onClose={() => setIsFavoritesOpen(false)}
            />
          ) : (
            floor && (
              <FloorPanel
                floor={floor}
                apartmentId={apartmentId}
                isFolded={isFolded}
                onFold={() => setIsFolded(!isFolded)}
                onSelect={selectApartment}
                onSignIn={() => setIsAuthOpen(true)}
                onWalk={() => setIsWalking(true)}
                onClose={() => selectFloor(null)}
              />
            )
          )}
        </>
      )}
      {isAuthOpen && <AuthDialog onClose={() => setIsAuthOpen(false)} />}
    </main>
  );
}
