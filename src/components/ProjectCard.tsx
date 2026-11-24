import { ArrowUpRight, ExternalLink } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { TechTag } from "@/components/TechTag";
import { ProjectShowcase } from "@/components/ProjectShowcase";
import type { Project } from "@/data/projects";

const actionClass =
  "inline-flex min-h-10 items-center gap-2 px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ProjectCard({ project, stageNumber }: { project: Project; stageNumber?: number }) {
  const statusLabel = project.statusLabel ?? (project.status === "wip" ? "WIP" : "Completed");
  return (
    <article className="portfolio-project-card project-card group flex h-full min-w-0 flex-col overflow-hidden border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      {stageNumber !== undefined && (
        <div className="arcade-stage-card-header flex items-center justify-between border-b border-border bg-primary/10 px-4 py-2 font-pixel text-[10px] uppercase tracking-wider text-primary">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 animate-pulse bg-primary" />
            <span className="font-bold">STAGE {String(stageNumber).padStart(2, "0")}</span>
          </div>
          <span className="text-[9px] text-muted-foreground">// MISSION READY</span>
        </div>
      )}
      <Link
        to="/projects/$projectId"
        params={{ projectId: project.id }}
        viewTransition={{ types: ["route"] }}
        aria-label={`View ${project.title} project details`}
        className="block overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <ProjectShowcase project={project} />
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {project.category ?? "Project"}
          </p>
          <span
            data-status={project.status}
            className={`project-status-badge inline-flex min-h-7 items-center border px-2.5 text-[11px] font-medium ${
              project.status === "wip"
                ? "border-wip/50 bg-wip/15 text-foreground"
                : "border-border bg-muted/50 text-muted-foreground"
            }`}
          >
            {statusLabel}
          </span>
        </div>

        <h3 className="mt-3 text-xl font-semibold tracking-tight">
          <Link
            to="/projects/$projectId"
            params={{ projectId: project.id }}
            viewTransition={{ types: ["route"] }}
            className="rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">
          {project.cardSummary}
        </p>
        <p className="mt-3 border-l-2 border-primary/50 pl-3 text-sm leading-relaxed text-foreground/85">
          <span className="font-semibold">My work:</span> {project.contribution}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.tech.slice(0, 4).map((technology) => (
            <TechTag key={technology} label={technology} />
          ))}
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-1 pt-5">
          <Link
            to="/projects/$projectId"
            params={{ projectId: project.id }}
            viewTransition={{ types: ["route"] }}
            className={`${actionClass} pl-0 text-primary hover:text-foreground`}
          >
            <span className="normal-mode-copy">Details</span>
            <span className="arcade-mode-copy">Open stage</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
          {project.external?.demo ? (
            <a
              href={project.external.demo}
              target="_blank"
              rel="noopener noreferrer"
              className={`${actionClass} text-muted-foreground hover:text-primary`}
            >
              Live site <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          ) : null}
          {project.external?.repo ? (
            <a
              href={project.external.repo}
              target="_blank"
              rel="noopener noreferrer"
              className={`${actionClass} text-muted-foreground hover:text-primary`}
            >
              GitHub <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
