import { useState, useRef, useCallback, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Gamepad2,
  Zap,
  GitCommit,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  Play,
  FileText,
  Copy,
  Check,
  ExternalLink,
  Volume2,
  VolumeX,
  X,
  Coins,
  Layers,
  Cpu,
  Monitor,
  Smartphone,
} from "lucide-react";
import pixelPortrait from "@/assets/pixel-portrait.jpg";
import { profile, skillGroups } from "@/data/projects";
import {
  contributionCount,
  contributionLevel,
  githubContributionsQuery,
  type GitHubContributionDay,
} from "@/lib/github-activity";
import { ArcadeBackground } from "./ArcadeBackground";
import { arcadeAudio } from "./arcadeAudio";
import { ARCADE_GAMES, HEATMAP_COLORS } from "./arcadeCatalog";

function GithubIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function ContributionMatrix({
  days,
  compact = false,
}: {
  days: GitHubContributionDay[];
  compact?: boolean;
}) {
  const visibleDays = compact ? days.slice(-196) : days;

  return (
    <div
      className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto py-1"
      aria-label={`${visibleDays.length} days of GitHub contribution activity`}
    >
      {visibleDays.map(({ date, count }) => (
        <span
          key={date}
          title={`${count} contributions on ${date}`}
          aria-label={`${count} contributions on ${date}`}
          style={{ backgroundColor: HEATMAP_COLORS[contributionLevel(count)] }}
          className="h-2.5 w-2.5 rounded-xs"
        />
      ))}
    </div>
  );
}

const SANWA_BUTTONS = [
  {
    bg: "bg-[#dc2626]",
    border: "border-[#991b1b]",
    shadow: "shadow-[0_3px_0_#450a0a]",
    text: "text-white",
    offset: "",
  },
  {
    bg: "bg-[#2563eb]",
    border: "border-[#1d4ed8]",
    shadow: "shadow-[0_3px_0_#172554]",
    text: "text-white",
    offset: "-mt-1.5",
  },
  {
    bg: "bg-[#eab308]",
    border: "border-[#ca8a04]",
    shadow: "shadow-[0_3px_0_#713f12]",
    text: "text-slate-950",
    offset: "-mt-1.5",
  },
  {
    bg: "bg-[#16a34a]",
    border: "border-[#15803d]",
    shadow: "shadow-[0_3px_0_#052e16]",
    text: "text-white",
    offset: "",
  },
];

const SANWA_DESKTOP_BUTTONS = [
  {
    id: "a",
    label: "OPEN [A]",
    key: "A",
    color: "bg-[#0284c7] hover:bg-[#38bdf8] text-white border-[#0369a1] shadow-[0_2.5px_0_#075985]",
    action: "launch",
    title: "[A] Cyan Button: Open Project Link",
  },
  {
    id: "b",
    label: "SPECS [B]",
    key: "B",
    color:
      "bg-[#eab308] hover:bg-[#fde047] text-slate-950 border-[#ca8a04] shadow-[0_2.5px_0_#854d0e]",
    action: "specs",
    title: "[B] Yellow Button: Tech Specs & Architecture Blueprint",
  },
  {
    id: "start",
    label: "START [1P]",
    key: "1P",
    color: "bg-[#f1f5f9] hover:bg-white text-slate-900 border-[#cbd5e1] shadow-[0_2.5px_0_#64748b]",
    action: "start",
    title: "1P Start: Reset to Cartridge 1",
  },
  {
    id: "c",
    label: "PREV [C]",
    key: "C",
    color: "bg-[#dc2626] hover:bg-[#f87171] text-white border-[#b91c1c] shadow-[0_2.5px_0_#7f1d1d]",
    action: "prev",
    title: "[C] Red Button: Previous Cartridge",
  },
  {
    id: "d",
    label: "NEXT [D]",
    key: "D",
    color: "bg-[#16a34a] hover:bg-[#4ade80] text-white border-[#15803d] shadow-[0_2.5px_0_#14532d]",
    action: "next",
    title: "[D] Green Button: Next Cartridge",
  },
  {
    id: "coin",
    label: "25¢ [COIN]",
    key: "COIN",
    color:
      "bg-[#d97706] hover:bg-[#fbbf24] text-slate-950 border-[#b45309] shadow-[0_2.5px_0_#78350f]",
    action: "coin",
    title: "Token Slot: Insert 25¢ Token (Credits +1)",
  },
] as const;

const ARCADE_TABS = [
  { id: "games", key: "1", label: "PROJECTS" },
  { id: "skills", key: "2", label: "SKILLS" },
  { id: "github", key: "3", label: "GITHUB" },
  { id: "about", key: "4", label: "ABOUT" },
] as const;

export type { ArcadeGame };

interface ArcadeStationProps {
  onExit?: () => void;
}

export function ArcadeStation({ onExit }: ArcadeStationProps) {
  const contributionQuery = useQuery(githubContributionsQuery(profile.githubUsername));
  const contributionDays = contributionQuery.data ?? [];
  const contributionTotal = contributionQuery.data
    ? contributionCount(contributionQuery.data)
    : undefined;
  const [activeTab, setActiveTab] = useState<"games" | "skills" | "github" | "about">("games");
  const [activeGameIdx, setActiveGameIdx] = useState(0);
  const [showProjectSpecs, setShowProjectSpecs] = useState(false);
  const [credits, setCredits] = useState(2);
  const [audioMuted, setAudioMuted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [manualViewMode, setManualViewMode] = useState<"auto" | "cabinet" | "handheld">("auto");
  const [joystickTilt, setJoystickTilt] = useState<"idle" | "left" | "right" | "up" | "down">(
    "idle",
  );
  const tiltTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Interactive Draggable Joystick Physics & Thresholds
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOriginRef = useRef<{ x: number; y: number } | null>(null);
  const dragFiredRef = useRef(false);

  // Prevent any window/html/body scroll while Arcade Station is mounted
  useEffect(() => {
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    };
  }, []);

  // Cleanup tilt timer on unmount
  useEffect(() => {
    return () => {
      if (tiltTimerRef.current) clearTimeout(tiltTimerRef.current);
    };
  }, []);

  const triggerJoystick = useCallback((dir: "left" | "right" | "up" | "down") => {
    setJoystickTilt(dir);
    if (tiltTimerRef.current) clearTimeout(tiltTimerRef.current);
    tiltTimerRef.current = setTimeout(() => {
      setJoystickTilt("idle");
    }, 200);
  }, []);

  // Touch swipe tracking
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // Sound effects runner
  const playSound = useCallback(
    (type: "select" | "interact" | "coin" | "start") => {
      if (audioMuted) return;
      if (!arcadeAudio.enabled) {
        arcadeAudio.setEnabled(true);
      }
      switch (type) {
        case "select":
          arcadeAudio.playSelect();
          break;
        case "interact":
          arcadeAudio.playInteract();
          break;
        case "coin":
          arcadeAudio.playCoin();
          break;
        case "start":
          arcadeAudio.playBattleStart();
          break;
      }
    },
    [audioMuted],
  );

  const toggleAudio = useCallback(() => {
    setAudioMuted((prev) => {
      const next = !prev;
      arcadeAudio.setEnabled(!next);
      if (next) {
        arcadeAudio.stopBgm();
      }
      return next;
    });
  }, []);

  const switchChannel = useCallback(
    (channel: "games" | "skills" | "github" | "about") => {
      setActiveTab(channel);
      setShowProjectSpecs(false);
      playSound("select");
      arcadeAudio.triggerHaptic(15);
    },
    [playSound],
  );

  const cycleChannel = useCallback(
    (dir: number) => {
      const channels: ("games" | "skills" | "github" | "about")[] = [
        "games",
        "skills",
        "github",
        "about",
      ];
      const curIdx = channels.indexOf(activeTab);
      const nextIdx = (curIdx + dir + channels.length) % channels.length;
      switchChannel(channels[nextIdx]);
    },
    [activeTab, switchChannel],
  );

  const prevGame = useCallback(() => {
    setActiveGameIdx((prev) => (prev - 1 + ARCADE_GAMES.length) % ARCADE_GAMES.length);
    setShowProjectSpecs(false);
    playSound("select");
    arcadeAudio.triggerHaptic(15);
  }, [playSound]);

  const nextGame = useCallback(() => {
    setActiveGameIdx((prev) => (prev + 1) % ARCADE_GAMES.length);
    setShowProjectSpecs(false);
    playSound("select");
    arcadeAudio.triggerHaptic(15);
  }, [playSound]);

  const selectGame = useCallback(
    (idx: number) => {
      setActiveGameIdx(idx);
      setActiveTab("games");
      setShowProjectSpecs(false);
      playSound("select");
      arcadeAudio.triggerHaptic(15);
    },
    [playSound],
  );

  const toggleProjectSpecs = useCallback(() => {
    setShowProjectSpecs((prev) => !prev);
    playSound("select");
    arcadeAudio.triggerHaptic(20);
  }, [playSound]);

  const launchActiveGame = useCallback(() => {
    const g = ARCADE_GAMES[activeGameIdx];
    if (!g?.primaryUrl) {
      toast("No public project link is available yet.");
      return;
    }
    playSound("interact");
    arcadeAudio.triggerHaptic(25);
    window.open(g.primaryUrl, "_blank", "noopener,noreferrer");
  }, [activeGameIdx, playSound]);

  const handleInsertCoin = useCallback(() => {
    setCredits((prev) => Math.min(prev + 1, 99));
    playSound("coin");
    arcadeAudio.triggerHaptic(30);
    toast("TOKEN INSERTED (25¢) · CREDITS +1", {
      className: "font-pixel text-xs",
      description: "Challenger 1P Ready!",
    });
  }, [playSound]);

  const handleCardTap = useCallback(() => {
    setCredits((prev) => Math.min(prev + 1, 99));
    playSound("coin");
    arcadeAudio.triggerHaptic(30);
    toast("BANAPASSPORT IC CARD AUTHENTICATED", {
      className: "font-pixel text-xs",
      description: "1P Operator Francis Giann Empleo · Card #NOIR-7720-1998",
    });
  }, [playSound]);

  const handleStart1P = useCallback(() => {
    playSound("start");
    arcadeAudio.triggerHaptic(40);
    setActiveTab("games");
    setActiveGameIdx(0);
    setShowProjectSpecs(false);
  }, [playSound]);

  const handleDesktopButtonClick = useCallback(
    (action: string) => {
      switch (action) {
        case "launch":
          launchActiveGame();
          break;
        case "specs":
          if (activeTab === "games") {
            toggleProjectSpecs();
          } else {
            switchChannel("games");
          }
          break;
        case "start":
          handleStart1P();
          break;
        case "prev":
          triggerJoystick("left");
          prevGame();
          break;
        case "next":
          triggerJoystick("right");
          nextGame();
          break;
        case "coin":
          handleInsertCoin();
          break;
      }
    },
    [
      activeTab,
      handleInsertCoin,
      handleStart1P,
      launchActiveGame,
      nextGame,
      prevGame,
      switchChannel,
      toggleProjectSpecs,
      triggerJoystick,
    ],
  );

  const handleJoystickPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    dragOriginRef.current = { x: centerX, y: centerY };
    setIsDragging(true);
    dragFiredRef.current = false;

    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;
    const dist = Math.hypot(dx, dy);
    const MAX_RADIUS = 22;
    const clampedX = dist > MAX_RADIUS ? (dx / dist) * MAX_RADIUS : dx;
    const clampedY = dist > MAX_RADIUS ? (dy / dist) * MAX_RADIUS : dy;
    setDragOffset({ x: clampedX, y: clampedY });
  }, []);

  const handleJoystickPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragOriginRef.current) return;
      const dx = e.clientX - dragOriginRef.current.x;
      const dy = e.clientY - dragOriginRef.current.y;
      const dist = Math.hypot(dx, dy);
      const MAX_RADIUS = 22;
      const clampedX = dist > MAX_RADIUS ? (dx / dist) * MAX_RADIUS : dx;
      const clampedY = dist > MAX_RADIUS ? (dy / dist) * MAX_RADIUS : dy;
      setDragOffset({ x: clampedX, y: clampedY });

      // Threshold action triggering: when dragged past ~12px in any direction (and not yet fired in current drag stroke)
      const TRIGGER_THRESHOLD = 12;
      if (!dragFiredRef.current && dist >= TRIGGER_THRESHOLD) {
        if (Math.abs(clampedX) >= Math.abs(clampedY)) {
          if (clampedX < -TRIGGER_THRESHOLD) {
            dragFiredRef.current = true;
            prevGame();
          } else if (clampedX > TRIGGER_THRESHOLD) {
            dragFiredRef.current = true;
            nextGame();
          }
        } else {
          if (clampedY < -TRIGGER_THRESHOLD) {
            dragFiredRef.current = true;
            cycleChannel(-1);
          } else if (clampedY > TRIGGER_THRESHOLD) {
            dragFiredRef.current = true;
            cycleChannel(1);
          }
        }
      }
    },
    [prevGame, nextGame, cycleChannel],
  );

  const handleJoystickPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (isDragging) {
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        setIsDragging(false);
        setDragOffset({ x: 0, y: 0 });
        dragOriginRef.current = null;
        dragFiredRef.current = false;
        arcadeAudio.playJoystickSnap();
        arcadeAudio.triggerHaptic(12);
      }
    },
    [isDragging],
  );

  const getJoystickTransform = useCallback(() => {
    if (isDragging) {
      const rot = (dragOffset.x / 22) * 20;
      return `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(${rot}deg)`;
    }

    switch (joystickTilt) {
      case "left":
        return "translate(-12px, 0) rotate(-22deg)";
      case "right":
        return "translate(12px, 0) rotate(22deg)";
      case "up":
        return "translate(0, -10px) scaleY(0.85)";
      case "down":
        return "translate(0, 10px) scaleY(1.12)";
      default:
        return "translate(0, 0) rotate(0deg)";
    }
  }, [isDragging, dragOffset, joystickTilt]);

  const handleCopyEmail = useCallback(async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(profile.email);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = profile.email;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopiedEmail(true);
      playSound("interact");
      arcadeAudio.triggerHaptic(20);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(true);
      playSound("interact");
      setTimeout(() => setCopiedEmail(false), 2200);
    }
  }, [playSound]);

  // Touch swipe events
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;

    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        nextGame();
      } else {
        prevGame();
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.defaultPrevented ||
        e.repeat ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        (e.target instanceof Element &&
          (e.target.isContentEditable ||
            Boolean(e.target.closest("button, a, input, textarea, select, [role='button']"))))
      ) {
        return;
      }

      if (e.key === "1") {
        switchChannel("games");
      } else if (e.key === "2") {
        switchChannel("skills");
      } else if (e.key === "3") {
        switchChannel("github");
      } else if (e.key === "4") {
        switchChannel("about");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        triggerJoystick("left");
        if (activeTab === "games") prevGame();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        triggerJoystick("right");
        if (activeTab === "games") nextGame();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        triggerJoystick("up");
        cycleChannel(-1);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        triggerJoystick("down");
        cycleChannel(1);
      } else if (e.key === "a" || e.key === "A") {
        if (activeTab === "games") {
          e.preventDefault();
          launchActiveGame();
        }
      } else if (e.key === "b" || e.key === "B") {
        e.preventDefault();
        if (activeTab === "games") {
          toggleProjectSpecs();
        } else {
          switchChannel("games");
        }
      } else if (e.key === "c" || e.key === "C") {
        if (activeTab === "games") {
          e.preventDefault();
          triggerJoystick("left");
          prevGame();
        }
      } else if (e.key === "d" || e.key === "D") {
        if (activeTab === "games") {
          e.preventDefault();
          triggerJoystick("right");
          nextGame();
        }
      } else if (e.key === "Enter" || e.key === " ") {
        if (activeTab === "games") {
          e.preventDefault();
          launchActiveGame();
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        if (showProjectSpecs) {
          setShowProjectSpecs(false);
        } else {
          onExit?.();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activeTab,
    activeGameIdx,
    cycleChannel,
    launchActiveGame,
    nextGame,
    onExit,
    prevGame,
    showProjectSpecs,
    switchChannel,
    toggleProjectSpecs,
    triggerJoystick,
  ]);

  const activeGame = ARCADE_GAMES[activeGameIdx];

  const cabinetClass =
    manualViewMode === "cabinet"
      ? "relative z-10 flex flex-1 min-h-0 w-full px-2 pb-2 flex-col items-center justify-center overflow-hidden"
      : manualViewMode === "handheld"
        ? "hidden"
        : "hidden md:flex relative z-10 flex-1 min-h-0 w-full px-2 pb-2 flex-col items-center justify-center overflow-hidden";

  const handheldClass =
    manualViewMode === "handheld"
      ? "relative z-10 flex h-[100dvh] max-h-[100dvh] w-full py-4 px-3 sm:py-6 sm:px-4 flex-col items-center justify-center overflow-hidden"
      : manualViewMode === "cabinet"
        ? "hidden"
        : "flex md:hidden relative z-10 h-[100dvh] max-h-[100dvh] w-full py-4 px-3 sm:py-6 sm:px-4 flex-col items-center justify-center overflow-hidden";

  return (
    <div className="fixed inset-0 z-50 h-[100dvh] w-full bg-[#06070a] text-slate-200 select-none overflow-hidden flex flex-col items-center justify-center">
      {/* Neon arcade hall background */}
      <ArcadeBackground />

      {/* Desktop View Switcher Header (Always accessible on Desktop) */}
      <div className="hidden md:flex relative z-30 w-full max-w-[850px] pt-1.5 px-3 mb-0.5 items-center justify-between text-xs font-mono flex-shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setManualViewMode("cabinet")}
            className={`px-2.5 py-1 rounded border transition flex items-center gap-1.5 text-[11px] ${
              manualViewMode !== "handheld"
                ? "bg-[#252838] border-amber-500 text-amber-400 font-bold"
                : "bg-[#141620] border-[#2b2e40] text-slate-400 hover:text-white"
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>ARCADE CABINET</span>
          </button>
          <button
            onClick={() => setManualViewMode("handheld")}
            className={`px-2.5 py-1 rounded border transition flex items-center gap-1.5 text-[11px] ${
              manualViewMode === "handheld"
                ? "bg-[#252838] border-amber-500 text-amber-400 font-bold"
                : "bg-[#141620] border-[#2b2e40] text-slate-400 hover:text-white"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>HANDHELD CONSOLE</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={toggleAudio}
            className="px-2.5 py-1 bg-[#141620] hover:bg-[#1d202e] border border-[#2b2e40] text-slate-300 hover:text-white rounded flex items-center gap-1.5 transition text-[11px]"
            title="Toggle Audio"
          >
            {audioMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                <span className="text-[11px]">MUTED</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[11px]">SOUND ON</span>
              </>
            )}
          </button>
          <button
            onClick={onExit}
            className="px-2.5 py-1 bg-[#1f1620] hover:bg-[#341b2c] border border-rose-900/60 text-rose-300 hover:text-rose-200 rounded flex items-center gap-1.5 transition font-bold text-[11px]"
          >
            <X className="w-3.5 h-3.5" />
            <span>EXIT ARCADE [ESC]</span>
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 1. DESKTOP RETRO UPRIGHT ARCADE CABINET (REFERENCE DESIGN)          */}
      {/* =================================================================== */}
      <div className={cabinetClass}>
        <div className="relative mx-auto my-auto h-[min(95dvh,900px)] max-h-[900px] aspect-[460/740] w-auto flex flex-col items-center justify-between select-none">
          {/* Layer A: Precision Vector SVG Silhouette & Crisp Illustrated T-Molding Chassis (Cel-Shaded Vector Art) */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-visible"
            viewBox="0 0 460 740"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Cabinet Body Gradient - deep arcade navy */}
              <linearGradient
                id="cab-body-grad"
                x1="230"
                y1="20"
                x2="230"
                y2="735"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#1e233d" />
                <stop offset="18%" stopColor="#15182d" />
                <stop offset="55%" stopColor="#181c34" />
                <stop offset="75%" stopColor="#121528" />
                <stop offset="100%" stopColor="#0b0d1a" />
              </linearGradient>
              {/* Left Wing Depth Gradient */}
              <linearGradient
                id="cab-wing-left"
                x1="20"
                y1="480"
                x2="60"
                y2="480"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#252b4a" />
                <stop offset="100%" stopColor="#131628" />
              </linearGradient>
              {/* Right Wing Depth Gradient */}
              <linearGradient
                id="cab-wing-right"
                x1="440"
                y1="480"
                x2="400"
                y2="480"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#252b4a" />
                <stop offset="100%" stopColor="#131628" />
              </linearGradient>
            </defs>

            {/* 0. Outer Dark Vector Outline Keyline (Cel-Shaded Comic Style) */}
            <path
              d="M 64 22
                 Q 46 22 45 42
                 L 44 116
                 L 54 144
                 L 54 430
                 C 42 440 22 462 20 484
                 L 20 522
                 C 22 542 40 548 54 552
                 L 54 722
                 Q 54 734 68 734
                 L 392 734
                 Q 406 734 406 722
                 L 406 552
                 C 420 548 438 542 440 522
                 L 440 484
                 C 438 462 418 440 406 430
                 L 406 144
                 L 416 116
                 L 415 42
                 Q 414 22 396 22
                 Z"
              fill="none"
              stroke="#080a14"
              strokeWidth="6.5"
              strokeLinejoin="round"
            />

            {/* 1. Main Cabinet Body & Outer Crisp Illustrated Magenta/Purple T-Molding Contour */}
            <path
              d="M 64 22
                 Q 46 22 45 42
                 L 44 116
                 L 54 144
                 L 54 430
                 C 42 440 22 462 20 484
                 L 20 522
                 C 22 542 40 548 54 552
                 L 54 722
                 Q 54 734 68 734
                 L 392 734
                 Q 406 734 406 722
                 L 406 552
                 C 420 548 438 542 440 522
                 L 440 484
                 C 438 462 418 440 406 430
                 L 406 144
                 L 416 116
                 L 415 42
                 Q 414 22 396 22
                 Z"
              fill="url(#cab-body-grad)"
              stroke="#c026d3"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />

            {/* 2. Inner Cel-Shaded Crisp Cyan Bevel Line */}
            <path
              d="M 67 27
                 Q 51 27 50 44
                 L 49 114
                 L 59 141
                 L 59 428
                 C 48 438 27 460 25 482
                 L 25 519
                 C 27 537 43 543 59 547
                 L 59 719
                 Q 59 729 70 729
                 L 390 729
                 Q 401 729 401 719
                 L 401 547
                 C 417 543 433 537 435 519
                 L 435 482
                 C 433 460 412 438 401 428
                 L 401 141
                 L 411 114
                 L 410 44
                 Q 409 27 393 27
                 Z"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2"
              strokeLinejoin="round"
              opacity="0.9"
            />

            {/* 3. Left & Right Flared Side Wing Depth Shading */}
            <path
              d="M 54 430 C 42 440 22 462 20 484 L 20 522 C 22 542 40 548 54 552 Z"
              fill="url(#cab-wing-left)"
              opacity="0.8"
            />
            <path
              d="M 406 430 C 418 440 438 462 440 484 L 440 522 C 438 542 420 548 406 552 Z"
              fill="url(#cab-wing-right)"
              opacity="0.8"
            />

            {/* 4. Structural Horizontal Trim Dividers */}
            <line x1="50" y1="88" x2="410" y2="88" stroke="#252b46" strokeWidth="2.5" />
            <line x1="59" y1="108" x2="401" y2="108" stroke="#252b46" strokeWidth="2" />
            <line x1="59" y1="442" x2="401" y2="442" stroke="#0a0c16" strokeWidth="2" />
            <line
              x1="22"
              y1="552"
              x2="438"
              y2="552"
              stroke="#333b5a"
              strokeWidth="2.5"
              opacity="0.8"
            />
            <line x1="59" y1="722" x2="401" y2="722" stroke="#1d2238" strokeWidth="2" />
          </svg>

          {/* ================================================================= */}
          {/* Layer 1: Illuminated Top Marquee Canopy                           */}
          {/* ================================================================= */}
          <div
            className="absolute z-10 flex flex-col justify-between overflow-hidden rounded-lg border-2 border-[#2b3252] bg-[#0e101d] p-1.5 shadow-[inset_0_2px_4px_rgba(255,255,255,0.08),0_4px_12px_rgba(0,0,0,0.8)]"
            style={{ left: "11.5%", right: "11.5%", top: "2.8%", height: "8.6%" }}
          >
            {/* Ambient Warm Golden Backlight Glow */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-amber-950/70 via-amber-900/40 to-amber-950/70" />

            {/* Top Subtitle Badge */}
            <div className="relative z-10 flex items-center justify-center gap-1.5 font-pixel text-[6.5px] text-amber-400/90 tracking-widest uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span>1P PLAYER: FRANCIS GIANN EMPLEO</span>
            </div>

            {/* Glowing Retro Marquee Title */}
            <div className="relative z-10 flex items-center justify-center my-auto">
              <span
                className="font-pixel text-[17px] sm:text-[19px] font-black tracking-[0.22em] text-[#fef08a] uppercase drop-shadow-[0_0_8px_#f59e0b] drop-shadow-[0_0_18px_#ea580c]"
                style={{
                  textShadow: "0 0 8px #f59e0b, 0 0 16px #ea580c, 0 0 28px rgba(234, 88, 12, 0.7)",
                }}
              >
                FRANCIS ARCADE
              </span>
            </div>

            {/* Bottom Marquee Accent Text */}
            <div className="relative z-10 flex items-center justify-between px-1 font-mono text-[6.5px] text-amber-300/80">
              <span>EST. 2024 · 60FPS</span>
              <span className="tracking-wider">INSERT TOKEN TO PLAY</span>
              <span>STEREO SOUND</span>
            </div>
          </div>

          {/* ================================================================= */}
          {/* Layer 2: Speaker Canopy / Angled Hood Recess                       */}
          {/* ================================================================= */}
          <div
            className="absolute z-10 flex items-center justify-center px-4 bg-[#090b14] border-t border-[#1d2238] border-b border-[#05060b]"
            style={{ left: "13%", right: "13%", top: "11.8%", height: "2.4%" }}
          >
            {/* Horizontal Stereo Speaker Grill Vents */}
            <div className="flex items-center gap-1.5 w-full justify-center">
              {Array.from({ length: 14 }).map((_, i) => (
                <span
                  key={i}
                  className="w-3.5 h-1 rounded-full bg-[#181d30] border-b border-[#2d3654]/40"
                />
              ))}
            </div>
          </div>

          {/* ================================================================= */}
          {/* Layer 3: Recessed Central CRT Monitor & Bezel (Channels 1-4)      */}
          {/* ================================================================= */}
          <div
            className="absolute z-10 flex flex-col justify-between overflow-hidden rounded-2xl bg-[#0c0e18] border-4 border-[#1b2034] shadow-[inset_0_4px_16px_rgba(0,0,0,0.95),0_4px_12px_rgba(0,0,0,0.7)] p-1.5"
            style={{ left: "11.5%", right: "11.5%", top: "14.6%", height: "45.0%" }}
          >
            {/* CRT Screen Tube Chassis */}
            <div className="relative flex flex-1 min-h-0 w-full flex-col justify-between overflow-hidden rounded-xl border border-[#1a1e32] bg-[#06070a] p-2 text-white">
              {/* Scanlines (subtle 15% opacity for maximum text sharpness) & CRT Glass Glare */}
              <div className="arcade-crt-scanlines absolute inset-0 pointer-events-none z-20 opacity-15" />
              <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-tr from-transparent via-transparent to-white/[0.04]" />

              {/* Screen Header with Channel Tabs */}
              <div className="z-10 flex flex-shrink-0 flex-col gap-1.5 border-b border-[#1c1f2e] pb-1.5 font-mono">
                <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px]">
                  <span className="rounded bg-amber-500 px-2 py-1 font-pixel font-bold text-slate-950">
                    {activeTab === "games"
                      ? `CART ${String(activeGameIdx + 1).padStart(2, "0")}/${String(ARCADE_GAMES.length).padStart(2, "0")}`
                      : activeTab.toUpperCase()}
                  </span>
                  <span className="truncate text-slate-300">
                    {activeTab === "games" ? activeGame.category : "FRANCIS GIANN EMPLEO"}
                  </span>
                </div>
                <div role="tablist" aria-label="Arcade sections" className="grid grid-cols-4 gap-1">
                  {ARCADE_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      onClick={() => switchChannel(tab.id)}
                      className={`min-h-10 rounded px-1 py-1 font-mono text-[10px] sm:text-[11px] font-bold transition ${
                        activeTab === tab.id
                          ? "bg-amber-500 text-slate-950"
                          : "border border-[#232738] bg-[#141622] text-slate-300 hover:text-white"
                      }`}
                    >
                      {tab.key} · {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Channel 1: Games Tab */}
              {activeTab === "games" &&
                (!showProjectSpecs ? (
                  <>
                    {/* Project Showcase Image Stage */}
                    <div className="relative z-10 my-1 flex flex-1 min-h-0 w-full items-center justify-center overflow-hidden rounded border border-[#222534] bg-black">
                      <img
                        src={activeGame.img}
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (target.src !== activeGame.fallbackImg) {
                            target.src = activeGame.fallbackImg;
                          }
                        }}
                        alt={activeGame.title}
                        className="w-full h-full object-cover"
                      />

                      {/* Previous / Next Arrow Overlays */}
                      <button
                        onClick={() => {
                          triggerJoystick("left");
                          prevGame();
                        }}
                        aria-label="Previous Cartridge"
                        className="absolute left-2 top-1/2 -translate-y-1/2 min-h-11 min-w-11 bg-black/80 hover:bg-black text-white rounded-full border border-slate-600 flex items-center justify-center transition shadow cursor-pointer active:scale-95"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          triggerJoystick("right");
                          nextGame();
                        }}
                        aria-label="Next Cartridge"
                        className="absolute right-2 top-1/2 -translate-y-1/2 min-h-11 min-w-11 bg-black/80 hover:bg-black text-white rounded-full border border-slate-600 flex items-center justify-center transition shadow cursor-pointer active:scale-95"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>

                      {/* Equipped Tech Badges */}
                      <div className="absolute top-2 left-2 flex gap-1 bg-black/90 px-2 py-0.5 rounded border border-slate-700 text-[9.5px] sm:text-[10.5px] text-slate-200 font-mono shadow-md z-10">
                        <span className="text-amber-400 font-bold">
                          {activeGame.tags.slice(0, 3).join(" · ")}
                        </span>
                      </div>

                      {/* Action Buttons */}
                      <div className="absolute bottom-2 right-2 flex gap-1.5">
                        {activeGame.primaryUrl && (
                          <a
                            href={activeGame.primaryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => playSound("interact")}
                            className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded text-[9px] sm:text-[10px] font-pixel shadow flex items-center gap-1 cursor-pointer active:scale-95 transition"
                          >
                            <Play className="w-2.5 h-2.5 fill-current" />
                            <span>{activeGame.primaryLabel} [A]</span>
                          </a>
                        )}
                        <button
                          onClick={toggleProjectSpecs}
                          className="px-2.5 py-1 bg-[#171a26] hover:bg-[#252a3b] text-white font-bold rounded text-[9px] sm:text-[10px] font-pixel border border-slate-600 shadow flex items-center gap-1 cursor-pointer active:scale-95 transition"
                        >
                          <Layers className="w-2.5 h-2.5" />
                          <span>SPECS [B]</span>
                        </button>
                      </div>
                    </div>

                    {/* Screen Footer */}
                    <div className="flex items-center justify-between pt-1 border-t border-[#1c1f2e] text-xs text-slate-300 z-10 font-mono flex-shrink-0 gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-white font-bold text-xs sm:text-[13px] shrink-0">
                          {activeGame.title}:
                        </span>
                        <span className="text-slate-100 text-[11px] sm:text-xs truncate">
                          {activeGame.cardSummary}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {activeGame.repositoryUrl && (
                          <a
                            href={activeGame.repositoryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 underline text-[11px] font-bold"
                          >
                            <GithubIcon className="w-3 h-3" />
                            <span>CODE</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                        <span className="text-amber-400 font-pixel text-[8px] hidden sm:inline">
                          [STICK / KEYS]
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  /* Tech Specs View within Games Tab */
                  <div className="flex-1 bg-[#0b0d13] border border-amber-500/50 rounded-lg p-2.5 flex flex-col justify-between my-0.5 overflow-auto font-mono z-10 text-[10px] min-h-0">
                    <div>
                      <div className="flex items-center justify-between border-b border-slate-800 pb-1 mb-1.5">
                        <div className="flex items-center gap-1.5">
                          <Cpu className="w-3.5 h-3.5 text-amber-400" />
                          <span className="font-bold text-white text-xs sm:text-[13px]">
                            PROJECT NOTES: {activeGame.title}
                          </span>
                        </div>
                        <span className="text-[9px] sm:text-[10px] text-emerald-300 px-2 py-0.5 bg-emerald-950/70 border border-emerald-700 rounded font-bold">
                          {activeGame.statusLabel}
                        </span>
                      </div>

                      {/* Canonical project overview */}
                      <div className="mb-2">
                        <div className="text-[9.5px] text-amber-400 font-bold uppercase tracking-wider mb-0.5">
                          Project overview:
                        </div>
                        <p className="text-[12px] sm:text-[13px] text-slate-100 font-sans leading-relaxed bg-[#12141f] p-2 rounded border border-slate-800">
                          {activeGame.description}
                        </p>
                        <p className="mt-1 text-[11px] sm:text-[12px] text-amber-100 font-sans leading-relaxed">
                          <strong className="text-amber-400">Contribution:</strong>{" "}
                          {activeGame.contribution}
                        </p>
                      </div>

                      {/* Stack & Highlights */}
                      <div className="grid grid-cols-2 gap-2 mb-1.5">
                        <div className="bg-[#12141f] p-2 rounded border border-slate-800">
                          <div className="text-[9.5px] text-amber-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                            <Layers className="w-3 h-3" />
                            <span>Equipped Stack:</span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {activeGame.tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-1.5 py-0.5 bg-[#191c2a] text-white border border-[#32394e] text-[9px] sm:text-[9.5px] rounded font-semibold"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="bg-[#12141f] p-2 rounded border border-slate-800">
                          <div className="text-[9.5px] text-cyan-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                            <Zap className="w-3 h-3" />
                            <span>Highlights:</span>
                          </div>
                          <ul className="space-y-0.5 text-[9.5px] sm:text-[10.5px] text-slate-200">
                            {activeGame.features.slice(0, 3).map((highlight, idx) => (
                              <li key={idx} className="flex items-start gap-1 leading-snug">
                                <span className="text-amber-500 text-[8px]">▶</span>
                                <span className="truncate">{highlight}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Footer Navigation within Specs */}
                    <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[9.5px]">
                      <button
                        onClick={toggleProjectSpecs}
                        className="px-2.5 py-1 bg-[#191d2a] hover:bg-[#252b3e] text-slate-200 rounded border border-[#343b52] flex items-center gap-1 cursor-pointer font-bold active:scale-95 transition"
                      >
                        <ChevronLeft className="w-3 h-3" />
                        <span>BACK [B]</span>
                      </button>
                      <div className="flex items-center gap-1.5">
                        {activeGame.repositoryUrl && (
                          <a
                            href={activeGame.repositoryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1 bg-[#141722] hover:bg-[#202534] text-cyan-300 rounded border border-[#31374c] flex items-center gap-1 font-bold"
                          >
                            <GithubIcon className="w-3 h-3" />
                            <span>CODE</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                        {activeGame.primaryUrl && (
                          <a
                            href={activeGame.primaryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => playSound("interact")}
                            className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded flex items-center gap-1 font-pixel text-[9px] active:scale-95 transition"
                          >
                            <Play className="w-2.5 h-2.5 fill-current" />
                            <span>{activeGame.primaryLabel} [A]</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

              {/* Channel 2: Skills Arsenal */}
              {activeTab === "skills" && (
                <div className="relative z-10 my-0.5 flex min-h-0 flex-1 flex-col overflow-auto font-mono">
                  <div className="mb-2 flex shrink-0 items-center justify-between gap-2 border-b border-[#202434] pb-1.5">
                    <div>
                      <h2 className="text-[14px] font-bold text-white">SKILLS INVENTORY</h2>
                      <p className="text-[11px] text-slate-300">Tools listed in the portfolio</p>
                    </div>
                    <span className="rounded border border-amber-500/50 bg-amber-500/10 px-2 py-1 text-[11px] text-amber-300">
                      {skillGroups.length} groups
                    </span>
                  </div>
                  <div className="grid flex-1 grid-cols-2 gap-2">
                    {skillGroups.map((group) => (
                      <section
                        key={group.label}
                        className="rounded border border-[#202434] bg-[#0f1118] p-2"
                      >
                        <h3 className="mb-1.5 border-b border-slate-800 pb-1 text-[11px] font-bold text-amber-300">
                          {group.label}
                        </h3>
                        <div className="flex flex-wrap gap-1">
                          {group.skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded border border-[#32394e] bg-[#191c2a] px-1.5 py-1 text-[10px] leading-tight text-slate-100"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                  <p className="mt-2 shrink-0 text-center text-[10px] text-slate-400">
                    Press [1] to return to projects
                  </p>
                </div>
              )}

              {/* Channel 3: GitHub Commits */}
              {activeTab === "github" && (
                <div className="relative z-10 my-0.5 flex min-h-0 flex-1 flex-col overflow-auto font-mono">
                  <div className="mb-2 flex shrink-0 items-center justify-between gap-2 border-b border-[#202434] pb-1.5">
                    <div>
                      <h2 className="text-[14px] font-bold text-white">GITHUB ACTIVITY</h2>
                      <div className="text-[11px] text-slate-300">
                        @{profile.githubUsername} · past year
                      </div>
                    </div>
                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-1 rounded border border-[#3b4463] bg-[#1f2436] px-2 text-[10px] font-bold text-cyan-300 transition hover:bg-[#2c334d]"
                    >
                      <GithubIcon className="h-4 w-4" />
                      <span>GITHUB</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  <div className="rounded-lg border border-[#202434] bg-[#0f1118] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                      <span className="font-bold text-slate-100" aria-live="polite">
                        {contributionTotal === undefined
                          ? contributionQuery.isError
                            ? "Contribution history unavailable"
                            : "Loading contribution history…"
                          : `${contributionTotal.toLocaleString()} contributions in the past year`}
                      </span>
                      {contributionTotal !== undefined && (
                        <div
                          className="flex items-center gap-1.5 text-[10px] text-slate-400"
                          aria-hidden="true"
                        >
                          <span>Less</span>
                          {HEATMAP_COLORS.map((color) => (
                            <span
                              key={color}
                              style={{ backgroundColor: color }}
                              className="h-2.5 w-2.5 rounded-xs"
                            />
                          ))}
                          <span>More</span>
                        </div>
                      )}
                    </div>
                    {contributionTotal !== undefined ? (
                      <ContributionMatrix days={contributionDays} />
                    ) : (
                      <p
                        className="py-6 text-center text-[12px] text-slate-400"
                        role={contributionQuery.isError ? "status" : undefined}
                      >
                        {contributionQuery.isError
                          ? "Open GitHub to view the current contribution graph."
                          : "Fetching public GitHub activity…"}
                      </p>
                    )}

                    <div className="mt-3 grid grid-cols-3 gap-2 pt-2 text-[11px]">
                      {ARCADE_GAMES.slice(0, 3).map((game) => (
                        <a
                          key={game.id}
                          href={game.repositoryUrl ?? game.demoUrl ?? profile.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded border border-slate-800 bg-[#141724] p-2 hover:border-cyan-700"
                        >
                          <span className="block truncate font-bold text-white">{game.title}</span>
                          <span className="mt-0.5 block truncate text-cyan-300">
                            {game.tags.slice(0, 2).join(" · ")}
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                  <p className="mt-2 text-center text-[10px] text-slate-400">
                    Live data from the public GitHub contributions API
                  </p>
                </div>
              )}

              {/* Channel 4: About / CV */}
              {activeTab === "about" && (
                <div className="relative z-10 my-0.5 flex min-h-0 flex-1 flex-col overflow-auto font-mono">
                  <div className="mb-2 flex shrink-0 items-center justify-between gap-2 border-b border-[#202434] pb-1.5">
                    <div>
                      <h2 className="text-[14px] font-bold text-white">{profile.name}</h2>
                      <div className="text-[11px] text-slate-300">{profile.role}</div>
                    </div>
                    <span className="rounded border border-amber-500/50 bg-amber-500/10 px-2 py-1 text-[10px] text-amber-300">
                      PROFILE
                    </span>
                  </div>

                  <div className="my-auto space-y-3 rounded-lg border border-[#202434] bg-[#0f1118] p-3">
                    <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
                      <img
                        src={pixelPortrait}
                        alt={`Pixel portrait of ${profile.name}`}
                        className="h-14 w-14 shrink-0 rounded border border-amber-500 object-cover shadow pixelated-canvas"
                      />
                      <p className="font-sans text-[13px] leading-relaxed text-slate-100">
                        {profile.shortBio}
                      </p>
                    </div>

                    <a
                      href={`mailto:${profile.email}`}
                      className="block rounded border border-slate-800 bg-[#141724] p-2 text-[12px] hover:border-amber-500/60"
                    >
                      <span className="block text-[10px] text-slate-400">EMAIL</span>
                      <strong className="break-all text-amber-300">{profile.email}</strong>
                    </a>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href={profile.resumeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded bg-amber-500 px-3 py-2 text-[11px] font-bold text-slate-950 transition hover:bg-amber-400"
                      >
                        <FileText className="h-4 w-4" />
                        <span>VIEW RÉSUMÉ</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded border border-[#373d52] bg-[#1d212d] px-3 py-2 text-[11px] font-bold text-white transition hover:bg-[#2b3142]"
                      >
                        {copiedEmail ? (
                          <Check className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                        <span>{copiedEmail ? "COPIED" : "COPY EMAIL"}</span>
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-center text-[10px] text-slate-400">
                    Use [1] to return to projects
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ================================================================= */}
          {/* Layer 4: Slanted Control Panel Deck (Joystick + 6 Sanwa Buttons)  */}
          {/* ================================================================= */}
          <div
            className="absolute z-20 flex items-center justify-between overflow-hidden rounded-2xl border-t-2 border-[#546288] bg-gradient-to-b from-[#242a47] via-[#1a1f36] to-[#121526] px-3.5 py-1.5 shadow-[inset_0_2px_4px_rgba(255,255,255,0.12),0_10px_24px_rgba(0,0,0,0.85)]"
            style={{ left: "4.5%", right: "4.5%", top: "60.0%", height: "14.5%" }}
          >
            {/* Left Control Group: Interactive Draggable 4-Way Red Ball-Top Joystick */}
            <div className="flex flex-col items-center justify-center shrink-0">
              <div
                className="relative flex items-center justify-center w-14 h-14 rounded-full bg-[#0c0e18] border-2 border-[#333b56] shadow-[inset_0_2px_5px_rgba(0,0,0,0.95)] cursor-grab active:cursor-grabbing group select-none touch-none"
                title="4-Way Joystick: Drag or click to change cartridges/channels (or use Arrow keys)"
                onPointerDown={handleJoystickPointerDown}
                onPointerMove={handleJoystickPointerMove}
                onPointerUp={handleJoystickPointerUp}
                onPointerCancel={handleJoystickPointerUp}
              >
                {/* Authentic Arcade Joystick Dustwasher Ring */}
                <div className="absolute w-9 h-9 rounded-full bg-[#141724] border border-[#2b3147] shadow-inner pointer-events-none" />

                {/* Metallic Chrome Shaft */}
                <div
                  className="w-2.5 h-7 rounded-full bg-gradient-to-r from-slate-400 via-white to-slate-500 shadow-md origin-bottom pointer-events-none"
                  style={{
                    transform: getJoystickTransform(),
                    transition: isDragging
                      ? "none"
                      : "transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                  }}
                >
                  {/* Glossy Red Ball-Top Sphere */}
                  <div
                    className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full shadow-[0_4px_8px_rgba(0,0,0,0.9)] group-hover:brightness-110"
                    style={{
                      background:
                        "radial-gradient(circle at 35% 32%, #fca5a5 0%, #ef4444 40%, #b91c1c 80%, #450a0a 100%)",
                    }}
                  />
                </div>
              </div>

              {/* Joystick Navigation Hint Labels */}
              <div className="flex items-center gap-1 font-pixel text-[6.5px] text-slate-400 mt-0.5 tracking-wider">
                <span>◀ PREV</span>
                <span className="text-amber-400">STICK</span>
                <span>NEXT ▶</span>
              </div>
            </div>

            {/* Center Group: 1P Start Button */}
            <div className="flex flex-col items-center justify-center shrink-0">
              <button
                onClick={handleStart1P}
                className="w-8 h-8 rounded-full bg-[#181c2e] border border-[#3b4463] flex flex-col items-center justify-center cursor-pointer hover:border-slate-400 active:scale-95 transition shadow-inner group"
                title="1P START: Reset to Cartridge 1"
              >
                <div className="w-6 h-6 rounded-full bg-slate-200 group-hover:bg-white text-slate-950 font-pixel text-[7.5px] font-bold flex items-center justify-center shadow-[0_2.5px_0_#94a3b8] active:translate-y-0.5 active:shadow-none transition">
                  1P
                </div>
              </button>
              <span className="font-pixel text-[6.5px] text-slate-400 mt-0.5 tracking-wider">
                START
              </span>
            </div>

            {/* Right Control Group: 6 Sanwa Arcade Pushbuttons (2x3 Authentic Layout) */}
            <div className="grid grid-cols-3 gap-x-2 gap-y-1 items-center shrink-0">
              {SANWA_DESKTOP_BUTTONS.map((btn) => (
                <div key={btn.id} className="flex flex-col items-center">
                  <button
                    onClick={() => handleDesktopButtonClick(btn.action)}
                    title={btn.title}
                    className={`w-7 h-7 rounded-full ${btn.color} font-pixel text-[7.5px] font-bold flex items-center justify-center border active:translate-y-0.5 active:shadow-none cursor-pointer transition`}
                  >
                    {btn.key}
                  </button>
                  <span className="font-mono text-[6.5px] text-slate-400 font-bold mt-0.5 leading-none">
                    {btn.label.split(" ")[0]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ================================================================= */}
          {/* Layer 5: Lower Cabinet Base & Embossed Metal Coin Door            */}
          {/* ================================================================= */}
          <div
            className="absolute z-10 flex items-center justify-center"
            style={{ left: "12.5%", right: "12.5%", top: "74.8%", height: "24.0%" }}
          >
            {/* Embossed Metal Coin Door Plate */}
            <div className="relative mx-auto my-auto flex h-[150px] max-h-[92%] w-[235px] max-w-[86%] flex-col justify-between rounded-xl border-2 border-[#2f3654] bg-gradient-to-b from-[#181b2e] via-[#121424] to-[#0c0e18] p-2 shadow-[inset_0_2px_6px_rgba(255,255,255,0.06),0_8px_24px_rgba(0,0,0,0.85)]">
              {/* 4 Corner Heavy-Duty Metal Screws / Rivets */}
              <span className="absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-[#3d4566] border border-[#5a6694] shadow-inner" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#3d4566] border border-[#5a6694] shadow-inner" />
              <span className="absolute bottom-1.5 left-1.5 w-2 h-2 rounded-full bg-[#3d4566] border border-[#5a6694] shadow-inner" />
              <span className="absolute bottom-1.5 right-1.5 w-2 h-2 rounded-full bg-[#3d4566] border border-[#5a6694] shadow-inner" />

              {/* Dual Backlit Coin Insert Slots */}
              <div className="flex items-center justify-between gap-3 px-1 pt-0.5">
                {/* Coin Slot 1 */}
                <button
                  onClick={handleInsertCoin}
                  className="flex-1 flex flex-col items-center justify-center py-1.5 px-2 rounded-md bg-[#090b14] border border-amber-500/80 shadow-[0_0_8px_rgba(245,158,11,0.35)] cursor-pointer hover:border-amber-400 active:scale-95 transition group"
                  title="Insert 25¢ Token (Credits +1)"
                >
                  {/* Slot aperture */}
                  <div className="w-7 h-1 rounded-full bg-amber-400 mb-1 group-hover:brightness-125" />
                  <div className="font-pixel text-[7.5px] font-bold text-amber-400">25¢</div>
                  <div className="font-mono text-[6px] text-amber-300/70 uppercase tracking-tighter">
                    INSERT
                  </div>
                </button>

                {/* Coin Slot 2 */}
                <button
                  onClick={handleInsertCoin}
                  className="flex-1 flex flex-col items-center justify-center py-1.5 px-2 rounded-md bg-[#090b14] border border-amber-500/80 shadow-[0_0_8px_rgba(245,158,11,0.35)] cursor-pointer hover:border-amber-400 active:scale-95 transition group"
                  title="Insert 25¢ Token (Credits +1)"
                >
                  {/* Slot aperture */}
                  <div className="w-7 h-1 rounded-full bg-amber-400 mb-1 group-hover:brightness-125" />
                  <div className="font-pixel text-[7.5px] font-bold text-amber-400">25¢</div>
                  <div className="font-mono text-[6px] text-amber-300/70 uppercase tracking-tighter">
                    REJECT
                  </div>
                </button>
              </div>

              {/* Digital LED Credit Display Center */}
              <div className="my-auto flex items-center justify-between rounded border border-amber-500/40 bg-[#070810] px-2.5 py-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-pixel text-[7px] text-emerald-400 font-bold tracking-wider">
                    1P READY
                  </span>
                </div>
                <div className="font-pixel text-[8.5px] font-bold text-amber-400 tracking-widest">
                  CREDITS: {String(credits).padStart(2, "0")}
                </div>
              </div>

              {/* Door Bottom Footer: Tumbler Lock & Manufacturer Badge */}
              <div className="flex items-center justify-between px-1 pb-0.5">
                {/* Cylinder Keyhole Lock */}
                <div
                  className="w-5 h-5 rounded-full bg-[#22273c] border border-[#444f76] flex items-center justify-center shadow-inner"
                  title="Service Door Tumbler Keyhole"
                >
                  <div className="w-1 h-2.5 bg-[#0a0c14] rounded-xs" />
                </div>

                {/* Embossed Manufacturer Badge */}
                <div className="text-right font-mono text-[6px] text-slate-500 leading-tight">
                  <div>FRANCIS ARCADE CORP</div>
                  <div>MODEL NOIR-1998</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. MOBILE FULL-VIEWPORT HANDHELD CONSOLE                            */}
      {/* =================================================================== */}
      <div className={handheldClass}>
        <div className="arcade-handheld-chassis w-full max-w-[390px] sm:max-w-[420px] h-auto max-h-[98dvh] sm:max-h-[94dvh] rounded-[28px] sm:rounded-[32px] p-3 sm:p-3.5 flex flex-col justify-between my-auto shadow-2xl border-2 border-[#2b2e40] bg-[#141622] relative overflow-hidden">
          {/* Top Stage Area */}
          <div className="flex flex-col gap-1.5 flex-shrink-0">
            {/* Top Chassis Status Bar */}
            <div className="flex items-center justify-between px-1 text-[11px] font-mono text-slate-400">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-bold text-slate-300">FRANCIS ADVANCE SP</span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={toggleAudio}
                  className="flex min-h-11 min-w-11 items-center justify-center rounded border border-[#2b2e40] bg-[#202330] text-slate-300 hover:text-white"
                  title="Toggle Sound"
                  aria-label={audioMuted ? "Turn sound on" : "Mute sound"}
                >
                  {audioMuted ? (
                    <VolumeX className="h-4 w-4 text-rose-400" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-emerald-400" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="flex min-h-11 min-w-11 items-center justify-center rounded border border-rose-900/60 bg-[#261722] text-rose-300 hover:text-rose-200"
                  title="Exit"
                  aria-label="Exit arcade"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Arcade sections"
              className="grid grid-cols-4 gap-1 border-b border-[#222533] px-1 pb-1.5"
            >
              {ARCADE_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => switchChannel(tab.id)}
                  className={`min-h-11 rounded border px-1 text-[11px] sm:text-xs font-bold transition ${
                    activeTab === tab.id
                      ? "border-amber-400 bg-amber-500 text-slate-950"
                      : "border-[#303446] bg-[#202330] text-slate-300 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Authentic Hardware Lens Accent Bar */}
            <div className="flex items-center justify-between px-1.5 text-[8px] font-mono text-slate-500">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/80" />
                <span>DOT MATRIX LCD · 60FPS</span>
              </div>
              <span className="tracking-widest uppercase">MVS-16 COLOR</span>
            </div>

            {/* AUTHENTIC 4:3 CONSOLE LCD SCREEN WITH BEZEL (SCALED 330-350px HEIGHT) */}
            <div className="arcade-crt-bezel rounded-2xl p-1.5 sm:p-2 bg-[#0c0e14] border-4 border-[#20222b] shadow-inner flex-shrink-0">
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="arcade-crt-screen rounded-xl p-2 sm:p-2.5 bg-[#090c14] border border-[#161924] relative overflow-hidden flex flex-col justify-between h-[330px] sm:h-[350px] max-h-[350px] w-full"
              >
                {/* Ultra-subtle LCD glass reflection; scanlines are scoped to the screenshot stage */}
                <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-tr from-transparent via-transparent to-white/[0.03]" />

                {/* --------------------------------------------------- */}
                {/* MOBILE TAB 1: PROJECTS (NORMAL & TECH SPECS VIEW)   */}
                {/* --------------------------------------------------- */}
                {activeTab === "games" &&
                  (!showProjectSpecs ? (
                    <div className="relative z-10 flex-1 flex flex-col justify-between overflow-hidden">
                      <div className="flex justify-between items-center text-[9px] font-mono pb-1 border-b border-[#1c1f2c]">
                        <span className="text-amber-400 font-bold">
                          CARTRIDGE {String(activeGameIdx + 1).padStart(2, "0")} /{" "}
                          {String(ARCADE_GAMES.length).padStart(2, "0")}
                        </span>
                        <span className="px-2 py-1 bg-emerald-700/80 text-white rounded text-[10px] font-bold">
                          {activeGame.statusLabel}
                        </span>
                      </div>

                      {/* Scaled Screenshot Stage (175px-185px) */}
                      <div className="relative my-1 w-full h-[175px] sm:h-[185px] max-h-[185px] bg-black rounded-lg overflow-hidden border border-[#212433] flex-shrink-0">
                        <img
                          src={activeGame.img}
                          onError={(e) => {
                            const target = e.currentTarget;
                            if (target.src !== activeGame.fallbackImg) {
                              target.src = activeGame.fallbackImg;
                            }
                          }}
                          className="w-full h-full object-cover"
                          alt={activeGame.title}
                        />
                        <div className="arcade-crt-scanlines absolute inset-0 pointer-events-none z-10 opacity-20" />
                        <div className="absolute bottom-1.5 left-1.5 z-20 px-1.5 py-0.5 bg-black/85 text-[8px] font-mono text-emerald-400 rounded flex items-center gap-1 border border-emerald-950">
                          <ChevronLeft className="w-2.5 h-2.5" />
                          <span>SWIPE</span>
                          <ChevronRight className="w-2.5 h-2.5" />
                        </div>
                        {activeGame.repositoryUrl && (
                          <a
                            href={activeGame.repositoryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute bottom-1.5 right-1.5 z-20 flex min-h-11 min-w-11 items-center justify-center rounded border border-slate-800 bg-black/85 px-2 py-1 text-[10px] font-mono text-cyan-300 underline"
                          >
                            <span>Code</span>
                            <ExternalLink className="ml-1 inline h-3 w-3" />
                          </a>
                        )}
                      </div>

                      {/* Title & Dual Buttons */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <h3 className="pixel-sub text-[13px] font-bold text-white uppercase truncate flex-1">
                            {activeGame.title}
                          </h3>
                          <span className="text-[10px] font-mono text-amber-300 px-1.5 py-1 bg-[#171a24] rounded border border-slate-800 whitespace-nowrap">
                            {activeGame.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-200 font-sans leading-snug line-clamp-2">
                          {activeGame.cardSummary}
                        </p>
                        <div className="flex gap-1.5 pt-0.5">
                          <button
                            onClick={launchActiveGame}
                            className="arcade-push-btn min-h-11 flex-1 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-[11px] text-center rounded shadow-[0_2px_0_#b45309] flex items-center justify-center gap-1"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>{activeGame.primaryLabel ?? "OPEN PROJECT"} [A]</span>
                          </button>
                          <button
                            onClick={toggleProjectSpecs}
                            className="arcade-push-btn min-h-11 px-3 py-2 bg-[#1d212d] hover:bg-[#2b3142] text-cyan-300 font-mono font-bold text-[11px] text-center rounded border border-[#373d52] flex items-center justify-center gap-1"
                            title="View Tech Stack & Specs"
                          >
                            <Cpu className="w-3 h-3" />
                            <span>SPECS [B]</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Mobile ROM Technical Specifications & Tech Stack Card */
                    <div className="relative z-10 flex-1 flex flex-col justify-between font-mono text-[11px] overflow-auto">
                      <div className="flex justify-between items-center pb-1 border-b border-[#1c1f2c]">
                        <span className="text-amber-400 font-bold flex items-center gap-1">
                          <Cpu className="w-3 h-3" />
                          <span>TECH SPECS & STACK</span>
                        </span>
                        <button
                          type="button"
                          onClick={toggleProjectSpecs}
                          className="min-h-10 px-3 py-2 text-[10px] bg-[#1f2436] text-slate-300 hover:text-white rounded border border-[#3b4463]"
                        >
                          ✕ CLOSE [B]
                        </button>
                      </div>

                      <div className="my-2 p-2 bg-[#121520] border border-slate-800 rounded">
                        <div className="text-[10px] text-amber-300 uppercase tracking-wider mb-1">
                          PROJECT OVERVIEW
                        </div>
                        <p className="text-[11px] text-slate-100 font-sans leading-relaxed">
                          {activeGame.description}
                        </p>
                        <p className="mt-1 text-[10px] text-amber-100 font-sans leading-relaxed">
                          <strong className="text-amber-300">Contribution:</strong>{" "}
                          {activeGame.contribution}
                        </p>
                      </div>

                      {/* Equipped Stack Badges */}
                      <div>
                        <div className="text-[10px] text-slate-300 uppercase tracking-wider mb-1">
                          TECHNOLOGIES
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {activeGame.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-1 bg-[#171a24] text-white border border-[#2d3246] rounded text-[10px]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Engineering Highlights */}
                      <div className="space-y-0.5">
                        <div className="text-[10px] text-emerald-300 uppercase tracking-wider">
                          PROJECT FEATURES
                        </div>
                        <div className="space-y-1 text-[10px] text-slate-200">
                          {activeGame.features.slice(0, 2).map((hl, idx) => (
                            <div key={idx} className="flex items-start gap-1 leading-snug">
                              <span className="text-amber-400">▶</span>
                              <span>{hl}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-1.5 pt-1">
                        <button
                          onClick={toggleProjectSpecs}
                          className="arcade-push-btn min-h-11 flex-1 py-2 bg-[#1c202d] text-slate-300 font-bold rounded border border-slate-700 text-center flex items-center justify-center gap-1 text-[10px]"
                        >
                          <ChevronLeft className="w-2.5 h-2.5" />
                          <span>SCREEN [B]</span>
                        </button>
                        {activeGame.repositoryUrl && (
                          <a
                            href={activeGame.repositoryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="arcade-push-btn min-h-11 px-3 py-2 bg-[#162132] text-cyan-300 font-bold rounded border border-cyan-900/60 text-center flex items-center justify-center gap-1 text-[10px]"
                          >
                            <GithubIcon className="h-4 w-4" />
                            <span>CODE</span>
                          </a>
                        )}
                        <button
                          onClick={launchActiveGame}
                          className="arcade-push-btn min-h-11 flex-1 py-2 bg-amber-500 text-slate-950 font-bold rounded text-center flex items-center justify-center gap-1 shadow-[0_2px_0_#b45309] text-[10px]"
                        >
                          <Play className="w-2.5 h-2.5 fill-current" />
                          <span>{activeGame.primaryLabel ?? "OPEN PROJECT"} [A]</span>
                        </button>
                      </div>
                    </div>
                  ))}

                {/* --------------------------------------------------- */}
                {/* MOBILE TAB 2: TECH SKILLS                           */}
                {/* --------------------------------------------------- */}
                {activeTab === "skills" && (
                  <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-auto font-mono">
                    <div className="mb-2 flex shrink-0 items-center justify-between border-b border-[#1c1f2c] pb-2">
                      <div>
                        <h2 className="text-[14px] font-bold text-white">SKILLS INVENTORY</h2>
                        <p className="text-[11px] text-slate-300">Portfolio-listed tools</p>
                      </div>
                      <span className="rounded border border-amber-500/50 bg-amber-500/10 px-2 py-1 text-[10px] text-amber-300">
                        {skillGroups.length} groups
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {skillGroups.map((group) => (
                        <section
                          key={group.label}
                          className="rounded border border-[#202434] bg-[#121520] p-2"
                        >
                          <h3 className="mb-1 border-b border-slate-800 pb-1 text-[10px] font-bold text-amber-300">
                            {group.label}
                          </h3>
                          <div className="flex flex-wrap gap-1">
                            {group.skills.map((skill) => (
                              <span
                                key={skill}
                                className="rounded border border-[#2d3246] bg-[#171a24] px-1.5 py-1 text-[9px] leading-tight text-slate-100"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </section>
                      ))}
                    </div>
                  </div>
                )}

                {/* MOBILE TAB 3: GITHUB                                */}
                {/* --------------------------------------------------- */}
                {activeTab === "github" && (
                  <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-auto font-mono">
                    <div className="flex items-center justify-between gap-2 border-b border-[#1c1f2c] pb-2">
                      <div>
                        <h2 className="text-[14px] font-bold text-white">GITHUB ACTIVITY</h2>
                        <p className="text-[11px] text-slate-300">
                          @{profile.githubUsername} · past year
                        </p>
                      </div>
                      <span className="text-[11px] text-emerald-300" aria-live="polite">
                        {contributionTotal === undefined
                          ? contributionQuery.isError
                            ? "Unavailable"
                            : "Loading…"
                          : `${contributionTotal.toLocaleString()} contributions`}
                      </span>
                    </div>

                    <div className="my-2 rounded border border-[#202434] bg-[#121520] p-2">
                      {contributionTotal !== undefined ? (
                        <ContributionMatrix days={contributionDays} compact />
                      ) : (
                        <p
                          className="py-4 text-center text-[11px] text-slate-300"
                          role={contributionQuery.isError ? "status" : undefined}
                        >
                          {contributionQuery.isError
                            ? "Open GitHub to view current activity."
                            : "Fetching public GitHub activity…"}
                        </p>
                      )}
                    </div>

                    <div className="mb-2 grid grid-cols-1 gap-1.5">
                      {ARCADE_GAMES.slice(0, 3).map((game) => (
                        <a
                          key={game.id}
                          href={game.repositoryUrl ?? game.demoUrl ?? profile.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-11 items-center justify-between gap-2 rounded border border-slate-800 bg-[#141724] px-2 py-1.5"
                        >
                          <span className="font-bold text-white">{game.title}</span>
                          <span className="truncate text-[10px] text-cyan-300">
                            {game.tags.slice(0, 2).join(" · ")}
                          </span>
                        </a>
                      ))}
                    </div>

                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded border border-[#3b4463] bg-[#1f2436] px-3 text-[11px] font-bold text-cyan-300"
                    >
                      <GithubIcon className="h-4 w-4" />
                      <span>VIEW GITHUB PROFILE</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}

                {/* MOBILE TAB 4: CV / ABOUT (FEATURING PIXEL PORTRAIT) */}
                {/* --------------------------------------------------- */}
                {activeTab === "about" && (
                  <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-3 overflow-auto font-mono">
                    <div className="flex items-center gap-3 border-b border-[#1c1f2c] pb-2">
                      <img
                        src={pixelPortrait}
                        alt={`Pixel portrait of ${profile.name}`}
                        className="h-14 w-14 shrink-0 rounded-xl border-2 border-amber-500 object-cover shadow-sm pixelated-canvas"
                      />
                      <div className="min-w-0">
                        <h2 className="text-[14px] font-bold text-white">{profile.name}</h2>
                        <p className="text-[11px] text-slate-300">{profile.role}</p>
                      </div>
                    </div>

                    <p className="rounded border border-slate-800 bg-[#121520] p-2 font-sans text-[12px] leading-relaxed text-slate-100">
                      {profile.shortBio}
                    </p>

                    <a
                      href={`mailto:${profile.email}`}
                      className="rounded border border-slate-800 bg-[#141724] px-2 py-2 text-[11px]"
                    >
                      <span className="block text-[10px] text-slate-400">EMAIL</span>
                      <strong className="break-all text-amber-300">{profile.email}</strong>
                    </a>

                    <div className="mt-auto flex gap-2">
                      <a
                        href={profile.resumeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="arcade-push-btn inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded bg-amber-500 px-2 py-2 text-[10px] font-bold text-slate-950"
                      >
                        <FileText className="h-4 w-4" />
                        <span>VIEW RÉSUMÉ</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="arcade-push-btn inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded border border-[#373d52] bg-[#1d212d] px-2 py-2 text-[10px] font-bold text-white"
                      >
                        {copiedEmail ? (
                          <Check className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                        <span>{copiedEmail ? "COPIED" : "COPY EMAIL"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Center Hardware Emblem */}
          <div className="flex items-center justify-center my-1 sm:my-1.5 py-0.5 flex-shrink-0">
            <div className="px-3 py-0.5 rounded-full bg-[#11131a] border border-[#232635] flex items-center gap-1.5 shadow-inner">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500/80 animate-pulse" />
              <span className="text-[8px] sm:text-[9px] font-mono font-bold tracking-[0.25em] text-slate-400">
                FRANCIS COLOR SYSTEM
              </span>
            </div>
          </div>

          {/* BOTTOM SECTION: NATURAL THUMB CONTROLS */}
          <div className="pt-1 px-1 flex flex-col gap-1.5 flex-shrink-0">
            <div className="flex items-center justify-between">
              {/* Scaled D-Pad on Left Thumb */}
              <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex-shrink-0">
                <button
                  onClick={() => {
                    const tabs: ("games" | "skills" | "github" | "about")[] = [
                      "games",
                      "skills",
                      "github",
                      "about",
                    ];
                    const idx = tabs.indexOf(activeTab);
                    switchChannel(tabs[(idx - 1 + tabs.length) % tabs.length]);
                  }}
                  className="arcade-push-btn absolute top-0 left-[34px] sm:left-[42px] w-11 h-11 bg-[#252836] border border-[#393e54] rounded-t-xl text-slate-200 flex items-center justify-center text-lg active:bg-amber-600 shadow-[0_2px_0_#151722]"
                  title="Previous Channel"
                >
                  ▲
                </button>
                <button
                  onClick={() => {
                    const tabs: ("games" | "skills" | "github" | "about")[] = [
                      "games",
                      "skills",
                      "github",
                      "about",
                    ];
                    const idx = tabs.indexOf(activeTab);
                    switchChannel(tabs[(idx + 1) % tabs.length]);
                  }}
                  className="arcade-push-btn absolute bottom-0 left-[34px] sm:left-[42px] w-11 h-11 bg-[#252836] border border-[#393e54] rounded-b-xl text-slate-200 flex items-center justify-center text-lg active:bg-amber-600 shadow-[0_2px_0_#151722]"
                  title="Next Channel"
                >
                  ▼
                </button>
                <button
                  onClick={prevGame}
                  className="arcade-push-btn absolute top-[34px] sm:top-[42px] left-0 w-11 h-11 bg-[#252836] border border-[#393e54] rounded-l-xl text-slate-200 flex items-center justify-center text-lg active:bg-amber-600 shadow-[0_2px_0_#151722]"
                  title="Previous Cartridge"
                >
                  ◀
                </button>
                <button
                  onClick={nextGame}
                  className="arcade-push-btn absolute top-[34px] sm:top-[42px] right-0 w-11 h-11 bg-[#252836] border border-[#393e54] rounded-r-xl text-slate-200 flex items-center justify-center text-lg active:bg-amber-600 shadow-[0_2px_0_#151722]"
                  title="Next Cartridge"
                >
                  ▶
                </button>
                <div className="absolute top-[34px] sm:top-[42px] left-[34px] sm:left-[42px] w-11 h-11 bg-[#1c1e28]" />
              </div>

              {/* Angled Center Select & Start */}
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => {
                    const tabs: ("games" | "skills" | "github" | "about")[] = [
                      "games",
                      "skills",
                      "github",
                      "about",
                    ];
                    const idx = tabs.indexOf(activeTab);
                    switchChannel(tabs[(idx + 1) % tabs.length]);
                  }}
                  className="min-h-11 min-w-11 rounded-full border border-[#363a4e] bg-[#222533] px-2 text-[8px] font-mono font-bold text-center text-slate-300 active:scale-95 shadow-[inset_0_1px_2px_rgba(0,0,0,0.8)]"
                >
                  SELECT
                </button>
                <button
                  onClick={handleStart1P}
                  className="min-h-11 min-w-11 rounded-full border border-[#363a4e] bg-[#222533] px-2 text-[8px] font-mono font-bold text-center text-slate-300 active:scale-95 shadow-[inset_0_1px_2px_rgba(0,0,0,0.8)]"
                >
                  START
                </button>
              </div>

              {/* Action Buttons on Right Thumb */}
              <div className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0">
                <div className="flex flex-col items-center">
                  <button
                    onClick={() => {
                      if (activeTab === "games") {
                        toggleProjectSpecs();
                      } else {
                        switchChannel("games");
                      }
                    }}
                    className="arcade-push-btn w-[46px] h-[46px] sm:w-[50px] sm:h-[50px] rounded-full bg-[#831843] border-2 border-[#9d174d] shadow-[0_3px_0_#500724] text-white font-mono font-bold text-sm flex items-center justify-center active:translate-y-1"
                    title="B Button (Specs / Back)"
                  >
                    B
                  </button>
                  <span className="text-[7.5px] sm:text-[8px] font-mono font-bold text-slate-400 mt-1">
                    {activeTab === "games" ? (showProjectSpecs ? "BACK" : "SPECS") : "GAMES"} [B]
                  </span>
                </div>
                <div className="flex flex-col items-center -mt-5">
                  <button
                    onClick={launchActiveGame}
                    className="arcade-push-btn w-[46px] h-[46px] sm:w-[50px] sm:h-[50px] rounded-full bg-[#dc2626] border-2 border-[#b91c1c] shadow-[0_3px_0_#7f1d1d] text-white font-mono font-bold text-sm flex items-center justify-center active:translate-y-1"
                    title="A Button (open project link)"
                  >
                    A
                  </button>
                  <span className="text-[7.5px] sm:text-[8px] font-mono font-bold text-slate-400 mt-1">
                    {activeGame.demoUrl ? "SITE" : activeGame.repositoryUrl ? "REPO" : "OPEN"} [A]
                  </span>
                </div>
              </div>
            </div>

            {/* Speaker Grill Perforation & Serial Footer */}
            <div className="flex justify-between items-center px-1 text-[7.5px] sm:text-[8px] font-mono text-slate-500 pt-0.5">
              <span>SERIAL: FGE-1998</span>
              <div
                className="grid grid-cols-3 gap-1 w-6 h-6 sm:w-7 sm:h-7 opacity-40"
                aria-hidden="true"
              >
                {Array.from({ length: 9 }).map((_, i) => (
                  <span
                    key={i}
                    className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-[#0e1017] border border-slate-700 block"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
