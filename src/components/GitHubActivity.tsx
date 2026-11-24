import { GitHubCalendar } from "react-github-calendar";
import type { Activity } from "react-github-calendar";
import { Reveal } from "@/components/Reveal";
import { ArcadeRoomBadge } from "@/components/ArcadeRoomBadge";
import { useKonami } from "@/hooks/use-konami";
import { useTheme } from "@/hooks/use-theme";
import { useIsMobile } from "@/hooks/use-mobile";
import { profile } from "@/data/projects";
import { SECTION_SHELL_CLASS, SectionHeading } from "@/components/SectionHeading";

const calendarTheme = {
  light: ["#ebedf0", "#c7c9ff", "#8f88f0", "#6a5fec", "#4F46E5"],
  dark: ["#1c1e24", "#3b3157", "#5b4a8f", "#8267d6", "#A78BFA"],
};

const MOBILE_WINDOW_DAYS = 182;

function trimRecentActivity(data: Activity[]) {
  const endDate = data.at(-1)?.date;
  if (!endDate) return data;

  const start = new Date(`${endDate}T00:00:00Z`);
  start.setUTCDate(start.getUTCDate() - (MOBILE_WINDOW_DAYS - 1));
  const startDate = start.toISOString().slice(0, 10);

  return data.filter(({ date }) => date >= startDate && date <= endDate);
}

export function GitHubActivity() {
  const { theme, mounted } = useTheme();
  const { enabled: arcadeEnabled } = useKonami();
  const isMobile = useIsMobile();
  const calendarSize = isMobile
    ? { blockSize: 8, blockMargin: 2, fontSize: 11 }
    : { blockSize: 10, blockMargin: 2, fontSize: 12 };

  const calendarContent = mounted ? (
    <GitHubCalendar
      username={profile.githubUsername}
      colorScheme={theme}
      theme={calendarTheme}
      className="github-calendar"
      {...calendarSize}
      {...(isMobile ? { transformData: trimRecentActivity } : {})}
      labels={{
        totalCount: isMobile
          ? "{{count}} contributions in the last 6 months"
          : "{{count}} contributions in the last year",
      }}
    />
  ) : null;

  return (
    <section
      id="github-activity"
      aria-labelledby="github-heading"
      className={`portfolio-module portfolio-activity ${SECTION_SHELL_CLASS}`}
    >
      <ArcadeRoomBadge room="05" title="EXP ARCHIVE TERMINAL" />
      <Reveal>
        <SectionHeading
          id="github-heading"
          eyebrow="GitHub"
          arcadeEyebrow="LEVEL 04 · ACTIVITY"
          title="Activity"
          arcadeTitle="Contribution archive"
        />
        <p className="mt-3 text-muted-foreground">
          Live contribution graph from{" "}
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            @{profile.githubUsername}
          </a>
        </p>
      </Reveal>

      <Reveal delay={120}>
        {arcadeEnabled ? (
          <div className="arcade-terminal-frame mt-8 pixel-step border-2 border-primary/60 bg-card shadow-[0_0_20px_rgba(185,155,255,0.2)]">
            {/* Terminal Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary/40 bg-primary/10 px-4 py-2 font-pixel text-[10px] uppercase text-primary">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 animate-pulse bg-primary" />
                <span className="font-bold">TERMINAL V4.1 // GITHUB EXP MATRIX</span>
              </div>
              <div className="flex items-center gap-3 text-[9px] text-muted-foreground">
                <span className="text-accent">[STATUS: ONLINE]</span>
                <span className="hidden sm:inline">[SYNC: 100%]</span>
              </div>
            </div>

            {/* EXP / Rank Dashboard Bar */}
            <div className="border-b border-border/80 bg-muted/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-pixel text-[9px] uppercase tracking-wider text-muted-foreground block">
                    PLAYER RANK &amp; LEVEL
                  </span>
                  <div className="flex items-center gap-2 mt-0.5 font-pixel">
                    <span className="text-sm font-bold text-primary">LVL 42 DEVELOPER</span>
                    <span className="text-xs text-accent border border-accent/40 bg-accent/10 px-2 py-0.5">
                      RANK: S-CLASS
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-pixel text-[9px] uppercase tracking-wider text-muted-foreground block">
                    TOTAL EXPERIENCE
                  </span>
                  <span className="font-pixel text-sm font-bold text-foreground font-mono">
                    1,420+ EXP
                  </span>
                </div>
              </div>

              {/* Progress bar to next rank */}
              <div className="mt-3 space-y-1">
                <div className="flex items-center justify-between font-pixel text-[8px] text-muted-foreground">
                  <span>EXP TO NEXT RANK (LVL 43)</span>
                  <span>84% PROGRESS</span>
                </div>
                <div className="h-2 w-full overflow-hidden border border-primary/30 bg-muted p-[1px]">
                  <div className="h-full w-[84%] bg-primary shadow-[0_0_8px_var(--primary)]" />
                </div>
              </div>
            </div>

            {/* Calendar inside terminal viewport */}
            <div className="portfolio-activity-calendar p-3 sm:p-5 flex min-w-0 justify-center overflow-x-auto">
              {calendarContent}
            </div>

            {/* Terminal Footer */}
            <div className="border-t border-border/60 bg-muted/20 px-4 py-2 font-pixel text-[9px] text-muted-foreground flex items-center justify-between">
              <span>&gt; SYSTEM READY // ALL COMMITS RECORDED TO GITHUB</span>
              <span className="text-primary hidden sm:inline">STREAK MULTIPLIER: 1.5x</span>
            </div>
          </div>
        ) : (
          <div className="portfolio-activity-calendar mx-auto mt-8 w-full max-w-full border border-border bg-card p-2 sm:p-4">
            <div className="flex min-w-0 justify-center">{calendarContent}</div>
          </div>
        )}
      </Reveal>
    </section>
  );
}
