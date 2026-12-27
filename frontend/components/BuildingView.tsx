"use client";

import { useCallback, useRef, useState } from "react";
import SiteMenu from "./SiteMenu";
import ApartmentSearch from "./ApartmentSearch";
import ApartmentSummary from "./ApartmentSummary";
import AuthDialog from "./AuthDialog";
import FloorPanel from "./FloorPanel";
import FloorSelect from "./FloorSelect";
import HomeIntro from "./HomeIntro";
import type { Apartment } from "@/libs/queries";
import SceneLoader from "./scene/SceneLoader";
import type { Move } from "./scene/Walker";
import WalkOverlay from "./WalkOverlay";

interface BuildingViewProps {
  initialFloor: number | null;
  initialApartmentId: string | null;
}

export default function BuildingView({ initialFloor, initialApartmentId }: BuildingViewProps) {
  const [floor, setFloor] = useState(initialFloor);
  const [apartmentId, setApartmentId] = useState(initialApartmentId);

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isWalking, setIsWalking] = useState(false);
  const [isFolded, setIsFolded] = useState(false);
  const joystickRef = useRef<Move>({ side: 0, forward: 0 });
  const stopWalking = useCallback(() => setIsWalking(false), []);

  const show = (nextFloor: number | null, nextApartmentId: string | null) => {
    if (nextFloor !== floor) setIsFolded(false);
    setFloor(nextFloor);
    setApartmentId(nextApartmentId);
  };
  const selectFloor = (next: number | null) => show(next, null);
  const selectApartment = (next: string | null) => show(floor, next);
  const open = (apartment: Apartment) => show(apartment.apartmentFloor, apartment._id);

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
          <header className={floor ? "shade" : undefined}>
            <h1>IROS</h1>
            <ApartmentSearch onSelect={open} />
            <ApartmentSummary />
            {/* The same choice as in the 3D scene, for the keyboard and screen readers */}
            <FloorSelect floor={floor} onChange={selectFloor} />
            <SiteMenu onSignIn={() => setIsAuthOpen(true)} onHome={() => selectFloor(null)} />
          </header>
          {!floor && (
            <HomeIntro
              onSelectFloor={selectFloor}
              onWalk={(apartment) => {
                open(apartment);
                setIsWalking(true);
              }}
            />
          )}
          {floor && (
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
          )}
        </>
      )}
      {isAuthOpen && <AuthDialog onClose={() => setIsAuthOpen(false)} />}
    </main>
  );
}
