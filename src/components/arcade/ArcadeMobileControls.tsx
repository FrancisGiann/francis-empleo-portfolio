import { useState, useRef, useCallback } from "react";
import { arcadeAudio } from "./arcadeAudio";
import { Map } from "lucide-react";

interface ArcadeMobileControlsProps {
  onDirectionChange: (dir: { x: number; y: number } | null) => void;
  onSprintChange: (sprint: boolean) => void;
  onInteract: () => void;
  onOpenMenu: () => void;
}

export function ArcadeMobileControls({
  onDirectionChange,
  onSprintChange,
  onInteract,
  onOpenMenu,
}: ArcadeMobileControlsProps) {
  const dpadRef = useRef<HTMLDivElement | null>(null);
  const [activeDir, setActiveDir] = useState<string | null>(null);
  const [bHeld, setBHeld] = useState(false);
  const [aHeld, setAHeld] = useState(false);
  const activeTouchIdRef = useRef<number | null>(null);
  const lastHapticDirRef = useRef<string | null>(null);

  const calculateVector = useCallback(
    (clientX: number, clientY: number) => {
      if (!dpadRef.current) return;
      const rect = dpadRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const rawDx = clientX - centerX;
      const rawDy = clientY - centerY;
      const dist = Math.sqrt(rawDx * rawDx + rawDy * rawDy);

      // Deadzone check
      if (dist < 14) {
        onDirectionChange(null);
        setActiveDir(null);
        lastHapticDirRef.current = null;
        return;
      }

      const normX = rawDx / dist;
      const normY = rawDy / dist;

      // Identify prominent cardinal direction
      let cardinal = "";
      if (Math.abs(normX) > Math.abs(normY)) {
        cardinal = normX > 0 ? "right" : "left";
      } else {
        cardinal = normY > 0 ? "down" : "up";
      }

      if (cardinal !== lastHapticDirRef.current) {
        lastHapticDirRef.current = cardinal;
        arcadeAudio.triggerHaptic(12);
      }

      setActiveDir(cardinal);
      if (cardinal === "up") {
        onDirectionChange({ x: 0, y: -1 });
      } else if (cardinal === "down") {
        onDirectionChange({ x: 0, y: 1 });
      } else if (cardinal === "left") {
        onDirectionChange({ x: -1, y: 0 });
      } else if (cardinal === "right") {
        onDirectionChange({ x: 1, y: 0 });
      }
    },
    [onDirectionChange],
  );

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    const touch = e.changedTouches[0];
    activeTouchIdRef.current = touch.identifier;
    calculateVector(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === activeTouchIdRef.current) {
        calculateVector(touch.clientX, touch.clientY);
        break;
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === activeTouchIdRef.current) {
        activeTouchIdRef.current = null;
        lastHapticDirRef.current = null;
        onDirectionChange(null);
        setActiveDir(null);
        break;
      }
    }
  };

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex items-end justify-between p-3 select-none touch-none"
      style={{
        paddingBottom: "max(20px, env(safe-area-inset-bottom, 20px))",
      }}
      aria-label="Arcade Virtual Controls"
    >
      {/* LEFT: Nintendo GBA Molded Cross D-Pad */}
      <div
        ref={dpadRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className="pointer-events-auto relative flex h-36 w-36 items-center justify-center rounded-full border-4 border-[#1f1938] bg-[#120f26]/90 p-2 shadow-[0_6px_25px_rgba(0,0,0,0.8),inset_0_2px_4px_rgba(255,255,255,0.1)] backdrop-blur-md active:scale-98 transition-transform"
      >
        {/* Recessed Cross Channel */}
        <div className="absolute h-11 w-32 rounded-lg bg-[#251f44] border-2 border-[#3c326b] shadow-inner" />
        <div className="absolute h-32 w-11 rounded-lg bg-[#251f44] border-2 border-[#3c326b] shadow-inner" />

        {/* Up arrow */}
        <div
          className={`absolute top-2.5 font-pixel text-xs transition-all ${
            activeDir === "up" ? "text-yellow-300 scale-125 filter drop-shadow" : "text-slate-400"
          }`}
        >
          ▲
        </div>
        {/* Down arrow */}
        <div
          className={`absolute bottom-2.5 font-pixel text-xs transition-all ${
            activeDir === "down" ? "text-yellow-300 scale-125 filter drop-shadow" : "text-slate-400"
          }`}
        >
          ▼
        </div>
        {/* Left arrow */}
        <div
          className={`absolute left-2.5 font-pixel text-xs transition-all ${
            activeDir === "left" ? "text-yellow-300 scale-125 filter drop-shadow" : "text-slate-400"
          }`}
        >
          ◀
        </div>
        {/* Right arrow */}
        <div
          className={`absolute right-2.5 font-pixel text-xs transition-all ${
            activeDir === "right"
              ? "text-yellow-300 scale-125 filter drop-shadow"
              : "text-slate-400"
          }`}
        >
          ▶
        </div>

        {/* Central Indented Thumb Pivot Disc */}
        <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#4f438a] bg-[#1a1532] shadow-[inset_0_3px_6px_rgba(0,0,0,0.6)]">
          <div className="h-3 w-3 rounded-full bg-yellow-500/80 shadow-[0_0_8px_rgba(234,179,8,0.5)]" />
        </div>
      </div>

      {/* RIGHT: GBA Angled Action Button Cluster (B = Sprint, A = Inspect) */}
      <div className="pointer-events-auto flex flex-col items-end gap-2.5">
        {/* Town Map / Menu Pill Button */}
        <button
          type="button"
          onClick={() => {
            arcadeAudio.playSelect();
            arcadeAudio.triggerHaptic(15);
            onOpenMenu();
          }}
          className="flex h-8 items-center gap-1.5 rounded-full border-2 border-yellow-500/70 bg-[#1e173d]/95 px-3.5 font-pixel text-[9px] uppercase tracking-wider text-yellow-300 shadow-md backdrop-blur-md active:scale-95 transition-transform"
        >
          <Map className="h-3 w-3" />
          <span>TOWN MAP</span>
        </button>

        {/* Angled (B) and (A) Hardware Buttons */}
        <div className="flex items-center gap-3 pt-1">
          {/* [B] Button (Sprint / Cancel) - Lower Left */}
          <button
            type="button"
            onTouchStart={(e) => {
              e.preventDefault();
              arcadeAudio.triggerHaptic(18);
              setBHeld(true);
              onSprintChange(true);
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              setBHeld(false);
              onSprintChange(false);
            }}
            onMouseDown={() => {
              arcadeAudio.triggerHaptic(18);
              setBHeld(true);
              onSprintChange(true);
            }}
            onMouseUp={() => {
              setBHeld(false);
              onSprintChange(false);
            }}
            className={`flex h-14 w-14 items-center justify-center rounded-full border-3 font-pixel text-sm font-bold shadow-[0_6px_20px_rgba(0,0,0,0.6)] transition-all ${
              bHeld
                ? "border-sky-300 bg-sky-500 text-white scale-95 translate-y-1 shadow-[0_0_20px_rgba(56,189,248,0.8)]"
                : "border-sky-500/80 bg-gradient-to-b from-[#1e3a5f] to-[#0f172a] text-sky-200 active:scale-95"
            }`}
          >
            <span className="drop-shadow">B</span>
            <span className="sr-only">Run / Sprint</span>
          </button>

          {/* [A] Button (Interact / Inspect / Confirm) - Upper Right */}
          <button
            type="button"
            onTouchStart={(e) => {
              e.preventDefault();
              arcadeAudio.playInteract();
              arcadeAudio.triggerHaptic(25);
              setAHeld(true);
              onInteract();
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              setAHeld(false);
            }}
            onClick={() => {
              arcadeAudio.playInteract();
              arcadeAudio.triggerHaptic(25);
              onInteract();
            }}
            className={`flex h-16 w-16 -translate-y-2 items-center justify-center rounded-full border-3 font-pixel text-base font-bold shadow-[0_6px_25px_rgba(0,0,0,0.7)] transition-all ${
              aHeld
                ? "border-emerald-300 bg-emerald-500 text-white scale-95 translate-y-0 shadow-[0_0_25px_rgba(52,211,153,0.9)]"
                : "border-emerald-500/90 bg-gradient-to-b from-[#14532d] to-[#052e16] text-emerald-200 active:scale-95 hover:border-emerald-400"
            }`}
          >
            <span className="drop-shadow">A</span>
            <span className="sr-only">Interact / Inspect</span>
          </button>
        </div>
      </div>
    </div>
  );
}
