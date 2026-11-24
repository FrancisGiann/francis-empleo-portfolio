import { useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ArcadeModeContext, type ArcadeToggleSource } from "@/hooks/arcade-mode-context";
import { ArcadeTransition } from "@/components/arcade/ArcadeTransition";
import { arcadeAudio } from "@/components/arcade/arcadeAudio";

const SEQUENCE = [
  "arrowup",
  "arrowup",
  "arrowdown",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "arrowleft",
  "arrowright",
  "b",
  "a",
];
const STORAGE_KEY = "portfolio-arcade-mode";

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.matches("input, textarea, select, [role='textbox']") ||
    Boolean(target.closest("[data-game-controls]"))
  );
}

export function useKonami() {
  return useContext(ArcadeModeContext);
}

export function ArcadeModeProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const enabledRef = useRef(false);
  const [transition, setTransition] = useState<{
    active: boolean;
    direction: "entering" | "exiting";
  } | null>(null);
  const isTransitioningRef = useRef(false);
  const pendingChangeRef = useRef<{ next: boolean; source: ArcadeToggleSource } | null>(null);

  useEffect(() => {
    let savedMode = false;
    try {
      const searchParams = new URLSearchParams(window.location.search);
      if (
        searchParams.get("arcade") === "true" ||
        searchParams.get("arcade") === "1" ||
        searchParams.get("mode") === "arcade"
      ) {
        savedMode = true;
      } else {
        savedMode = localStorage.getItem(STORAGE_KEY) === "1";
      }
    } catch {
      // The arcade mode can still be toggled for this page view if storage is unavailable.
    }
    enabledRef.current = savedMode;
    setEnabled(savedMode);
    document.documentElement.classList.toggle("arcade-mode", savedMode);
    return () => document.documentElement.classList.remove("arcade-mode");
  }, []);

  const handleMidpoint = useCallback(() => {
    const pending = pendingChangeRef.current;
    if (!pending) return;

    const { next, source } = pending;
    enabledRef.current = next;
    setEnabled(next);
    document.documentElement.classList.toggle("arcade-mode", next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    } catch {
      // Keep the current mode active even when storage is restricted.
    }

    if (next) {
      toast("ARCADE OVERWORLD UNLOCKED", {
        className: "font-pixel",
        description:
          source === "keyboard"
            ? "Konami code accepted! Welcome to the 2D Pixel RPG Realm."
            : "Welcome to the 2D Pixel RPG Realm! Explore with WASD / Touch.",
      });
    } else {
      toast("MODERN WEB MODE", {
        className: "font-pixel",
        description: "Back to the standard illustrated portfolio.",
      });
    }
  }, []);

  const handleComplete = useCallback(() => {
    isTransitioningRef.current = false;
    pendingChangeRef.current = null;
    setTransition(null);
  }, []);

  const toggle = useCallback((source: ArcadeToggleSource = "direct") => {
    if (isTransitioningRef.current) return;
    const next = !enabledRef.current;
    isTransitioningRef.current = true;
    pendingChangeRef.current = { next, source };

    // Play retro audio stinger & haptic feedback immediately on action
    if (next) {
      arcadeAudio.playBattleStart(true);
    } else {
      arcadeAudio.playTransitionOut(true);
    }
    arcadeAudio.triggerHaptic(25);

    setTransition({
      active: true,
      direction: next ? "entering" : "exiting",
    });
  }, []);

  useEffect(() => {
    let progress = 0;
    const onKey = (event: KeyboardEvent) => {
      if (event.isComposing || isEditableTarget(event.target)) return;

      const key = event.key.toLowerCase();
      progress = key === SEQUENCE[progress] ? progress + 1 : key === SEQUENCE[0] ? 1 : 0;
      if (progress < SEQUENCE.length) return;

      progress = 0;
      toggle("keyboard");
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  return (
    <ArcadeModeContext.Provider value={{ enabled, toggle }}>
      {children}
      {transition && (
        <ArcadeTransition
          isActive={transition.active}
          direction={transition.direction}
          onMidpoint={handleMidpoint}
          onComplete={handleComplete}
        />
      )}
    </ArcadeModeContext.Provider>
  );
}
