import { useCallback, useEffect, useRef, useState } from "react";
import { ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { ProjectCard } from "@/components/ProjectCard";
import { ArcadeRoomBadge } from "@/components/ArcadeRoomBadge";
import { useKonami } from "@/hooks/use-konami";
import { projects } from "@/data/projects";

export const GITHUB_REPOSITORIES_URL = "https://github.com/FrancisGiann?tab=repositories";

export function SelectedProjects() {
  const { enabled: arcadeEnabled } = useKonami();
  const trackRef = useRef<HTMLDivElement>(null);
  const [currentStage, setCurrentStage] = useState(0);

  const scrollToStage = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(projects.length - 1, index));
    const cards = track.querySelectorAll<HTMLElement>(".arcade-stage-card");
    if (cards[clamped]) {
      cards[clamped].scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
      setCurrentStage(clamped);
    }
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !arcadeEnabled) return;

    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const scrollLeft = track.scrollLeft;
        const cardWidth = track.firstElementChild?.clientWidth || 360;
        const gap = 20;
        const index = Math.round(scrollLeft / (cardWidth + gap));
        setCurrentStage(Math.max(0, Math.min(projects.length - 1, index)));
      });
    };

    track.addEventListener("scroll", handleScroll, { passive: true });
    return () => track.removeEventListener("scroll", handleScroll);
  }, [arcadeEnabled]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      scrollToStage(currentStage - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      scrollToStage(currentStage + 1);
    }
  };

  return (
    <section
      id="projects"
      aria-labelledby="selected-projects-heading"
      className="portfolio-module portfolio-projects mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-12 sm:pb-20"
    >
      <ArcadeRoomBadge room="02" title="QUEST STAGE SELECT" />
      <Reveal>
        <div className="portfolio-projects-heading flex flex-col items-start gap-4 md:flex-row md:items-end md:justify-between md:gap-6">
          <div>
            <p className="arcade-mode-copy mb-3 font-pixel text-[11px] uppercase tracking-[0.22em] text-primary">
              LEVEL 02 · SELECT QUEST
            </p>
            <h2
              id="selected-projects-heading"
              className="text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              <span className="normal-mode-copy">Projects</span>
              <span className="arcade-mode-copy">Select quest</span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Websites, Android apps, and other software projects.
            </p>
          </div>
          <a
            href={GITHUB_REPOSITORIES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 border border-border bg-card px-4 text-sm font-medium transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            View all repositories on GitHub
            <ExternalLink className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </Reveal>

      {arcadeEnabled ? (
        <div className="arcade-stage-select-wrapper mt-8">
          {/* Stage HUD controls */}
          <div className="arcade-stage-hud flex flex-wrap items-center justify-between gap-3 border border-primary/40 bg-card/60 p-3 pixel-step-sm">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 animate-pulse bg-primary" />
              <span className="font-pixel text-xs font-bold uppercase tracking-widest text-primary">
                STAGE {String(currentStage + 1).padStart(2, "0")} /{" "}
                {String(projects.length).padStart(2, "0")}
              </span>
              <span className="hidden sm:inline font-pixel text-[11px] text-muted-foreground">
                // {projects[currentStage]?.title}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToStage(currentStage - 1)}
                disabled={currentStage === 0}
                aria-label="Previous stage"
                className="pixel-step-sm inline-flex h-9 items-center gap-1 border border-primary/50 bg-card px-3 font-pixel text-[9px] uppercase tracking-wider text-foreground transition-all hover:bg-primary hover:text-primary-foreground disabled:opacity-30 disabled:pointer-events-none"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> PREV
              </button>
              <button
                type="button"
                onClick={() => scrollToStage(currentStage + 1)}
                disabled={currentStage === projects.length - 1}
                aria-label="Next stage"
                className="pixel-step-sm inline-flex h-9 items-center gap-1 border border-primary/50 bg-card px-3 font-pixel text-[9px] uppercase tracking-wider text-foreground transition-all hover:bg-primary hover:text-primary-foreground disabled:opacity-30 disabled:pointer-events-none"
              >
                NEXT <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Horizontal stage track */}
          <div
            ref={trackRef}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            role="region"
            aria-label="Arcade stage track. Use left and right arrow keys to navigate stages."
            className="arcade-stage-track flex gap-5 overflow-x-auto py-4 px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            style={{
              scrollSnapType: "x mandatory",
              WebkitOverflowScrolling: "touch",
            }}
          >
            {projects.map((project, index) => (
              <div
                key={project.id}
                className={`arcade-stage-card shrink-0 transition-opacity duration-300 w-[84vw] max-w-[460px] ${
                  currentStage === index ? "opacity-100" : "opacity-75 hover:opacity-95"
                }`}
                style={{ scrollSnapAlign: "center" }}
              >
                <ProjectCard project={project} stageNumber={index + 1} />
              </div>
            ))}
          </div>

          {/* Stage dots indicator */}
          <div
            role="tablist"
            aria-label="Stage carousel navigation"
            className="arcade-stage-dots flex flex-wrap items-center justify-center gap-2 pt-2"
          >
            {projects.map((project, index) => (
              <button
                key={project.id}
                type="button"
                role="tab"
                aria-selected={currentStage === index}
                aria-label={`Jump to Stage ${index + 1}: ${project.title}`}
                onClick={() => scrollToStage(index)}
                className={`pixel-step-sm transition-all duration-200 h-2.5 ${
                  currentStage === index
                    ? "w-8 bg-primary shadow-[0_0_8px_var(--primary)]"
                    : "w-2.5 bg-muted-foreground/30 hover:bg-muted-foreground/60"
                }`}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="portfolio-project-grid mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
          {projects.map((project, index) => (
            <Reveal key={project.id} delay={(index % 2) * 80} className="h-full">
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
