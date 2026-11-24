import { projects } from "@/data/projects";

export interface ArcadeGame {
  id: string;
  title: string;
  category: string;
  statusLabel: string;
  description: string;
  cardSummary: string;
  contribution: string;
  features: string[];
  tags: string[];
  img: string;
  fallbackImg: string;
  demoUrl?: string;
  repositoryUrl?: string;
  primaryUrl?: string;
  primaryLabel?: string;
}

export const ARCADE_GAMES: ArcadeGame[] = projects.map((project) => {
  const demoUrl = project.external?.demo;
  const repositoryUrl = project.external?.repo;
  const primaryUrl = demoUrl ?? repositoryUrl;
  const showcaseImage =
    project.showcaseImage ?? project.showcaseScreen ?? project.screenshots[0]?.src ?? "";
  const fallbackImage = project.showcaseScreen ?? project.screenshots[0]?.src ?? showcaseImage;

  return {
    id: project.id,
    title: project.title,
    category: project.category ?? "Project",
    statusLabel: project.statusLabel ?? (project.status === "live" ? "Completed" : "In progress"),
    description: project.description,
    cardSummary: project.cardSummary,
    contribution: project.contribution,
    features: project.features,
    tags: project.tech,
    img: showcaseImage,
    fallbackImg: fallbackImage,
    demoUrl,
    repositoryUrl,
    primaryUrl,
    primaryLabel: demoUrl ? "OPEN LIVE SITE" : repositoryUrl ? "OPEN REPOSITORY" : undefined,
  };
});

export const HEATMAP_COLORS = ["#161a26", "#1e3a2f", "#2d6a4f", "#40916c", "#52b788"];
