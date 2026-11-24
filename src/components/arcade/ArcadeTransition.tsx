import { useEffect, useRef } from "react";

interface ArcadeTransitionProps {
  isActive: boolean;
  direction: "entering" | "exiting";
  onMidpoint: () => void;
  onComplete: () => void;
}

export function ArcadeTransition({
  isActive,
  direction,
  onMidpoint,
  onComplete,
}: ArcadeTransitionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const midpointTriggeredRef = useRef(false);

  useEffect(() => {
    if (!isActive) {
      midpointTriggeredRef.current = false;
      return;
    }

    midpointTriggeredRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const startTime = performance.now();
    const DURATION = 700; // ms
    const MIDPOINT = 350; // ms

    const updateSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    updateSize();
    window.addEventListener("resize", updateSize);

    const render = (now: number) => {
      const elapsed = now - startTime;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const maxRadius = Math.hypot(w, h);

      ctx.clearRect(0, 0, w, h);

      // Trigger midpoint mode swap when screen is fully black
      if (elapsed >= MIDPOINT && !midpointTriggeredRef.current) {
        midpointTriggeredRef.current = true;
        onMidpoint();
      }

      if (elapsed < MIDPOINT) {
        // === CLOSING PHASE (0 -> 350ms) ===
        const phaseProgress = elapsed / MIDPOINT;

        // 1. Initial rapid encounter flash (0 - 120ms)
        if (elapsed < 120) {
          const flashCycle = Math.floor(elapsed / 30);
          if (flashCycle % 2 === 0) {
            ctx.fillStyle =
              direction === "entering" ? "rgba(255, 255, 255, 0.95)" : "rgba(20, 15, 35, 0.8)";
            ctx.fillRect(0, 0, w, h);
          }
        }

        // 2. Retro Diamond Iris + Pixel Block Curtain closing in (60ms -> 350ms)
        if (elapsed >= 60) {
          const closeP = (elapsed - 60) / (MIDPOINT - 60); // 0 to 1
          const easeClose = Math.min(1, Math.max(0, closeP * closeP)); // quadratic ease in
          const radius = maxRadius * (1 - easeClose);

          // Fill solid retro dark background
          ctx.fillStyle = "#0c0a1a";
          ctx.fillRect(0, 0, w, h);

          // Punch a diamond iris hole in center to reveal the receding view
          ctx.save();
          ctx.globalCompositeOperation = "destination-out";
          ctx.beginPath();
          ctx.moveTo(cx, cy - radius);
          ctx.lineTo(cx + radius, cy);
          ctx.lineTo(cx, cy + radius);
          ctx.lineTo(cx - radius, cy);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // Border ring around the diamond iris
          if (radius > 10) {
            ctx.strokeStyle = direction === "entering" ? "#a78bfa" : "#38bdf8";
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(cx, cy - radius);
            ctx.lineTo(cx + radius, cy);
            ctx.lineTo(cx, cy + radius);
            ctx.lineTo(cx - radius, cy);
            ctx.closePath();
            ctx.stroke();
          }

          // Horizontal pixel bars sweeping from sides
          const barCount = 12;
          const barH = Math.ceil(h / barCount);
          ctx.fillStyle = "#120e24";
          for (let i = 0; i < barCount; i++) {
            const barProgress = Math.min(1, closeP * 1.3);
            const barW = (w / 2) * barProgress;
            if (i % 2 === 0) {
              ctx.fillRect(0, i * barH, barW, barH);
              ctx.fillRect(w - barW, i * barH, barW, barH);
            }
          }
        }
      } else {
        // === OPENING PHASE (350ms -> 700ms) ===
        const openElapsed = elapsed - MIDPOINT;
        const openP = Math.min(1, openElapsed / (DURATION - MIDPOINT));
        // Exponential/ease-out expansion
        const easeOpen = 1 - Math.pow(1 - openP, 3);
        const radius = maxRadius * easeOpen;

        // Cover screen with dark backdrop
        ctx.fillStyle = "#0c0a1a";
        ctx.fillRect(0, 0, w, h);

        // Punch opening diamond iris hole to reveal newly mounted world
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.moveTo(cx, cy - radius);
        ctx.lineTo(cx + radius, cy);
        ctx.lineTo(cx, cy + radius);
        ctx.lineTo(cx - radius, cy);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Expanding neon diamond border
        if (openP < 0.95) {
          ctx.strokeStyle = direction === "entering" ? "#fbbf24" : "#a78bfa";
          ctx.lineWidth = Math.max(2, 8 * (1 - openP));
          ctx.beginPath();
          ctx.moveTo(cx, cy - radius);
          ctx.lineTo(cx + radius, cy);
          ctx.lineTo(cx, cy + radius);
          ctx.lineTo(cx - radius, cy);
          ctx.closePath();
          ctx.stroke();

          // Starburst / sparkle rays at corners of diamond
          if (openP < 0.6) {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            const rayLen = 20 * (1 - openP);
            ctx.strokeRect(cx - 2, cy - radius - rayLen, 4, rayLen);
            ctx.strokeRect(cx - 2, cy + radius, 4, rayLen);
            ctx.strokeRect(cx - radius - rayLen, cy - 2, rayLen, 4);
            ctx.strokeRect(cx + radius, cy - 2, rayLen, 4);
          }
        }
      }

      if (elapsed < DURATION) {
        animId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, w, h);
        onComplete();
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", updateSize);
    };
  }, [isActive, direction, onMidpoint, onComplete]);

  if (!isActive) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[9999] pointer-events-none h-screen w-screen [image-rendering:pixelated]"
      aria-hidden="true"
    />
  );
}
