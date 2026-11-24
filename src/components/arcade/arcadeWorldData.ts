// Path-First Pokemon GBA Overworld Engine Data & Discrete Tile Matrix
// Calibrated for the 16-Bit Pokemon GBA Town Map (1376x768 @ 2x = 2752x1536)
// Map Dimensions: 43 Columns x 24 Rows, 64x64px per tile

export interface PointOfInterest {
  id: "about" | "projects" | "skills" | "now" | "github" | "contact";
  name: string;
  tagline: string;
  roomCode: string;
  x: number;
  y: number;
  tileX: number;
  tileY: number;
  interactRadius: number;
  icon: string;
  color: string;
  teleportPos: { x: number; y: number };
}

export interface CollisionBox {
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
}

export const MAP_COLS = 43;
export const MAP_ROWS = 24;
export const TILE_SIZE = 64;

export const WORLD_WIDTH = MAP_COLS * TILE_SIZE; // 2752
export const WORLD_HEIGHT = MAP_ROWS * TILE_SIZE; // 1536

// Spawn position: on path outside Francis's Studio (Tile 7, 11)
export const SPAWN_POSITION = {
  x: 7 * TILE_SIZE + 32, // 480
  y: 11 * TILE_SIZE + 32, // 736
};

// ---------------------------------------------------------------------------
// Discrete Tile Symbols:
// '.' = Walkway / Dirt path (WALKABLE)
// 'P' = Cobblestone plaza (WALKABLE)
// 'B' = Timber / stone bridge across river (WALKABLE)
// 'D' = Doorway / entrance tile (WALKABLE & INTERACTABLE)
// 'S' = Signpost / Bulletin board / Mailbox (INTERACTABLE)
// 'O' = Crystal Obelisk dais (INTERACTABLE)
// '#' = Blocked obstacle: dense trees, river, walls, roofs, fences (BLOCKED)
// ---------------------------------------------------------------------------
export const OVERWORLD_MAP: string[] = [
  "###########################################", // 00 — north border
  "###########################################", // 01 — north border
  "###########################################", // 02 — north border
  "###########################################", // 03 — north border
  "###########################################", // 04 — north border
  "###########################################", // 05 — north forest & roofs
  "###########################################", // 06 — roofs & trees
  "######################DD#######..D....#####", // 07 — guild doors at cols 22-23, forge door/anvil at col 33
  "######################..#######........####", // 08 — guild stoop, forge yard
  "#######D########.........######........####", // 09 — studio door at col 7, guild path, forge yard
  "#######..#######.........########..########", // 10 — studio stoop, north path
  "#######..#######..PPPSSSPPPP..........#####", // 11 — studio yard path (spawn 7,11), plaza bulletin at cols 21-23
  "##.........BBBBB..PPPPPPPPPP.......########", // 12 — west dirt road cols 2-10, bridge cols 11-15, plaza cobblestones cols 18-27, east dirt
  "##.........BBBBB..###PPPPPPP.......########", // 13 — bridge cols 11-15, conical pine at cols 18-20 (#), plaza cols 21-27
  "################..###PPP####....###########", // 14 — bridge exit cols 16-17, conical pine at cols 18-20 (#)
  "################..##.....###..OOO##########", // 15 — south thoroughfare cols 16-17, crystal obelisk at cols 30-32
  "################.......#####...############", // 16 — path connecting south thoroughfare cols 16-22
  "###################..#######..#############", // 17 — south road cols 19-20
  "###################..#######..#############", // 18 — south road cols 19-20
  "###################..#######..#############", // 19 — south road cols 19-20
  "###################...S.D.##..#############", // 20 — courier mailbox (col 22) & courier door (col 24)
  "###################...........#############", // 21 — courier walkway cols 19-29
  "###########################################", // 22 — south border
  "###########################################", // 23 — south border
];

export const WALKABLE_TILES = new Set([".", "P", "B", "D", "O", "S"]);

/**
 * Pure O(1) deterministic walkability lookup.
 * Returns true strictly if tile is on the walkable grid.
 */
export function isTileWalkable(tx: number, ty: number): boolean {
  if (tx < 0 || tx >= MAP_COLS || ty < 0 || ty >= MAP_ROWS) {
    return false;
  }
  const symbol = OVERWORLD_MAP[ty]?.charAt(tx);
  return WALKABLE_TILES.has(symbol);
}

export const POINTS_OF_INTEREST: PointOfInterest[] = [
  {
    id: "about",
    name: "Francis's Studio · About & Résumé",
    tagline: "Craftsman Cottage · Biography, Experience & CV",
    roomCode: "01",
    x: 7 * TILE_SIZE + 32, // 480
    y: 9 * TILE_SIZE + 32, // 608
    tileX: 7,
    tileY: 9,
    interactRadius: 100,
    icon: "🏠",
    color: "#a78bfa",
    teleportPos: { x: 7 * TILE_SIZE + 32, y: 10 * TILE_SIZE + 32 },
  },
  {
    id: "projects",
    name: "The Web Pavilion · Featured Projects",
    tagline: "Grand Guild Hall · Web & Android Projects",
    roomCode: "02",
    x: 22 * TILE_SIZE + 32, // 1440
    y: 7 * TILE_SIZE + 32, // 480
    tileX: 22,
    tileY: 7,
    interactRadius: 110,
    icon: "🏰",
    color: "#ef4444",
    teleportPos: { x: 22 * TILE_SIZE + 32, y: 8 * TILE_SIZE + 32 },
  },
  {
    id: "skills",
    name: "The Tech Forge · Skills & Inventory",
    tagline: "Code Smithy · Languages, Frameworks & Tools",
    roomCode: "03",
    x: 33 * TILE_SIZE + 32, // 2144
    y: 7 * TILE_SIZE + 32, // 480
    tileX: 33,
    tileY: 7,
    interactRadius: 110,
    icon: "⚒️",
    color: "#38bdf8",
    teleportPos: { x: 33 * TILE_SIZE + 32, y: 8 * TILE_SIZE + 32 },
  },
  {
    id: "now",
    name: "Town Bulletin · Active Quests",
    tagline: "Central Plaza Notice Board · Current Focus & Reading",
    roomCode: "04",
    x: 22 * TILE_SIZE + 32, // 1440
    y: 11 * TILE_SIZE + 32, // 736
    tileX: 22,
    tileY: 11,
    interactRadius: 100,
    icon: "📜",
    color: "#fbbf24",
    teleportPos: { x: 22 * TILE_SIZE + 32, y: 12 * TILE_SIZE + 32 },
  },
  {
    id: "github",
    name: "Crystal Archive · GitHub Activity",
    tagline: "Luminescent Obelisk · Contribution Matrix & Code History",
    roomCode: "05",
    x: 31 * TILE_SIZE + 32, // 2016
    y: 15 * TILE_SIZE + 32, // 992
    tileX: 31,
    tileY: 15,
    interactRadius: 120,
    icon: "🔮",
    color: "#a855f7",
    teleportPos: { x: 30 * TILE_SIZE + 32, y: 15 * TILE_SIZE + 32 },
  },
  {
    id: "contact",
    name: "Courier Post · Contact Transmitter",
    tagline: "Postal Cottage · Contact Station & Transmit Message",
    roomCode: "06",
    x: 22 * TILE_SIZE + 32, // 1440
    y: 20 * TILE_SIZE + 32, // 1312
    tileX: 22,
    tileY: 20,
    interactRadius: 100,
    icon: "📬",
    color: "#f472b6",
    teleportPos: { x: 22 * TILE_SIZE + 32, y: 21 * TILE_SIZE + 32 },
  },
];

// Maintained for backward compatibility and debug overlay
export const COLLISION_BOXES: CollisionBox[] = [];

/** Check if player is near any POI within interactRadius */
export function getNearbyPOI(px: number, py: number): PointOfInterest | null {
  let closest: PointOfInterest | null = null;
  let minDist = Infinity;

  for (const poi of POINTS_OF_INTEREST) {
    const dx = px - poi.x;
    const dy = py - poi.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist <= poi.interactRadius && dist < minDist) {
      minDist = dist;
      closest = poi;
    }
  }

  return closest;
}

/** Check if tile (tx, ty) or facing tile matches a POI */
export function getPoiAtTile(tx: number, ty: number): PointOfInterest | null {
  for (const poi of POINTS_OF_INTEREST) {
    if (poi.tileX === tx && poi.tileY === ty) {
      return poi;
    }
    // Studio door: (7, 9)
    if (poi.id === "about" && tx === 7 && ty === 9) {
      return poi;
    }
    // Match bulletin adjacent tiles in plaza (21..23, 11)
    if (poi.id === "now" && tx >= 21 && tx <= 23 && ty === 11) {
      return poi;
    }
    // Match obelisk dais tiles (30..32, 15)
    if (poi.id === "github" && tx >= 30 && tx <= 32 && ty === 15) {
      return poi;
    }
    // Match postal mailbox at (22, 20) or courier door at (24, 20)
    if (poi.id === "contact" && (tx === 22 || tx === 23 || tx === 24) && ty === 20) {
      return poi;
    }
    // Match web pavilion double doors at (22, 7) and (23, 7)
    if (poi.id === "projects" && (tx === 22 || tx === 23) && ty === 7) {
      return poi;
    }
    // Match tech forge anvil at (33, 7)
    if (poi.id === "skills" && tx === 33 && ty === 7) {
      return poi;
    }
  }
  return null;
}

/** Get current zone name for HUD based on player world coordinates */
export function getCurrentZoneName(px: number, py: number): string {
  // Francis's Studio Grounds (West)
  if (px < 704) {
    return "FRANCIS'S STUDIO GROUNDS";
  }
  // River Valley & Stone Bridge (cols 11-15: 704-1024, rows 12-14: 768-960)
  if (px >= 704 && px <= 1024 && py >= 768 && py <= 960) {
    return "RIVER BRIDGE CROSSING";
  }
  // The Web Pavilion (North-Center, cols 16-26: 1024-1700, rows 0-9: py < 640)
  if (px >= 1024 && px <= 1700 && py < 640) {
    return "THE WEB PAVILION";
  }
  // Code Smithy & Tech Forge (Northeast, cols 27-42: px > 1700, rows 0-9: py < 640)
  if (px > 1700 && py < 640) {
    return "THE CODE SMITHY & FORGE";
  }
  // Postal Courier District (South, cols 16-28: px >= 1024 && px <= 1800, rows 17-23: py >= 1088)
  if (px >= 1024 && px <= 1800 && py >= 1088) {
    return "COURIER POST DISTRICT";
  }
  // Crystal Archive & Shore (East/Southeast, cols 28+: px >= 1792, rows 13-17: py >= 832)
  if (px >= 1792 && py >= 832) {
    return "CRYSTAL ARCHIVE & SHORE";
  }
  // Central Town Commons (Plaza)
  return "CENTRAL TOWN COMMONS";
}
