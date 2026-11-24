import { Reveal } from "@/components/Reveal";
import { TechTag } from "@/components/TechTag";
import { ArcadeRoomBadge } from "@/components/ArcadeRoomBadge";
import { useKonami } from "@/hooks/use-konami";
import { profile, skillGroups } from "@/data/projects";
import { SECTION_SHELL_CLASS, SectionHeading } from "@/components/SectionHeading";

const STATS = [
  { name: "STR", full: "Code Architecture", val: 95 },
  { name: "DEX", full: "Frontend & UI/UX", val: 96 },
  { name: "INT", full: "Backend & Systems", val: 92 },
  { name: "CON", full: "Clean Code & Reliability", val: 94 },
  { name: "WIS", full: "Problem Solving", val: 95 },
  { name: "CHA", full: "Team Collaboration", val: 90 },
];

export function AboutSkills() {
  const { enabled: arcadeEnabled } = useKonami();
  const totalSkills = skillGroups.reduce((acc, g) => acc + g.skills.length, 0);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className={`portfolio-module portfolio-about ${SECTION_SHELL_CLASS}`}
    >
      <ArcadeRoomBadge room="03" title="CHARACTER SHEET & INVENTORY" />

      {arcadeEnabled ? (
        <div className="arcade-character-sheet-wrapper">
          <Reveal>
            <div className="border border-primary/50 bg-card/60 p-4 pixel-step-sm mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-pixel text-[11px] uppercase tracking-[0.22em] text-primary">
                  LEVEL 01 · STATUS SCREEN
                </p>
                <h2
                  id="about-heading"
                  className="font-pixel text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                >
                  PLAYER STATUS &amp; INVENTORY
                </h2>
              </div>
              <div className="flex items-center gap-2 border border-primary/40 bg-primary/10 px-3 py-1.5 font-pixel text-[10px] text-accent">
                <span className="inline-block h-2 w-2 animate-pulse bg-primary" />
                <span>ACTIVE CLASS: FULL-STACK DEV (LVL 99)</span>
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
            {/* Left Column: RPG Character Sheet */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <Reveal>
                <div className="arcade-status-card pixel-step border border-primary/50 bg-card p-5 shadow-lg">
                  <div className="flex items-center justify-between border-b border-primary/30 pb-3">
                    <span className="font-pixel text-xs font-bold uppercase tracking-widest text-primary">
                      STATUS // ATTRIBUTES
                    </span>
                    <span className="font-pixel text-[9px] text-muted-foreground">
                      HP: 100% · MP: 100%
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-pixel text-xs text-foreground font-semibold">
                        {profile.name}
                      </span>
                      <span className="font-pixel text-[10px] text-primary">RANK: S-CLASS</span>
                    </div>
                    <p className="text-xs text-muted-foreground font-mono">
                      CLASS: FULL-STACK ENGINEER // GUILD: MANILA
                    </p>
                  </div>

                  {/* Attribute Bars */}
                  <div className="mt-5 space-y-2.5">
                    {STATS.map((stat) => (
                      <div key={stat.name} className="space-y-1">
                        <div className="flex items-center justify-between font-pixel text-[9px]">
                          <span className="text-foreground">
                            <span className="text-primary font-bold">{stat.name}</span> //{" "}
                            {stat.full}
                          </span>
                          <span className="text-muted-foreground font-mono">{stat.val}/100</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden border border-border bg-muted/60 p-[1px]">
                          <div
                            className="h-full bg-primary transition-all duration-500"
                            style={{ width: `${stat.val}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Character Lore / Bio */}
                  <div className="mt-6 border-t border-border pt-4">
                    <span className="font-pixel text-[10px] uppercase tracking-wider text-primary block mb-2">
                      CHARACTER LORE // BIO
                    </span>
                    <div className="space-y-2 text-xs leading-relaxed text-muted-foreground">
                      {profile.longBio.split(/\n{2,}/).map((paragraph, i) => (
                        <p key={i}>{paragraph}</p>
                      ))}
                    </div>
                  </div>

                  {/* Active Buffs */}
                  <div className="mt-4 border-t border-border/60 pt-3 flex flex-wrap gap-1.5 font-pixel text-[8px]">
                    <span className="border border-primary/40 bg-primary/10 px-2 py-0.5 text-accent">
                      BUFF: FAST ITERATION
                    </span>
                    <span className="border border-primary/40 bg-primary/10 px-2 py-0.5 text-accent">
                      BUFF: PROBLEM SOLVER
                    </span>
                    <span className="border border-primary/40 bg-primary/10 px-2 py-0.5 text-accent">
                      BUFF: HIGH FOCUS
                    </span>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Right Column: RPG Inventory Grid */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <Reveal delay={100}>
                <div className="arcade-inventory-card pixel-step border border-primary/50 bg-card p-5 shadow-lg">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary/30 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="inline-block h-2 w-2 bg-primary" />
                      <span className="font-pixel text-xs font-bold uppercase tracking-widest text-primary">
                        INVENTORY // EQUIPPED SKILLS
                      </span>
                    </div>
                    <span className="font-pixel text-[10px] text-muted-foreground">
                      EQUIPPED: {totalSkills} / {totalSkills} SLOTS
                    </span>
                  </div>

                  <div className="mt-5 space-y-6">
                    {skillGroups.map((group, groupIdx) => (
                      <div key={group.label} className="space-y-2.5">
                        <div className="flex items-center justify-between font-pixel text-[10px] text-foreground">
                          <span className="flex items-center gap-1.5 text-primary">
                            <span className="text-muted-foreground">SLOT 0{groupIdx + 1} //</span>
                            <span className="font-bold">{group.label}</span>
                          </span>
                          <span className="text-[9px] text-muted-foreground font-mono">
                            {group.skills.length} ITEMS
                          </span>
                        </div>

                        {/* Inventory Slots Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                          {group.skills.map((skill, skillIdx) => (
                            <div
                              key={skill}
                              className="arcade-item-slot pixel-step-sm group flex flex-col justify-between border border-border bg-muted/40 p-2.5 transition-all hover:border-primary hover:bg-primary/10 hover:shadow-[0_0_8px_rgba(185,155,255,0.25)]"
                            >
                              <div className="flex items-center justify-between font-pixel text-[8px] text-muted-foreground">
                                <span>#{String(skillIdx + 1).padStart(2, "0")}</span>
                                <span className="h-1.5 w-1.5 rounded-full bg-primary/60 group-hover:bg-primary" />
                              </div>
                              <span className="mt-2 text-xs font-medium text-foreground group-hover:text-primary transition-colors">
                                {skill}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      ) : (
        <>
          <Reveal>
            <SectionHeading
              id="about-heading"
              eyebrow="About"
              arcadeEyebrow="LEVEL 01 · ABOUT"
              title="A bit about me"
              arcadeTitle="Player profile"
            />
            <div className="mt-5 space-y-3 leading-relaxed text-muted-foreground">
              {profile.longBio.split(/\n{2,}/).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </Reveal>

          <div className="portfolio-inventory-heading mt-10 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-pixel text-[10px] uppercase tracking-[0.2em] text-primary">
                <span className="normal-mode-copy">Skills &amp; tools</span>
                <span className="arcade-mode-copy">Inventory</span>
              </p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight">
                <span className="normal-mode-copy">What I work with</span>
                <span className="arcade-mode-copy">Skills equipped</span>
              </h3>
            </div>
            <p className="text-xs text-muted-foreground arcade-mode-copy">
              {skillGroups.length} skill groups
            </p>
          </div>

          <div className="portfolio-skill-grid portfolio-skill-panel mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {skillGroups.map((group, index) => (
              <Reveal
                key={group.label}
                delay={index * 80}
                className="portfolio-skill-grid-item h-full"
              >
                <article className="portfolio-skill-group pixel-step-sm h-full border border-border bg-card p-5">
                  <h4 className="font-pixel text-[10px] uppercase tracking-wider text-foreground">
                    {group.label}
                  </h4>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {group.skills.map((skill) => (
                      <TechTag key={skill} label={skill} />
                    ))}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
