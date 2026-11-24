// 16-Bit Pokemon GBA Overworld Map Renderer
// Renders the authentic 16-bit Pokemon GBA Town Map (1376x768 @ 2x = 2752x1536)
// Crisp pixel-sharp rendering, Zelda / Pokemon style floating POI beacons,
// Tech Forge chimney smoke puffs, glowing Crystal Obelisk motes, and ambient fireflies.

import rpgMapUrl from "@/assets/arcade/rpg_overworld_map.png";
import { WORLD_WIDTH, WORLD_HEIGHT, POINTS_OF_INTEREST, PointOfInterest } from "./arcadeWorldData";

// Pre-load map image immediately at module load in browser
export const mapImage: HTMLImageElement | null = typeof window !== "undefined" ? new Image() : null;
if (mapImage) {
  mapImage.src = rpgMapUrl;
}

export interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

export function createAmbientParticles(count: number = 60): AmbientParticle[] {
  const colors = ["#a78bfa", "#38bdf8", "#4ade80", "#fbbf24", "#f472b6", "#fed7aa"];
  const particles: AmbientParticle[] = [];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * WORLD_WIDTH,
      y: Math.random() * WORLD_HEIGHT,
      vx: (Math.random() - 0.5) * 0.35 + 0.1,
      vy: Math.random() * 0.35 + 0.08,
      size: Math.random() * 2.5 + 1.5,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: Math.random() * 0.5 + 0.25,
      life: Math.random() * 200,
      maxLife: 200 + Math.random() * 200,
    });
  }
  return particles;
}

export function updateAndDrawParticles(
  ctx: CanvasRenderingContext2D,
  particles: AmbientParticle[],
  time: number,
) {
  ctx.save();
  for (const p of particles) {
    p.x += p.vx + Math.sin(time * 0.002 + p.y * 0.01) * 0.2;
    p.y += p.vy;
    p.life++;

    if (p.x > WORLD_WIDTH) p.x = 0;
    if (p.y > WORLD_HEIGHT) p.y = 0;
    if (p.life > p.maxLife) {
      p.life = 0;
      p.x = Math.random() * WORLD_WIDTH;
      p.y = 0;
    }

    const currentAlpha = Math.sin((p.life / p.maxLife) * Math.PI) * p.alpha;
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, currentAlpha);
    ctx.fillRect(Math.floor(p.x), Math.floor(p.y), Math.ceil(p.size), Math.ceil(p.size));
  }
  ctx.restore();
}

/**
 * Main Overworld Render Function
 */
export function drawOverworld(
  ctx: CanvasRenderingContext2D,
  time: number,
  nearbyPoi: PointOfInterest | null,
  renderPlayer?: () => void,
  _playerY?: number,
) {
  // 1. Crisp pixel-sharp rendering of the authentic 16-bit Pokemon GBA overworld map image
  ctx.imageSmoothingEnabled = false;
  (ctx as unknown as { webkitImageSmoothingEnabled?: boolean }).webkitImageSmoothingEnabled = false;
  (ctx as unknown as { mozImageSmoothingEnabled?: boolean }).mozImageSmoothingEnabled = false;

  if (mapImage && mapImage.complete && mapImage.naturalWidth > 0) {
    ctx.drawImage(mapImage, 0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  } else {
    // Pokemon Emerald grass fallback during image decoding
    ctx.fillStyle = "#5ca038";
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  }

  // 2. Tech Forge Chimney Smoke Puffs (x: 2260, y: 160)
  drawForgeChimneySmoke(ctx, time);

  // 3. Crystal Obelisk Luminescent Glow & Motes (x: 2016, y: 928)
  drawCrystalObeliskGlow(ctx, time);

  // 4. Render player sprite if provided
  if (renderPlayer) {
    renderPlayer();
  }

  // 5. Floating Pokemon / Zelda style POI Beacons
  drawPOIBeacons(ctx, time, nearbyPoi);
}

/**
 * Animated pixel smoke puffs rising from the Tech Forge smokestack
 */
function drawForgeChimneySmoke(ctx: CanvasRenderingContext2D, time: number) {
  const chimneyX = 2240;
  const chimneyY = 160;

  ctx.save();
  for (let i = 0; i < 5; i++) {
    const cycle = (time * 0.0009 + i * 0.2) % 1.0;
    const px = chimneyX + Math.sin(cycle * 6 + i) * 16 - cycle * 24;
    const py = chimneyY - cycle * 80;
    const size = 6 + cycle * 18;
    const alpha = (1 - cycle) * 0.45;

    ctx.fillStyle = `rgba(210, 215, 230, ${alpha})`;
    ctx.beginPath();
    ctx.arc(px, py, size / 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Luminescent violet pulse and magical motes orbiting the Crystal Obelisk
 */
function drawCrystalObeliskGlow(ctx: CanvasRenderingContext2D, time: number) {
  const cx = 2016;
  const cy = 928;

  ctx.save();
  // Pulsing radiant aura
  const pulse = Math.sin(time * 0.003) * 0.15 + 0.35;
  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 70);
  grad.addColorStop(0, `rgba(168, 85, 247, ${pulse * 0.6})`);
  grad.addColorStop(0.5, `rgba(139, 92, 246, ${pulse * 0.3})`);
  grad.addColorStop(1, "rgba(139, 92, 246, 0)");

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 70, 0, Math.PI * 2);
  ctx.fill();

  // Magical motes orbiting the obelisk
  for (let i = 0; i < 4; i++) {
    const angle = time * 0.002 + (i * Math.PI) / 2;
    const dist = 32 + Math.sin(time * 0.004 + i) * 10;
    const mx = cx + Math.cos(angle) * dist;
    const my = cy - 20 + Math.sin(angle) * (dist * 0.6);
    const moteAlpha = Math.sin(time * 0.005 + i) * 0.3 + 0.6;

    ctx.fillStyle = `rgba(236, 72, 153, ${moteAlpha})`;
    ctx.fillRect(Math.floor(mx) - 2, Math.floor(my) - 2, 4, 4);
  }
  ctx.restore();
}

/**
 * Floating Zelda/Pokemon Style Quest Markers above POIs
 */
function drawPOIBeacons(
  ctx: CanvasRenderingContext2D,
  time: number,
  nearbyPoi: PointOfInterest | null,
) {
  for (const poi of POINTS_OF_INTEREST) {
    const isNearby = nearbyPoi?.id === poi.id;
    const floatY = Math.sin(time * 0.004 + poi.x * 0.01) * 6;
    const bx = poi.x;
    const by = poi.y - 70 + floatY;

    ctx.save();

    // Beacon ring on the ground
    const ringPulse = Math.sin(time * 0.005 + poi.y * 0.02) * 0.2 + 0.5;
    ctx.strokeStyle = isNearby ? poi.color : "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = isNearby ? 3 : 1.5;
    ctx.beginPath();
    ctx.ellipse(poi.x, poi.y + 12, 24, 10, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (isNearby) {
      ctx.fillStyle = `${poi.color}33`;
      ctx.fill();
    }

    // Floating Diamond Badge
    const size = isNearby ? 34 : 28;
    ctx.translate(bx, by);

    // Glowing diamond background
    ctx.rotate((45 * Math.PI) / 180);
    ctx.fillStyle = isNearby ? poi.color : "#1a162b";
    ctx.strokeStyle = isNearby ? "#ffffff" : poi.color;
    ctx.lineWidth = 2;
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.strokeRect(-size / 2, -size / 2, size, size);

    // Reset rotation for text/emoji
    ctx.rotate((-45 * Math.PI) / 180);
    ctx.font = `${isNearby ? 16 : 14}px 'Press Start 2P', monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(poi.icon, 0, 1);

    // If player is nearby, show prompt banner above badge
    if (isNearby) {
      ctx.font = "bold 11px monospace";
      const promptText = `[SPACE / A] ${poi.name.split("·")[0].trim()}`;
      const textW = ctx.measureText(promptText).width;

      ctx.fillStyle = "rgba(10, 8, 20, 0.92)";
      ctx.strokeStyle = poi.color;
      ctx.lineWidth = 1.5;
      const padX = 10;
      const padY = 4;
      ctx.fillRect(-textW / 2 - padX, -size - 22, textW + padX * 2, 20 + padY);
      ctx.strokeRect(-textW / 2 - padX, -size - 22, textW + padX * 2, 20 + padY);

      ctx.fillStyle = "#ffffff";
      ctx.fillText(promptText, 0, -size - 10);
    }

    ctx.restore();
  }
}
