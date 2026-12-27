import { type PointerEvent, type RefObject, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/libs/useLanguage";
import type { Move } from "./scene/Walker";

interface WalkOverlayProps {
  joystickRef: RefObject<Move>;
  onExit: () => void;
}

/** Exit button, hint and joystick over the walk through an apartment */
export default function WalkOverlay({ joystickRef, onExit }: WalkOverlayProps) {
  const { t } = useLanguage();
  const knobRef = useRef<HTMLSpanElement>(null);
  const [isMouseLocked, setIsMouseLocked] = useState(false);

  useEffect(() => {
    // The first Escape only gives the cursor back
    const exitOnEscape = (event: KeyboardEvent) => event.key === "Escape" && !document.pointerLockElement && onExit();
    window.addEventListener("keydown", exitOnEscape);
    return () => window.removeEventListener("keydown", exitOnEscape);
  }, [onExit]);

  useEffect(() => {
    const update = () => setIsMouseLocked(document.pointerLockElement !== null);
    update();
    document.addEventListener("pointerlockchange", update);
    return () => document.removeEventListener("pointerlockchange", update);
  }, []);

  const move = (side: number, forward: number) => {
    joystickRef.current = { side, forward };
    if (knobRef.current) knobRef.current.style.transform = `translate(${side * 100}%, ${-forward * 100}%)`;
  };
  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const side = ((event.clientX - left) / width) * 2 - 1;
    const forward = 1 - ((event.clientY - top) / height) * 2;
    const length = Math.max(Math.hypot(side, forward), 1);
    move(side / length, forward / length);
  };

  // The joystick is released when the walk ends
  useEffect(
    () => () => {
      joystickRef.current = { side: 0, forward: 0 };
    },
    [joystickRef],
  );

  return (
    <div className="walk">
      <button type="button" className="exit" onClick={onExit}>
        ← {t("Leave the apartment")}
      </button>
      <p className="keys">
        {t(
          isMouseLocked
            ? "W A S D to walk, mouse to look around, Esc to show the cursor"
            : "Click the room to look around with the mouse, Esc to leave",
        )}
      </p>
      <p className="touch">{t("Joystick to walk, drag to look around")}</p>
      <div
        className="joystick"
        aria-hidden="true"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag(event);
        }}
        onPointerMove={drag}
        onLostPointerCapture={() => move(0, 0)}
      >
        <span ref={knobRef} />
      </div>
    </div>
  );
}
