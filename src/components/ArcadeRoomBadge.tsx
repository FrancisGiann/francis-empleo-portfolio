export function ArcadeRoomBadge({ room, title }: { room: string; title: string }) {
  return (
    <div className="arcade-room-badge arcade-mode-only mb-6" aria-hidden="true">
      <div className="inline-flex items-center gap-2 border border-primary/50 bg-card/90 px-3 py-1 font-pixel text-[10px] uppercase tracking-widest text-primary shadow-[0_0_12px_rgba(185,155,255,0.2)]">
        <span className="inline-block h-2 w-2 animate-pulse bg-primary" />
        <span className="text-primary font-bold">ROOM {room}</span>
        <span className="text-muted-foreground">//</span>
        <span className="text-foreground">{title}</span>
      </div>
    </div>
  );
}
