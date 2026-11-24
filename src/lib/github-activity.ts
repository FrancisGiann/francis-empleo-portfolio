export interface GitHubContributionDay {
  date: string;
  count: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function fetchLastYearContributions(
  username: string,
  signal: AbortSignal,
): Promise<GitHubContributionDay[]> {
  const response = await fetch(
    `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last&client=portfolio-stats`,
    { signal },
  );
  if (!response.ok) throw new Error("GitHub activity is unavailable");

  const payload: unknown = await response.json();
  if (!isRecord(payload) || !Array.isArray(payload.contributions)) {
    throw new Error("GitHub activity returned an invalid response");
  }

  return payload.contributions.map((day): GitHubContributionDay => {
    if (
      !isRecord(day) ||
      typeof day.count !== "number" ||
      !Number.isInteger(day.count) ||
      day.count < 0 ||
      typeof day.date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(day.date)
    ) {
      throw new Error("GitHub activity returned an invalid contribution day");
    }
    return { date: day.date, count: day.count };
  });
}

export function githubContributionsQuery(username: string) {
  return {
    queryKey: ["github-contributions", username, "last"] as const,
    queryFn: ({ signal }: { signal: AbortSignal }) => fetchLastYearContributions(username, signal),
    staleTime: 60 * 60 * 1000,
    retry: 1,
  };
}

export function contributionCount(days: GitHubContributionDay[]) {
  return days.reduce((total, day) => total + day.count, 0);
}

export function contributionLevel(count: number) {
  if (count === 0) return 0;
  if (count < 3) return 1;
  if (count < 6) return 2;
  if (count < 10) return 3;
  return 4;
}
