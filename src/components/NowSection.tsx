import { Reveal } from "@/components/Reveal";
import { ArcadeRoomBadge } from "@/components/ArcadeRoomBadge";
import { useKonami } from "@/hooks/use-konami";
import { nowItems } from "@/data/projects";
import { SECTION_SHELL_CLASS, SectionHeading } from "@/components/SectionHeading";

const QUEST_METAS = [
  {
    tag: "MAIN QUEST",
    status: "ACTIVE / IN PROGRESS",
    exp: "+500 EXP",
    reward: "Architecture Mastery",
  },
  {
    tag: "SIDE QUEST",
    status: "DEV IN PROGRESS",
    exp: "+400 EXP",
    reward: "Production Application",
  },
  { tag: "BOUNTY", status: "RESEARCH & RECON", exp: "+300 EXP", reward: "Technical Insights" },
];

/**
 * Compact "Now" section — what Francis is currently learning, building, reading.
 */
export function NowSection() {
  const { enabled: arcadeEnabled } = useKonami();

  return (
    <section
      id="now"
      aria-labelledby="now-heading"
      className={`portfolio-module portfolio-now ${SECTION_SHELL_CLASS}`}
    >
      <ArcadeRoomBadge room="04" title="ACTIVE QUEST BOARD" />
      <Reveal>
        <SectionHeading
          id="now-heading"
          eyebrow="Now"
          arcadeEyebrow="LEVEL 03 · NOW"
          title="What I'm up to"
          arcadeTitle="Quest log"
        />
      </Reveal>

      {arcadeEnabled ? (
        <Reveal delay={100}>
          <div className="arcade-quest-board mt-8 pixel-step border border-primary/50 bg-card p-5 sm:p-7 shadow-lg">
            {/* Quest Board Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-primary/30 pb-4">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5 animate-pulse bg-primary" />
                <span className="font-pixel text-xs font-bold uppercase tracking-widest text-primary">
                  GUILD NOTICE BOARD // ACTIVE OBJECTIVES
                </span>
              </div>
              <span className="font-pixel text-[10px] text-muted-foreground">
                {nowItems.length} / {nowItems.length} QUESTS ASSIGNED
              </span>
            </div>

            {/* Stacked Quest Entries */}
            <div className="mt-5 space-y-4">
              {nowItems.map((item, i) => {
                const meta = QUEST_METAS[i % QUEST_METAS.length];
                return (
                  <div
                    key={item.label}
                    className="arcade-quest-entry pixel-step-sm border border-border/80 bg-muted/30 p-4 transition-all hover:border-primary/60 hover:bg-primary/5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="border border-primary/40 bg-primary/10 px-2 py-0.5 font-pixel text-[9px] uppercase tracking-wider text-accent font-bold">
                          [{meta.tag}]
                        </span>
                        <span className="font-pixel text-xs font-semibold text-foreground uppercase tracking-wide">
                          {item.label}
                        </span>
                      </div>
                      <span className="flex items-center gap-1.5 font-pixel text-[9px] text-primary">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary animate-ping" />
                        {meta.status}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {item.text}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/40 font-pixel text-[9px] text-muted-foreground">
                      <span className="text-accent font-bold">REWARD: {meta.exp}</span>
                      <span>LOOT: {meta.reward}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quest Board Bottom Stamp */}
            <div className="mt-5 border-t border-primary/20 pt-3 flex flex-wrap items-center justify-between font-pixel text-[9px] text-muted-foreground">
              <span>AUTOSAVE ACTIVE // PROGRESS SYNCED</span>
              <span className="text-primary">ALL QUESTS CURRENT</span>
            </div>
          </div>
        </Reveal>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {nowItems.map((item, i) => (
            <Reveal key={item.label} delay={i * 100}>
              <div className="portfolio-now-card pixel-step-sm h-full border border-border bg-card p-5 transition-transform duration-200 hover:-translate-y-1">
                <p className="flex items-center gap-2 font-pixel text-[10px] uppercase tracking-[0.2em] text-primary">
                  <span className="inline-block h-2 w-2 bg-primary" aria-hidden />
                  <span className="normal-mode-copy">{item.label}</span>
                  <span className="arcade-mode-copy">Side quest</span>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
