import arcadeHall from "@/assets/arcade/arcade-hall.webp";

/** Neon arcade hall atmosphere with slow, reduced-motion-aware ambient lighting. */
export function ArcadeBackground() {
  return (
    <div
      className="absolute inset-0 z-0 select-none overflow-hidden bg-[#070912] pointer-events-none"
      aria-hidden="true"
    >
      {/* Color fallback remains visible if the photo cannot be decoded. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 16% 48%, rgba(8, 145, 178, 0.24), transparent 36%), radial-gradient(ellipse at 86% 42%, rgba(168, 45, 118, 0.2), transparent 38%), #070912",
        }}
      />

      <img
        src={arcadeHall}
        alt=""
        draggable={false}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover object-[18%_center] md:object-center"
      />

      <div className="arcade-background__glow arcade-background__glow--cyan" />
      <div className="arcade-background__glow arcade-background__glow--violet" />
      <div className="arcade-background__mote arcade-background__mote--one" />
      <div className="arcade-background__mote arcade-background__mote--two" />
      <div className="arcade-background__mote arcade-background__mote--three" />
      <div className="arcade-background__mote arcade-background__mote--four" />

      {/* Keep cabinet lights visible at the edges while giving the UI a quiet center. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(4, 6, 15, 0.58) 0%, rgba(4, 6, 15, 0.14) 28%, rgba(4, 6, 15, 0.24) 66%, rgba(4, 6, 15, 0.72) 100%), radial-gradient(ellipse at 50% 46%, rgba(5, 7, 17, 0.62) 0%, rgba(5, 7, 17, 0.38) 42%, rgba(5, 7, 17, 0.12) 78%)",
        }}
      />
    </div>
  );
}
