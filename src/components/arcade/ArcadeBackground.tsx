import { useEffect, useRef } from "react";

interface DustParticle {
  x: number; // 0..1 normalized
  y: number; // 0..1 normalized
  size: number; // px
  speed: number; // px per sec upward
  sway: number; // px amplitude
  swaySpeed: number; // rad/s
  phase: number;
  colorType: "amber" | "slate" | "magenta";
  alpha: number; // 0.08 .. 0.25
}

interface Star {
  x: number; // 0..1 normalized
  y: number; // 0..1 normalized (upper sky 0..0.66)
  size: number;
  isCross: boolean;
  baseAlpha: number;
  twinkleSpeed: number;
  phase: number;
}

/**
 * Authentic Retro Arcade Room & Synthwave Atmosphere
 * Features:
 * - Deep midnight cosmic sky with twinkling cross-stars and dot stars
 * - Retro neon magenta/purple perspective grid floor receding into the horizon
 * - Ambient drifting 8-bit motes
 * - Grounded cabinet base shadow
 * Strictly zero window scrollbars, pointer-events-none.
 */
export function ArcadeBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let isReduced = reducedMotionQuery.matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let isVisible = true;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // 55 Atmospheric Retro Stars (Cross sparkles + dot stars in the upper sky)
    const stars: Star[] = Array.from({ length: 55 }, (_, i) => ({
      x: Math.random(),
      y: Math.random() * 0.65, // Keep in the upper sky above the horizon
      size: i % 7 === 0 ? 3.5 : i % 3 === 0 ? 2 : 1.5,
      isCross: i % 7 === 0, // Cross sparkles
      baseAlpha: 0.25 + Math.random() * 0.55,
      twinkleSpeed: 0.8 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
    }));

    // 24 subtle 8-bit square motes
    const particles: DustParticle[] = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      size: i % 4 === 0 ? 3.5 : i % 3 === 0 ? 2.5 : 2,
      speed: 6 + Math.random() * 10,
      sway: 4 + Math.random() * 8,
      swaySpeed: 0.3 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      colorType: i % 3 === 0 ? "amber" : i % 3 === 1 ? "magenta" : "slate",
      alpha: 0.1 + Math.random() * 0.12,
    }));

    let lastTime = performance.now();
    let totalTime = 0;

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      totalTime += dt;

      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const horizonY = Math.round(height * 0.68);
      const floorHeight = height - horizonY;
      const cx = width / 2;

      // -------------------------------------------------------------
      // 1. Synthwave Horizon Ambient Glow
      // -------------------------------------------------------------
      const horizonGrad = ctx.createRadialGradient(cx, horizonY, 10, cx, horizonY, width * 0.55);
      horizonGrad.addColorStop(0, "rgba(217, 70, 239, 0.22)");
      horizonGrad.addColorStop(0.35, "rgba(168, 85, 247, 0.12)");
      horizonGrad.addColorStop(0.75, "rgba(99, 102, 241, 0.04)");
      horizonGrad.addColorStop(1, "transparent");
      ctx.fillStyle = horizonGrad;
      ctx.fillRect(0, horizonY - 120, width, floorHeight + 120);

      // -------------------------------------------------------------
      // 2. Stars & Cross Sparkles in Sky (y < horizonY)
      // -------------------------------------------------------------
      for (const s of stars) {
        const twinkle = isReduced
          ? 1
          : 0.65 + 0.35 * Math.sin(totalTime * s.twinkleSpeed + s.phase);
        const alpha = Math.min(1, s.baseAlpha * twinkle);
        const sx = Math.round(s.x * width);
        const sy = Math.round(s.y * height);
        const sz = s.size * dpr;

        ctx.fillStyle = `rgba(240, 243, 255, ${alpha})`;

        if (s.isCross) {
          // 4-point sparkle cross
          ctx.beginPath();
          ctx.moveTo(sx - sz * 1.5, sy);
          ctx.lineTo(sx + sz * 1.5, sy);
          ctx.moveTo(sx, sy - sz * 1.5);
          ctx.lineTo(sx, sy + sz * 1.5);
          ctx.strokeStyle = `rgba(244, 114, 182, ${alpha})`;
          ctx.lineWidth = Math.max(1, 1.2 * dpr);
          ctx.stroke();

          // Center bright dot
          ctx.beginPath();
          ctx.arc(sx, sy, sz * 0.45, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 1.2})`;
          ctx.fill();
        } else {
          // Soft dot star
          ctx.beginPath();
          ctx.arc(sx, sy, sz * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // -------------------------------------------------------------
      // 3. Retro Synthwave Perspective Grid Floor
      // -------------------------------------------------------------
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY, width, floorHeight);
      ctx.clip();

      // Perspective Radiating Lines from Vanishing Point (cx, horizonY)
      const lineCount = 28;
      for (let i = -lineCount / 2; i <= lineCount / 2; i++) {
        const targetX = cx + (i * width * 1.35) / (lineCount / 2);
        const distFromCenter = Math.abs(i) / (lineCount / 2);
        const alpha = 0.22 + (1 - distFromCenter) * 0.35;

        ctx.strokeStyle = `rgba(236, 72, 153, ${alpha})`;
        ctx.lineWidth = Math.max(1, (1 + (1 - distFromCenter) * 0.8) * dpr);
        ctx.beginPath();
        ctx.moveTo(cx, horizonY);
        ctx.lineTo(targetX, height);
        ctx.stroke();
      }

      // Horizontal Perspective Lines with Exponential Spacing
      const numHoriz = 12;
      for (let i = 1; i <= numHoriz; i++) {
        const t = Math.pow(i / numHoriz, 2.3);
        const hy = horizonY + t * floorHeight;
        const alpha = 0.15 + t * 0.45;

        ctx.strokeStyle = `rgba(217, 70, 239, ${alpha})`;
        ctx.lineWidth = Math.max(1, (0.8 + t * 1.2) * dpr);
        ctx.beginPath();
        ctx.moveTo(0, hy);
        ctx.lineTo(width, hy);
        ctx.stroke();
      }

      ctx.restore();

      // -------------------------------------------------------------
      // 4. Ambient Drifting Pixel Motes
      // -------------------------------------------------------------
      for (const p of particles) {
        if (!isReduced) {
          p.y -= (p.speed * dt) / (height / dpr);
          if (p.y < -0.05) {
            p.y = 1.05;
            p.x = Math.random();
          }
        }

        const swayOffset = isReduced
          ? 0
          : Math.sin(totalTime * p.swaySpeed + p.phase) * p.sway * dpr;
        const x = Math.round(p.x * width + swayOffset);
        const y = Math.round(p.y * height);
        const s = Math.round(p.size * dpr);

        if (p.colorType === "amber") {
          ctx.fillStyle = `rgba(245, 158, 11, ${p.alpha})`;
        } else if (p.colorType === "magenta") {
          ctx.fillStyle = `rgba(236, 72, 153, ${p.alpha})`;
        } else {
          ctx.fillStyle = `rgba(148, 163, 184, ${p.alpha})`;
        }

        ctx.fillRect(x, y, s, s);
      }

      if (isVisible && !isReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      isVisible = entry?.isIntersecting ?? true;
      if (isVisible && !isReduced) {
        lastTime = performance.now();
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(render);
      }
    });
    io.observe(canvas);

    const onMotionChange = (e: MediaQueryListEvent) => {
      isReduced = e.matches;
      if (isReduced) {
        cancelAnimationFrame(rafId);
        render(performance.now());
      } else {
        lastTime = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };
    reducedMotionQuery.addEventListener("change", onMotionChange);

    if (isReduced) {
      render(performance.now());
    } else {
      rafId = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      reducedMotionQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none"
      aria-hidden="true"
    >
      {/* Layer 1: Ambient Retro Sky Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at 50% 30%, #151833 0%, #0d0f22 50%, #06070e 100%)",
        }}
      />

      {/* Layer 2: Canvas Sky Stars, Horizon Glow & Synthwave Perspective Floor */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

      {/* Layer 3: Grounded Cabinet Base Floor Shadow (Desktop) */}
      <div className="hidden md:block absolute bottom-[2%] left-1/2 -translate-x-1/2 w-[680px] max-w-[80vw] h-[48px] rounded-[100%] bg-black/90 blur-xl pointer-events-none" />

      {/* Layer 4: Subtle Floor Vignette Edge */}
      <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-[#06070e] via-[#06070e]/50 to-transparent pointer-events-none" />
    </div>
  );
}
