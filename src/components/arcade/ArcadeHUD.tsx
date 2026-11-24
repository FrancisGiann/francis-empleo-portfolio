import { useState, useEffect } from "react";
import { useKonami } from "@/hooks/use-konami";
import { arcadeAudio } from "./arcadeAudio";
import pixelPortrait from "@/assets/pixel-portrait.jpg";
import { Volume2, VolumeX, Map, Power } from "lucide-react";

interface ArcadeHUDProps {
  currentZone: string;
  onOpenFastTravel: () => void;
}

export function ArcadeHUD({ currentZone, onOpenFastTravel }: ArcadeHUDProps) {
  const { toggle: toggleArcade } = useKonami();
  const [audioEnabled, setAudioEnabled] = useState(arcadeAudio.enabled);

  useEffect(() => {
    setAudioEnabled(arcadeAudio.enabled);
  }, []);

  const toggleSound = () => {
    const next = !audioEnabled;
    arcadeAudio.setEnabled(next);
    setAudioEnabled(next);
    arcadeAudio.triggerHaptic(15);
  };

  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-0 z-40 select-none px-2 sm:px-4"
      style={{
        paddingTop: "max(8px, env(safe-area-inset-top, 8px))",
        paddingLeft: "max(8px, env(safe-area-inset-left, 8px))",
        paddingRight: "max(8px, env(safe-area-inset-right, 8px))",
      }}
      aria-label="Arcade HUD"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-4">
        {/* LEFT: GBA Trainer Info Badge & Francis Pixel Avatar */}
        <div className="pointer-events-auto flex items-center gap-2 rounded-xl border-2 border-yellow-500/80 bg-[#16122e]/95 p-1 sm:p-2 sm:gap-3 shadow-[0_4px_20px_rgba(0,0,0,0.6)] backdrop-blur-md">
          {/* Framed Pixel Avatar: 36x36px on mobile, 48x48px on sm */}
          <div className="relative h-[36px] w-[36px] shrink-0 overflow-hidden rounded-lg border-2 border-yellow-400 bg-black/70 sm:h-12 sm:w-12">
            <img
              src={pixelPortrait}
              alt="Francis Pixel Avatar"
              className="h-full w-full object-cover [image-rendering:pixelated]"
            />
            <div className="pointer-events-none absolute inset-0 border border-black/40" />
          </div>

          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span className="font-pixel text-[9px] font-bold text-yellow-300 sm:text-xs tracking-wide">
                <span className="sm:hidden">F. G. EMPLEO</span>
                <span className="hidden sm:inline">FRANCIS G. EMPLEO</span>
              </span>
              <span className="hidden sm:inline-block rounded bg-purple-950/80 px-1.5 py-0.5 font-pixel text-[8px] text-purple-200 border border-purple-400/60 shadow-[0_0_8px_rgba(168,85,247,0.3)]">
                LVL 99
              </span>
            </div>

            {/* RPG Status Meters (HP on mobile, HP + EXP on sm+) */}
            <div className="mt-0.5 sm:mt-1 flex items-center gap-2">
              {/* HP Bar */}
              <div className="flex items-center gap-1">
                <span className="font-pixel text-[7.5px] sm:text-[8px] font-bold text-emerald-400">
                  HP
                </span>
                <div className="h-2 w-14 sm:h-2.5 sm:w-24 overflow-hidden rounded-sm border border-emerald-500/80 bg-emerald-950">
                  <div className="h-full w-full bg-gradient-to-r from-emerald-500 to-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
                </div>
              </div>

              {/* EXP Bar (Hidden on mobile for ultra-clean HUD) */}
              <div className="hidden sm:flex items-center gap-1">
                <span className="font-pixel text-[8px] font-bold text-sky-400">EXP</span>
                <div className="h-2.5 w-20 overflow-hidden rounded-sm border border-sky-500/80 bg-sky-950">
                  <div className="h-full w-4/5 bg-gradient-to-r from-sky-500 to-cyan-300 shadow-[0_0_8px_rgba(56,189,248,0.6)]" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CENTER: Current Location / Zone Indicator */}
        <div className="hidden md:flex pointer-events-auto items-center gap-2.5 rounded-xl border-2 border-yellow-500/70 bg-[#16122e]/95 px-3.5 py-1.5 shadow-md backdrop-blur-md">
          <span className="h-2.5 w-2.5 animate-ping rounded-full bg-yellow-400" />
          <span className="font-pixel text-[9px] uppercase tracking-wider text-slate-300">
            LOCATION:
          </span>
          <span className="font-pixel text-[11px] font-bold text-yellow-300">{currentZone}</span>
        </div>

        {/* RIGHT: Quick Controls (Sound, Map, Retro Power / Return) */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          {/* Sound Toggle */}
          <button
            type="button"
            onClick={toggleSound}
            aria-label={audioEnabled ? "Mute 8-bit Audio" : "Enable 8-bit Audio"}
            className="flex h-[38px] w-[38px] sm:h-9 sm:w-9 items-center justify-center rounded-lg border-2 border-yellow-500/70 bg-[#16122e]/95 text-yellow-300 shadow-md backdrop-blur-md transition-all hover:bg-yellow-500/20 active:scale-95"
            title={audioEnabled ? "Sound ON (Click to Mute)" : "Sound MUTED (Click to Enable)"}
          >
            {audioEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" />
            )}
          </button>

          {/* Fast-Travel / Map Button */}
          <button
            type="button"
            onClick={() => {
              arcadeAudio.playSelect();
              arcadeAudio.triggerHaptic(15);
              onOpenFastTravel();
            }}
            aria-label="Open Town Map"
            title="Fast-Travel Town Map"
            className="flex h-[38px] w-[38px] sm:h-9 sm:w-auto items-center justify-center sm:gap-1.5 rounded-lg border-2 border-yellow-500/70 bg-[#16122e]/95 px-0 sm:px-3 font-pixel text-[9px] uppercase tracking-wider text-yellow-300 shadow-md backdrop-blur-md transition-all hover:bg-yellow-500/20 active:scale-95"
          >
            <Map className="h-4 w-4 text-yellow-400" />
            <span className="hidden sm:inline">TOWN MAP</span>
          </button>

          {/* Retro Power / Return to Modern Web Button */}
          <button
            type="button"
            onClick={() => {
              arcadeAudio.playClose();
              arcadeAudio.triggerHaptic(20);
              toggleArcade("direct");
            }}
            aria-label="Return to Modern Web Portfolio"
            title="Return to Modern Web Portfolio [✕ WEB]"
            className="group flex h-[38px] w-[38px] sm:h-9 sm:w-auto items-center justify-center sm:gap-1.5 rounded-lg border-2 border-amber-500/80 bg-[#16122e]/95 px-0 sm:px-3 font-pixel text-[9px] uppercase tracking-wider text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.15)] backdrop-blur-md transition-all hover:border-amber-400 hover:bg-amber-500/20 hover:text-yellow-200 active:scale-95"
          >
            <Power className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-400 transition-transform group-hover:scale-110" />
            <span className="hidden sm:inline font-bold">[✕ WEB]</span>
          </button>
        </div>
      </div>
    </header>
  );
}
