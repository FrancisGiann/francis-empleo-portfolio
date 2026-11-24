// Francis 16-Bit RPG Player Sprite Renderer
// Uses the authentic 16-bit RPG trainer sprite sheet (with scaleX(-1) mirror for left direction)
// Includes procedural pixel matrix fallback for instantaneous loading resilience.

import trainerSpriteSheetUrl from "@/assets/arcade/trainer_spritesheet.png";

export type Direction = "down" | "up" | "left" | "right";

export interface SpriteFrameData {
  direction: Direction;
  frame: number; // 0: step1, 1: idle, 2: step2
}

// Global pre-loaded image instance in browser environment
export const spriteSheetImg: HTMLImageElement | null =
  typeof window !== "undefined" ? new Image() : null;
if (spriteSheetImg) {
  spriteSheetImg.src = trainerSpriteSheetUrl;
}

// Frame grid geometry in transparent spritesheet (896 x 1200, 3 columns x 4 rows)
const SHEET_W = 896;
const SHEET_H = 1200;
const COLS = 3;
const ROWS = 4;

export const FRAME_W = Math.round(SHEET_W / COLS);
export const FRAME_H = Math.round(SHEET_H / ROWS);

const ROW_MAP: Record<Direction, number> = {
  down: 0,
  up: 1,
  right: 2,
  left: 2, // Left mirrors row 2 via scale(-1, 1)
};

/**
 * Draws Francis's 16-bit character sprite onto target canvas context at (x, y)
 * @param ctx Target canvas 2D rendering context
 * @param x Top-left X coordinate in world space
 * @param y Top-left Y coordinate in world space
 * @param direction Direction facing: 'down' | 'up' | 'left' | 'right'
 * @param stepFrame 0: step1, 1: idle, 2: step2
 * @param _scale Kept for backwards compatibility
 * @param jumpOffset Optional vertical hop/jump displacement in pixels
 * @param customW Optional target width (default 48px - authentic Pokemon GBA chibi proportions)
 * @param customH Optional target height (default 64px - authentic Pokemon GBA chibi proportions)
 */
export function drawPlayerSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  direction: Direction,
  stepFrame: number,
  _scale: number = 2.5,
  jumpOffset: number = 0,
  customW: number = 48,
  customH: number = 64,
) {
  const col = Math.max(0, Math.min(2, Math.floor(stepFrame)));
  const row = ROW_MAP[direction] ?? 0;

  const targetW = customW;
  const targetH = customH;

  // Ground shadow beneath player stays grounded even when jumping
  ctx.save();
  const shadowAirborneFactor = Math.max(0.4, 1 - Math.abs(jumpOffset) / 30);
  ctx.fillStyle = `rgba(10, 8, 20, ${0.4 * shadowAirborneFactor})`;
  ctx.beginPath();
  const shadowW = targetW * 0.75 * shadowAirborneFactor;
  const shadowH = 10 * shadowAirborneFactor;
  const shadowX = x + targetW / 2;
  const shadowY = y + targetH - 4;
  ctx.ellipse(shadowX, shadowY, shadowW / 2, shadowH / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Subtle GBA head-bob: 1px lower during footstep contact
  const bobY = col === 0 || col === 2 ? 1 : 0;
  const drawBaseY = y + jumpOffset + bobY;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  (ctx as unknown as { webkitImageSmoothingEnabled?: boolean }).webkitImageSmoothingEnabled = false;
  (ctx as unknown as { mozImageSmoothingEnabled?: boolean }).mozImageSmoothingEnabled = false;

  if (spriteSheetImg && spriteSheetImg.complete && spriteSheetImg.naturalWidth > 0) {
    const sx = Math.floor((col * SHEET_W) / COLS);
    const sy = Math.floor((row * SHEET_H) / ROWS);
    const sw = Math.floor(((col + 1) * SHEET_W) / COLS) - sx;
    const sh = Math.floor(((row + 1) * SHEET_H) / ROWS) - sy;

    if (direction === "left") {
      // Mirror side-profile using scaleX(-1)
      ctx.translate(Math.floor(x + targetW / 2), 0);
      ctx.scale(-1, 1);
      ctx.drawImage(
        spriteSheetImg,
        sx,
        sy,
        sw,
        sh,
        -Math.floor(targetW / 2),
        Math.floor(drawBaseY),
        targetW,
        targetH,
      );
    } else {
      ctx.drawImage(
        spriteSheetImg,
        sx,
        sy,
        sw,
        sh,
        Math.floor(x),
        Math.floor(drawBaseY),
        targetW,
        targetH,
      );
    }
  } else {
    // Fallback simple silhouette if spritesheet is still decoding
    ctx.fillStyle = "#a78bfa";
    ctx.fillRect(Math.floor(x + 4), Math.floor(drawBaseY), targetW - 8, targetH);
  }

  ctx.restore();
}
