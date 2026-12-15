import { useState, useEffect, type FormEvent } from "react";
import { PointOfInterest, POINTS_OF_INTEREST } from "./arcadeWorldData";
import { projects, profile, skillGroups, nowItems, type Project } from "@/data/projects";
import { arcadeAudio } from "./arcadeAudio";
import pixelPortrait from "@/assets/pixel-portrait.jpg";
import { GitHubCalendar } from "react-github-calendar";
import { useTheme } from "@/hooks/use-theme";
import {
  X,
  ExternalLink,
  FileText,
  Send,
  Sparkles,
  MapPin,
  CheckCircle2,
  Sword,
  Shield,
  Zap,
} from "lucide-react";

function GithubIcon({ className = "h-4 w-4" }: { className?: string }) {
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

interface ArcadeModalProps {
  poi: PointOfInterest | "map" | null;
  onClose: () => void;
  onTeleport: (poiId: string) => void;
}

const STATS = [
  { name: "STR", full: "Code Architecture", val: 96, icon: Sword },
  { name: "DEX", full: "Frontend & UI/UX", val: 98, icon: Zap },
  { name: "INT", full: "Backend & Systems", val: 93, icon: Shield },
  { name: "CON", full: "Reliability & Tests", val: 95, icon: Shield },
  { name: "WIS", full: "Problem Solving", val: 96, icon: Zap },
  { name: "CHA", full: "Collaboration", val: 92, icon: Sparkles },
];

export function ArcadeModal({ poi, onClose, onTeleport }: ArcadeModalProps) {
  const { theme } = useTheme();
  const [projectFilter, setProjectFilter] = useState<"all" | "live" | "wip">("all");
  const [contactSuccess, setContactSuccess] = useState(false);
  const [contactError, setContactError] = useState("");
  const [typedTagline, setTypedTagline] = useState("");

  const isMapModal = poi === "map";
  const currentPoi = isMapModal ? null : (poi as PointOfInterest);

  // Typewriter effect on dialogue opening
  useEffect(() => {
    if (!currentPoi) {
      setTypedTagline("Select a destination to fast-travel immediately.");
      return;
    }
    const text = currentPoi.tagline;
    setTypedTagline("");
    let idx = 0;
    const interval = setInterval(() => {
      idx++;
      setTypedTagline(text.slice(0, idx));
      if (idx % 3 === 0) {
        arcadeAudio.playTypewriter();
      }
      if (idx >= text.length) {
        clearInterval(interval);
      }
    }, 22);

    return () => clearInterval(interval);
  }, [currentPoi]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        arcadeAudio.playClose();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!poi) return null;

  const filteredProjects = projects.filter((p) => {
    if (projectFilter === "live") return p.status === "live";
    if (projectFilter === "wip") return p.status === "wip";
    return true;
  });

  const handleContactSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setContactError("");
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!name || !email || !message) {
      setContactError("Please fill in your name, email, and message.");
      return;
    }

    const subject = `Arcade Transmission from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    const mailtoUrl = `mailto:${profile.email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;

    setContactSuccess(true);
    arcadeAudio.playInteract();
    window.location.href = mailtoUrl;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 backdrop-blur-md bg-black/80 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          arcadeAudio.playClose();
          onClose();
        }
      }}
    >
      {/* Authentic GBA Pokemon / Zelda Beveled Dialog Frame */}
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border-4 border-[#2b2650] bg-[#141029] text-foreground shadow-[0_0_50px_rgba(0,0,0,0.9),0_0_20px_rgba(167,139,250,0.3)]">
        {/* Double-line Gold & Navy Inset Border */}
        <div className="pointer-events-none absolute inset-1.5 rounded-lg border-2 border-yellow-500/70" />

        {/* Top JRPG Dialogue Header Bar */}
        <div className="relative z-10 flex items-center justify-between border-b-2 border-yellow-500/40 bg-[#1d163d] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            {/* Animated Francis Pixel Portrait Frame */}
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 border-yellow-400 bg-black shadow-md sm:h-14 sm:w-14">
              <img
                src={pixelPortrait}
                alt="Francis Pixel Avatar"
                className="h-full w-full object-cover [image-rendering:pixelated] transition-transform hover:scale-110"
              />
              {/* Subtle CRT scanline effect on avatar */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-pixel text-xs font-bold text-yellow-300 sm:text-sm tracking-wide">
                  FRANCIS G. EMPLEO
                </span>
                <span className="rounded bg-primary/30 px-2 py-0.5 font-pixel text-[9px] text-yellow-300 border border-yellow-500/40">
                  {isMapModal ? "TOWN MAP" : `STATION 0${currentPoi?.roomCode}`}
                </span>
              </div>
              <p className="mt-0.5 font-pixel text-[10px] text-slate-300 sm:text-xs">
                {typedTagline}
                <span className="inline-block w-1.5 h-3 ml-1 bg-yellow-400 animate-pulse" />
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              arcadeAudio.playClose();
              onClose();
            }}
            className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-yellow-500/60 bg-[#2a2250] text-yellow-200 transition-colors hover:bg-yellow-500/20 active:scale-95"
            aria-label="Close dialogue"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* 1. FAST TRAVEL / TOWN MAP SCREEN */}
          {isMapModal && (
            <div className="space-y-4">
              <div className="border-2 border-yellow-500/50 bg-[#1e173d] p-3 rounded-lg font-pixel text-xs text-yellow-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-yellow-400" />
                  <span>DEV OVERWORLD MAP // SELECT A DESTINATION TO WARP INSTANTLY:</span>
                </div>
                <span className="text-[10px] text-muted-foreground hidden sm:inline">
                  [WARP WINGS READY]
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {POINTS_OF_INTEREST.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onTeleport(p.id);
                    }}
                    className="flex flex-col items-start p-3.5 rounded-lg border-2 border-[#3c326b] bg-[#1a1436] hover:bg-[#281e52] hover:border-yellow-400 transition-all text-left group shadow-md"
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className="text-2xl filter drop-shadow">{p.icon}</span>
                      <span className="rounded bg-yellow-500/20 px-1.5 py-0.5 font-pixel text-[9px] text-yellow-300 border border-yellow-500/40">
                        ROOM {p.roomCode}
                      </span>
                    </div>
                    <span className="font-pixel text-xs font-bold text-foreground group-hover:text-yellow-300 transition-colors">
                      {p.name}
                    </span>
                    <span className="text-[11px] text-slate-300 mt-1 line-clamp-2">
                      {p.tagline}
                    </span>
                    <div className="mt-3 flex items-center gap-1 font-pixel text-[9px] text-yellow-400">
                      <MapPin className="h-3 w-3" />
                      <span>FLY HERE (WARP)</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 2. SPAWN PLAZA / HERO STATUE (About & Lore) */}
          {!isMapModal && currentPoi?.id === "about" && (
            <div className="space-y-6">
              <div className="border-2 border-yellow-500/40 bg-[#1a1436] p-4 sm:p-5 rounded-lg">
                <div className="flex items-center justify-between border-b border-yellow-500/30 pb-2 mb-3">
                  <h3 className="font-pixel text-xs sm:text-sm font-bold text-yellow-300">
                    TRAINER CARD // FRANCIS GIANN EMPLEO
                  </h3>
                  <span className="font-pixel text-[10px] text-emerald-400">ID NO. 2026-FGE</span>
                </div>
                <p className="text-sm leading-relaxed text-slate-200 whitespace-pre-line">
                  {profile.longBio}
                </p>
              </div>

              {/* Action Links */}
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={profile.resumeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-lg border-2 border-yellow-400 bg-yellow-500 px-4 py-2.5 font-pixel text-xs text-black font-bold shadow-md transition hover:bg-yellow-400 active:scale-95"
                >
                  <FileText className="h-4 w-4" />
                  <span>DOWNLOAD RÉSUMÉ (PDF)</span>
                </a>

                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-lg border-2 border-[#433878] bg-[#221a48] px-4 py-2.5 font-pixel text-xs text-foreground transition hover:border-yellow-400 hover:bg-[#2d2260] active:scale-95"
                >
                  <GithubIcon className="h-4 w-4" />
                  <span>GITHUB PROFILE</span>
                </a>

                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-lg border-2 border-[#433878] bg-[#221a48] px-4 py-2.5 font-pixel text-xs text-foreground transition hover:border-yellow-400 hover:bg-[#2d2260] active:scale-95"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>LINKEDIN</span>
                </a>
              </div>
            </div>
          )}

          {/* 3. QUEST HALL (Projects - Styled like Pokemon Summary Screens) */}
          {!isMapModal && currentPoi?.id === "projects" && (
            <div className="space-y-4">
              {/* Filter Tabs */}
              <div className="flex items-center gap-2 border-b-2 border-yellow-500/30 pb-3">
                <span className="font-pixel text-xs text-yellow-300 mr-2">STAGE FILTER:</span>
                {(["all", "live", "wip"] as const).map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => {
                      arcadeAudio.playSelect();
                      setProjectFilter(filter);
                    }}
                    className={`rounded-md px-3 py-1 font-pixel text-[10px] uppercase transition-all ${
                      projectFilter === filter
                        ? "bg-yellow-400 text-black font-bold shadow-sm"
                        : "bg-[#221a48] text-slate-300 border border-[#3e336e] hover:text-white"
                    }`}
                  >
                    {filter === "all"
                      ? "All Quests"
                      : filter === "live"
                        ? "Live Builds"
                        : "In Dev (WIP)"}
                  </button>
                ))}
              </div>

              {/* Pokemon Summary Screen Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredProjects.map((project: Project, idx: number) => (
                  <div
                    key={project.id}
                    className="flex flex-col justify-between rounded-xl border-2 border-[#3c326b] bg-[#1a1436] p-4 transition-all hover:border-yellow-400 hover:shadow-[0_0_20px_rgba(250,204,21,0.2)]"
                  >
                    <div>
                      {/* Pokemon Header Ribbon */}
                      <div className="flex items-center justify-between border-b border-[#3c326b] pb-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-pixel text-[10px] text-yellow-400 font-bold">
                            NO. 00{idx + 1}
                          </span>
                          <h4 className="font-pixel text-xs font-bold text-foreground">
                            {project.title}
                          </h4>
                        </div>
                        <span className="rounded bg-primary/20 px-2 py-0.5 font-pixel text-[8px] text-yellow-300 border border-yellow-500/30">
                          {project.statusLabel ||
                            (project.status === "live" ? "HP MAX · READY" : "IN FORGE")}
                        </span>
                      </div>

                      {/* Screenshot / Media */}
                      {project.screenshots?.[0] ? (
                        <div className="relative mb-3 aspect-video w-full overflow-hidden rounded-lg border-2 border-[#3c326b] bg-black">
                          <img
                            src={project.screenshots[0].src}
                            alt={project.screenshots[0].alt || project.title}
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-0.5 font-pixel text-[8px] text-yellow-300 border border-yellow-500/50">
                            {project.category}
                          </span>
                        </div>
                      ) : null}

                      {/* Pokedex Lore Description */}
                      <p className="text-xs leading-relaxed text-slate-200">
                        {project.cardSummary || project.description}
                      </p>

                      {/* Equipped Moves / Tech Badges */}
                      <div className="mt-3">
                        <span className="block font-pixel text-[8px] text-yellow-400 uppercase tracking-wider mb-1.5">
                          EQUIPPED MOVES &amp; SPELLS:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {project.tech.map((t, i) => (
                            <span
                              key={t}
                              className="rounded border border-[#483c80] bg-[#241a4a] px-2 py-0.5 font-pixel text-[8px] text-purple-200"
                            >
                              M{i + 1}: {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Classic GBA Combat Action Command Buttons */}
                    <div className="mt-4 flex items-center gap-2 border-t border-[#3c326b] pt-3">
                      {project.external?.demo && (
                        <a
                          href={project.external.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border-2 border-red-500 bg-red-600 px-3 py-2 font-pixel text-[9px] text-white font-bold transition hover:bg-red-500 shadow active:scale-95"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>▶ LAUNCH DEMO</span>
                        </a>
                      )}
                      {project.external?.repo && (
                        <a
                          href={project.external.repo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border-2 border-indigo-400 bg-indigo-950 px-3 py-2 font-pixel text-[9px] text-indigo-200 transition hover:bg-indigo-900 active:scale-95"
                        >
                          <GithubIcon className="h-3 w-3" />
                          <span>⚔️ SOURCE REPO</span>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. THE ARMORY (Skills & Character Attributes Sheet) */}
          {!isMapModal && currentPoi?.id === "skills" && (
            <div className="space-y-6">
              {/* Character Attributes Sheet */}
              <div className="rounded-xl border-2 border-yellow-500/40 bg-[#1a1436] p-4 sm:p-5">
                <div className="flex items-center justify-between border-b border-yellow-500/30 pb-2 mb-3">
                  <h4 className="font-pixel text-xs font-bold text-yellow-300">
                    HERO ATTRIBUTES SHEET // CORE SKILLS
                  </h4>
                  <span className="font-pixel text-[9px] text-emerald-400">
                    LVL 99 MASTER CRAFTSMAN
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {STATS.map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <div key={stat.name} className="flex flex-col gap-1">
                        <div className="flex justify-between font-pixel text-[9px]">
                          <span className="flex items-center gap-1 text-slate-200">
                            <Icon className="h-3 w-3 text-yellow-400" />
                            {stat.name} · {stat.full}
                          </span>
                          <span className="text-yellow-400 font-bold">{stat.val} / 99</span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-sm border border-emerald-500/40 bg-emerald-950/60">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-yellow-400"
                            style={{ width: `${stat.val}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Skills Inventory Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {skillGroups.map((group) => (
                  <div
                    key={group.label}
                    className="rounded-xl border-2 border-[#3c326b] bg-[#1a1436] p-4"
                  >
                    <h5 className="font-pixel text-xs font-bold text-emerald-400 mb-2.5 flex items-center gap-1.5">
                      <span>⚔️</span>
                      <span>{group.label.toUpperCase()}</span>
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {group.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-[#483c80] bg-[#241a4a] px-2.5 py-1 font-pixel text-[9px] text-slate-200 transition hover:border-yellow-400 hover:text-white"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. VILLAGE NOTICE BOARD (Now Section) */}
          {!isMapModal && currentPoi?.id === "now" && (
            <div className="space-y-4">
              <div className="border-2 border-yellow-500/40 bg-yellow-950/20 p-3 rounded-lg font-pixel text-xs text-yellow-300">
                📜 TAVERN NOTICE BOARD // ACTIVE QUESTS &amp; LEARNING DIRECTIVES:
              </div>

              <div className="space-y-3">
                {nowItems.map((item, index) => (
                  <div
                    key={item.label}
                    className="rounded-xl border-2 border-[#3c326b] bg-[#1a1436] p-4 hover:border-yellow-400 transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="font-pixel text-xs font-bold text-yellow-300">
                        QUEST 0{index + 1} // {item.label.toUpperCase()}
                      </span>
                      <span className="rounded bg-emerald-950/80 px-2 py-0.5 border border-emerald-500/50 font-pixel text-[8px] text-emerald-300">
                        ACTIVE IN PROGRESS
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-200 mt-1">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. EXP MONOLITH (GitHub Activity) */}
          {!isMapModal && currentPoi?.id === "github" && (
            <div className="space-y-4">
              <div className="rounded-xl border-2 border-cyan-500/40 bg-[#161334] p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3 border-b border-cyan-500/30 pb-2">
                  <div>
                    <h4 className="font-pixel text-xs font-bold text-cyan-300">
                      CYBERNETIC CONTRIBUTIONS RUNESTONE
                    </h4>
                    <span className="font-pixel text-[9px] text-slate-400">
                      @{profile.githubUsername} on GitHub
                    </span>
                  </div>
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 rounded-lg border-2 border-cyan-500/60 bg-[#1b2348] px-3 py-1 font-pixel text-[9px] text-cyan-300 hover:bg-[#253268]"
                  >
                    <GithubIcon className="h-3 w-3" />
                    <span>VIEW GITHUB REPO</span>
                  </a>
                </div>

                {/* Calendar Component */}
                <div className="overflow-x-auto py-2">
                  <GitHubCalendar
                    username={profile.githubUsername}
                    colorScheme={theme === "light" ? "light" : "dark"}
                    blockSize={11}
                    blockMargin={3}
                    fontSize={11}
                  />
                </div>
              </div>
            </div>
          )}

          {/* 7. COURIER POST (Contact) */}
          {!isMapModal && currentPoi?.id === "contact" && (
            <div className="space-y-4">
              <div className="rounded-xl border-2 border-pink-500/40 bg-[#1a1436] p-4 sm:p-5">
                <h4 className="font-pixel text-xs font-bold text-pink-300 mb-1">
                  📬 COURIER TRANSMISSION CONSOLE
                </h4>
                <p className="text-xs text-slate-300">
                  Transmit a letter directly to Francis at{" "}
                  <span className="text-yellow-300 underline font-mono">{profile.email}</span>.
                </p>

                {contactSuccess ? (
                  <div className="mt-4 rounded-lg border-2 border-emerald-500/60 bg-emerald-950/60 p-4 font-pixel text-xs text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    <span>DISPATCH OPENED IN YOUR EMAIL CLIENT! Thank you for reaching out!</span>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="mt-4 space-y-3">
                    {contactError && (
                      <div className="font-pixel text-xs text-red-400">{contactError}</div>
                    )}

                    <div>
                      <label
                        htmlFor="sender-name"
                        className="block font-pixel text-[9px] uppercase tracking-wider text-slate-300 mb-1"
                      >
                        Your Name / Call-Sign
                      </label>
                      <input
                        id="sender-name"
                        name="name"
                        type="text"
                        required
                        placeholder="e.g. Satoshi Adventurer"
                        className="w-full rounded-lg border-2 border-[#3c326b] bg-[#120e24] px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-yellow-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="sender-email"
                        className="block font-pixel text-[9px] uppercase tracking-wider text-slate-300 mb-1"
                      >
                        Your Contact Email
                      </label>
                      <input
                        id="sender-email"
                        name="email"
                        type="email"
                        required
                        placeholder="e.g. traveler@domain.com"
                        className="w-full rounded-lg border-2 border-[#3c326b] bg-[#120e24] px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-yellow-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="sender-message"
                        className="block font-pixel text-[9px] uppercase tracking-wider text-slate-300 mb-1"
                      >
                        Message Dispatch
                      </label>
                      <textarea
                        id="sender-message"
                        name="message"
                        required
                        rows={4}
                        placeholder="Write your transmission or project inquiry here..."
                        className="w-full rounded-lg border-2 border-[#3c326b] bg-[#120e24] px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:border-yellow-400 focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-yellow-400 bg-yellow-500 py-3 font-pixel text-xs font-bold text-black shadow-md transition hover:bg-yellow-400 active:scale-98"
                    >
                      <Send className="h-4 w-4" />
                      <span>SEAL &amp; TRANSMIT DISPATCH VIA EMAIL</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Retro Dialogue Footer Hints */}
        <div className="relative z-10 flex items-center justify-between border-t-2 border-yellow-500/30 bg-[#120e24] px-4 py-2.5 font-pixel text-[9px] text-slate-400">
          <span>PRESS [ESC] OR CLICK OUTSIDE TO CLOSE</span>
          <span>PIXEL REALM v2.5 · GBA EDITION</span>
        </div>
      </div>
    </div>
  );
}
