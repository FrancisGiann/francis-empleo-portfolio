import { useEffect, useRef, useState, useCallback } from "react";
import { drawPlayerSprite, Direction } from "./playerSprite";
import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  TILE_SIZE,
  SPAWN_POSITION,
  isTileWalkable,
  getNearbyPOI,
  getPoiAtTile,
  getCurrentZoneName,
  COLLISION_BOXES,
  OVERWORLD_MAP,
  MAP_COLS,
  MAP_ROWS,
  PointOfInterest,
  POINTS_OF_INTEREST,
} from "./arcadeWorldData";
import {
  drawOverworld,
  createAmbientParticles,
  updateAndDrawParticles,
  AmbientParticle,
} from "./mapRenderer";
import { arcadeAudio } from "./arcadeAudio";

interface ArcadeGameWorldProps {
  onOpenPOI: (poi: PointOfInterest) => void;
  onZoneChange: (zoneName: string) => void;
  virtualDirection: { x: number; y: number } | null;
  virtualSprint: boolean;
  virtualInteractTrigger: number; // incremented whenever on-screen (A) is tapped
  onTeleportRef?: (fn: (poiId: string) => void) => void;
  isModalOpen: boolean;
}

export function ArcadeGameWorld({
  onOpenPOI,
  onZoneChange,
  virtualDirection,
  virtualSprint,
  virtualInteractTrigger,
  onTeleportRef,
  isModalOpen,
}: ArcadeGameWorldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Authentic Pokemon GBA Grid Player State
  // Player moves in discrete 1-block increments (TILE_SIZE per tile)
  const initialTileX = Math.round(SPAWN_POSITION.x / TILE_SIZE);
  const initialTileY = Math.round(SPAWN_POSITION.y / TILE_SIZE);
  const halfTile = Math.round(TILE_SIZE / 2);

  const playerRef = useRef({
    tileX: initialTileX,
    tileY: initialTileY,
    x: initialTileX * TILE_SIZE + halfTile,
    y: initialTileY * TILE_SIZE + halfTile,
    direction: "down" as Direction,
    isMoving: false, // true while stepping from current tile to target tile
    fromTileX: initialTileX,
    fromTileY: initialTileY,
    targetTileX: initialTileX,
    targetTileY: initialTileY,
    stepProgress: 0, // 0.0 to 1.0 during a 1-block step
    walkFrame: 1, // 0: left step, 1: idle, 2: right step
    stepFoot: false, // alternates true/false for authentic step animation
  });

  // Camera coordinates (top-left of viewport in world space)
  const cameraRef = useRef({
    x: SPAWN_POSITION.x - 300,
    y: SPAWN_POSITION.y - 250,
  });

  const keysRef = useRef<{ [key: string]: boolean }>({});
  const nearbyPoiRef = useRef<PointOfInterest | null>(null);
  const particlesRef = useRef<AmbientParticle[]>(createAmbientParticles(70));
  const debugModeRef = useRef(false);
  const lastInteractTriggerRef = useRef(virtualInteractTrigger);
  const hopStartTimeRef = useRef(performance.now());
  const lastBumpTimeRef = useRef(0);

  // Helper: Get POI in front of player (or current standing tile)
  const getFacingOrCurrentPOI = useCallback((): PointOfInterest | null => {
    const player = playerRef.current;
    let dx = 0;
    let dy = 0;
    if (player.direction === "up") dy = -1;
    else if (player.direction === "down") dy = 1;
    else if (player.direction === "left") dx = -1;
    else if (player.direction === "right") dx = 1;

    // 1. Check tile in front
    const facingPOI = getPoiAtTile(player.tileX + dx, player.tileY + dy);
    if (facingPOI) return facingPOI;

    // 2. Check tile standing on
    const currentTilePOI = getPoiAtTile(player.tileX, player.tileY);
    if (currentTilePOI) return currentTilePOI;

    // 3. Proximity check in front
    const facingWorldX = (player.tileX + dx) * TILE_SIZE + halfTile;
    const facingWorldY = (player.tileY + dy) * TILE_SIZE + halfTile;
    const frontPOI = getNearbyPOI(facingWorldX, facingWorldY);
    if (frontPOI) return frontPOI;

    // 4. Proximity check current position
    return getNearbyPOI(player.x, player.y);
  }, [halfTile]);

  // Expose teleport function to parent
  const teleportToPoi = useCallback(
    (poiId: string) => {
      const poi = POINTS_OF_INTEREST.find((p) => p.id === poiId);
      if (!poi) return;
      arcadeAudio.playTeleport();
      hopStartTimeRef.current = performance.now();

      const tx = Math.round(poi.teleportPos.x / TILE_SIZE);
      const ty = Math.round(poi.teleportPos.y / TILE_SIZE);

      playerRef.current.tileX = tx;
      playerRef.current.tileY = ty;
      playerRef.current.fromTileX = tx;
      playerRef.current.fromTileY = ty;
      playerRef.current.targetTileX = tx;
      playerRef.current.targetTileY = ty;
      playerRef.current.x = tx * TILE_SIZE + halfTile;
      playerRef.current.y = ty * TILE_SIZE + halfTile;
      playerRef.current.isMoving = false;
      playerRef.current.stepProgress = 0;
      playerRef.current.walkFrame = 1;
      playerRef.current.direction = "down";

      onOpenPOI(poi);
    },
    [onOpenPOI, halfTile],
  );

  useEffect(() => {
    if (onTeleportRef) {
      onTeleportRef(teleportToPoi);
    }
  }, [onTeleportRef, teleportToPoi]);

  // Handle virtual interact trigger from mobile button
  useEffect(() => {
    if (virtualInteractTrigger !== lastInteractTriggerRef.current) {
      lastInteractTriggerRef.current = virtualInteractTrigger;
      if (!isModalOpen) {
        const poi = getFacingOrCurrentPOI();
        if (poi) {
          arcadeAudio.playInteract();
          onOpenPOI(poi);
        }
      }
    }
  }, [virtualInteractTrigger, isModalOpen, onOpenPOI, getFacingOrCurrentPOI]);

  // Keyboard Listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement)?.isContentEditable
      ) {
        return;
      }

      // Toggle debug overlay with backtick key
      if (e.code === "Backquote" || e.key === "`") {
        debugModeRef.current = !debugModeRef.current;
        return;
      }

      if (e.code) keysRef.current[e.code] = true;
      if (e.key) keysRef.current[e.key] = true;

      // Interaction key: Space, Enter, or KeyE
      if (
        e.code === "Space" ||
        e.code === "KeyE" ||
        e.code === "Enter" ||
        e.key === " " ||
        e.key === "e" ||
        e.key === "E" ||
        e.key === "Enter"
      ) {
        const poi = getFacingOrCurrentPOI();
        if (poi) {
          e.preventDefault();
          arcadeAudio.playInteract();
          onOpenPOI(poi);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code) keysRef.current[e.code] = false;
      if (e.key) keysRef.current[e.key] = false;
    };

    const onBlur = () => {
      keysRef.current = {};
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [isModalOpen, onOpenPOI, getFacingOrCurrentPOI]);

  // Main Canvas Game Loop with Pokemon GBA Grid Stepping
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let lastTime = performance.now();
    let lastZone = "";

    const updateCanvasSize = () => {
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      const width = canvas.parentElement?.clientWidth || window.innerWidth;
      const height = canvas.parentElement?.clientHeight || window.innerHeight;

      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };

    updateCanvasSize();
    window.addEventListener("resize", updateCanvasSize);

    const loop = (currentTime: number) => {
      animationFrameId = requestAnimationFrame(loop);

      const deltaTime = Math.min(0.1, (currentTime - lastTime) / 1000);
      lastTime = currentTime;

      const dpr = Math.max(1, window.devicePixelRatio || 1);
      const width = canvas.parentElement?.clientWidth || window.innerWidth;
      const height = canvas.parentElement?.clientHeight || window.innerHeight;

      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      // Handheld Adventure Game Camera Zoom (authentic GBA perspective - relaxed mobile zoom for crisp rendering)
      const isMobile = width < 640;
      const gameScale = isMobile ? 1.05 : 1.25;
      const viewportWidth = width / gameScale;
      const viewportHeight = height / gameScale;

      // -----------------------------------------------------------------------
      // 1. Strict 4-Directional Pokemon GBA Input (Up, Down, Left, Right)
      // -----------------------------------------------------------------------
      let reqDir: Direction | null = null;
      let reqDx = 0;
      let reqDy = 0;

      if (!isModalOpen) {
        const keys = keysRef.current;
        if (keys["ArrowUp"] || keys["KeyW"] || keys["w"] || keys["W"]) {
          reqDir = "up";
          reqDx = 0;
          reqDy = -1;
        } else if (keys["ArrowDown"] || keys["KeyS"] || keys["s"] || keys["S"]) {
          reqDir = "down";
          reqDx = 0;
          reqDy = 1;
        } else if (keys["ArrowLeft"] || keys["KeyA"] || keys["a"] || keys["A"]) {
          reqDir = "left";
          reqDx = -1;
          reqDy = 0;
        } else if (keys["ArrowRight"] || keys["KeyD"] || keys["d"] || keys["D"]) {
          reqDir = "right";
          reqDx = 1;
          reqDy = 0;
        }

        // Virtual mobile D-pad input (strictly cardinal)
        if (virtualDirection && (virtualDirection.x !== 0 || virtualDirection.y !== 0)) {
          if (Math.abs(virtualDirection.x) > Math.abs(virtualDirection.y)) {
            if (virtualDirection.x > 0.25) {
              reqDir = "right";
              reqDx = 1;
              reqDy = 0;
            } else if (virtualDirection.x < -0.25) {
              reqDir = "left";
              reqDx = -1;
              reqDy = 0;
            }
          } else {
            if (virtualDirection.y > 0.25) {
              reqDir = "down";
              reqDx = 0;
              reqDy = 1;
            } else if (virtualDirection.y < -0.25) {
              reqDir = "up";
              reqDx = 0;
              reqDy = -1;
            }
          }
        }
      }

      const isSprinting =
        !isModalOpen &&
        (keysRef.current["ShiftLeft"] || keysRef.current["ShiftRight"] || virtualSprint);

      // Authentic Pokemon GBA Step Timings:
      // Normal walk: 280ms per block (relaxed, deliberate Pokemon GBA stride)
      // Running shoes sprint (B held): 160ms per block
      const stepDuration = isSprinting ? 160 : 280;
      const player = playerRef.current;

      const triggerBumpSound = () => {
        if (currentTime - lastBumpTimeRef.current > 250) {
          lastBumpTimeRef.current = currentTime;
          arcadeAudio.playBump();
        }
      };

      // -----------------------------------------------------------------------
      // 2. Discrete 1-Block Grid Step State Machine
      // -----------------------------------------------------------------------
      if (player.isMoving) {
        // Player is currently stepping from (fromTileX, fromTileY) to (targetTileX, targetTileY)
        player.stepProgress += (deltaTime * 1000) / stepDuration;

        if (player.stepProgress < 1.0) {
          const p = player.stepProgress;
          player.x =
            (player.fromTileX + (player.targetTileX - player.fromTileX) * p) * TILE_SIZE + halfTile;
          player.y =
            (player.fromTileY + (player.targetTileY - player.fromTileY) * p) * TILE_SIZE + halfTile;

          // Authentic 3-frame Pokemon walk cycle:
          // 0% - 25%: idle/pass frame (1)
          // 25% - 75%: foot extended (0 or 2 depending on stepFoot)
          // 75% - 100%: returning to idle (1)
          if (p < 0.22 || p > 0.78) {
            player.walkFrame = 1;
          } else {
            player.walkFrame = player.stepFoot ? 0 : 2;
          }
        } else {
          // Arrived cleanly on destination block!
          player.tileX = player.targetTileX;
          player.tileY = player.targetTileY;
          player.x = player.tileX * TILE_SIZE + halfTile;
          player.y = player.tileY * TILE_SIZE + halfTile;
          player.stepProgress = 0;
          player.stepFoot = !player.stepFoot; // alternate foot for next step

          // Check if direction input is STILL active to seamlessly chain the next block step
          if (reqDir && (reqDx !== 0 || reqDy !== 0)) {
            player.direction = reqDir;
            const nextTileX = player.tileX + reqDx;
            const nextTileY = player.tileY + reqDy;

            if (isTileWalkable(nextTileX, nextTileY)) {
              // Seamless continuous walk to next block
              player.fromTileX = player.tileX;
              player.fromTileY = player.tileY;
              player.targetTileX = nextTileX;
              player.targetTileY = nextTileY;
              player.isMoving = true;
              arcadeAudio.playStep();
            } else {
              // Bump into solid obstacle
              player.isMoving = false;
              player.walkFrame = 1;
              triggerBumpSound();
            }
          } else {
            // Reached destination tile with no keys held: snap to idle
            player.isMoving = false;
            player.walkFrame = 1;
          }
        }
      } else {
        // Player is idle on a block
        if (reqDir && (reqDx !== 0 || reqDy !== 0)) {
          // Face the requested direction immediately
          player.direction = reqDir;

          const targetTileX = player.tileX + reqDx;
          const targetTileY = player.tileY + reqDy;

          if (isTileWalkable(targetTileX, targetTileY)) {
            // Begin stepping to adjacent 1-block target
            player.isMoving = true;
            player.fromTileX = player.tileX;
            player.fromTileY = player.tileY;
            player.targetTileX = targetTileX;
            player.targetTileY = targetTileY;
            player.stepProgress = 0;
            arcadeAudio.playStep();
          } else {
            // Bump into obstacle
            player.walkFrame = 1;
            triggerBumpSound();
          }
        } else {
          player.walkFrame = 1;
        }
      }

      // Check nearby POI
      const nearby = getFacingOrCurrentPOI();
      nearbyPoiRef.current = nearby;

      // Update Zone Name for HUD
      const zoneName = getCurrentZoneName(player.x, player.y);
      if (zoneName !== lastZone) {
        lastZone = zoneName;
        onZoneChange(zoneName);
      }

      // -----------------------------------------------------------------------
      // 3. Smooth Camera Tracking
      // -----------------------------------------------------------------------
      const maxCamX = Math.max(0, WORLD_WIDTH - viewportWidth);
      const maxCamY = Math.max(0, WORLD_HEIGHT - viewportHeight);
      const targetCamX =
        WORLD_WIDTH < viewportWidth
          ? (WORLD_WIDTH - viewportWidth) / 2
          : Math.max(0, Math.min(maxCamX, player.x - viewportWidth / 2));
      const targetCamY =
        WORLD_HEIGHT < viewportHeight
          ? (WORLD_HEIGHT - viewportHeight) / 2
          : Math.max(0, Math.min(maxCamY, player.y - viewportHeight / 2));

      const cam = cameraRef.current;
      cam.x += (targetCamX - cam.x) * 0.14;
      cam.y += (targetCamY - cam.y) * 0.14;

      // -----------------------------------------------------------------------
      // 4. Render World & Sprites
      // -----------------------------------------------------------------------
      ctx.save();
      ctx.scale(dpr * gameScale, dpr * gameScale);
      ctx.imageSmoothingEnabled = false;
      (ctx as unknown as { webkitImageSmoothingEnabled?: boolean }).webkitImageSmoothingEnabled =
        false;
      (ctx as unknown as { mozImageSmoothingEnabled?: boolean }).mozImageSmoothingEnabled = false;

      // Clear Screen
      ctx.fillStyle = "#0c0a1a";
      ctx.fillRect(0, 0, viewportWidth, viewportHeight);

      // Translate context to camera position with integer pixel snapping
      ctx.save();
      ctx.translate(-Math.round(cam.x), -Math.round(cam.y));

      // Draw Francis's player character sprite
      // Hop displacement for spawn / teleport landing
      const hopElapsed = (currentTime - hopStartTimeRef.current) / 1000;
      let jumpOffset = 0;
      if (hopElapsed < 0.35) {
        jumpOffset = -Math.sin((hopElapsed / 0.35) * Math.PI) * 16;
      }

      // Draw player sprite centered on current tile position (authentic Pokemon GBA chibi dimensions)
      const spriteW = 48;
      const spriteH = 64;
      const drawX = player.x - spriteW / 2;
      const drawY = player.y - spriteH + 24;

      // Draw entire overworld map with Y-depth sorted entities including player!
      drawOverworld(
        ctx,
        currentTime,
        nearby,
        () => {
          drawPlayerSprite(
            ctx,
            drawX,
            drawY,
            player.direction,
            player.walkFrame,
            2.5,
            jumpOffset,
            spriteW,
            spriteH,
          );
        },
        player.y,
      );

      // Draw ambient floating particles (fireflies, leaves, mystic orbs)
      updateAndDrawParticles(ctx, particlesRef.current, currentTime);

      // DEBUG OVERLAY: toggle with backtick (`) key
      if (debugModeRef.current) {
        ctx.save();
        // Draw blocked tiles as red outlines
        ctx.strokeStyle = "rgba(239, 68, 68, 0.4)";
        ctx.lineWidth = 1;
        for (let r = 0; r < MAP_ROWS; r++) {
          for (let c = 0; c < MAP_COLS; c++) {
            if (!isTileWalkable(c, r)) {
              ctx.strokeRect(c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE);
            }
          }
        }

        // Draw current player tile in cyan
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.strokeRect(player.tileX * TILE_SIZE, player.tileY * TILE_SIZE, TILE_SIZE, TILE_SIZE);

        // Draw target tile in yellow if stepping
        if (player.isMoving) {
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2;
          ctx.strokeRect(
            player.targetTileX * TILE_SIZE,
            player.targetTileY * TILE_SIZE,
            TILE_SIZE,
            TILE_SIZE,
          );
        }

        // World coords & Tile info
        ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
        ctx.fillRect(Math.round(cam.x) + 8, Math.round(cam.y) + 8, 230, 26);
        ctx.fillStyle = "#00ff64";
        ctx.font = "bold 11px monospace";
        ctx.fillText(
          `TILE:[${player.tileX},${player.tileY}] PX:[${Math.round(player.x)},${Math.round(player.y)}]`,
          Math.round(cam.x) + 14,
          Math.round(cam.y) + 25,
        );
        ctx.restore();
      }

      ctx.restore(); // restore from camera translation

      // Scanline / CRT Vignette overlay for retro immersion
      ctx.fillStyle = "rgba(10, 8, 20, 0.08)";
      for (let y = 0; y < viewportHeight; y += 4) {
        ctx.fillRect(0, y, viewportWidth, 1);
      }

      ctx.restore(); // restore from dpr
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", updateCanvasSize);
    };
  }, [virtualDirection, virtualSprint, isModalOpen, onZoneChange, getFacingOrCurrentPOI, halfTile]);

  return (
    <div className="relative h-full w-full overflow-hidden select-none touch-none">
      <canvas
        ref={canvasRef}
        className="block h-full w-full pixelated-canvas [image-rendering:pixelated] [image-rendering:-moz-crisp-edges] [image-rendering:crisp-edges]"
        style={{
          imageRendering: "pixelated",
        }}
        tabIndex={0}
      />
    </div>
  );
}
