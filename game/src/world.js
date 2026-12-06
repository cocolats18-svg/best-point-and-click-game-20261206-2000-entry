// The world: three scenes, their hotspots, Nell's walk, and the puzzle
// state. Every hotspot answers Look / Talk / Take / Use, and the story's
// puzzles chain through flags: code word, brass key, oil, crank, matches.
import {
  ARRIVE_DISTANCE,
  CANVAS_WIDTH,
  CODE_WORD,
  SCENE_CLIFF,
  SCENE_COTTAGE,
  SCENE_LAMP,
  VERB_GO,
  VERB_LOOK,
  VERB_OPEN,
  VERB_TAKE,
  VERB_TALK,
  VERB_USE,
  WALK_SPEED,
} from './config.js';

export const ITEM_OIL = 'oil';
export const ITEM_CRACKER = 'cracker';
export const ITEM_KEY = 'key';
export const ITEM_MATCHES = 'matches';
export const ITEM_CRANK = 'crank';

export const HOTSPOT_LOGBOOK = 'logbook';
export const HOTSPOT_DRAWER = 'drawer';
export const HOTSPOT_OILCAN = 'oilcan';
export const HOTSPOT_CRACKER = 'cracker';
export const HOTSPOT_MATCHES = 'matches';
export const HOTSPOT_DOOR = 'door';
export const HOTSPOT_GULL = 'gull';
export const HOTSPOT_CRANK = 'crank';
export const HOTSPOT_LAMPDOOR = 'lampdoor';
export const HOTSPOT_MECHANISM = 'mechanism';
export const HOTSPOT_LAMP = 'lamp';
export const HOTSPOT_STAIRS = 'stairs';
export const HOTSPOT_WINDOW = 'window';
export const HOTSPOT_FIREPLACE = 'fireplace';
export const HOTSPOT_SHIP = 'ship';
export const HOTSPOT_PATH = 'path';

/** Where Nell stands when she arrives to use a hotspot, and where she walks. */
function hotspot(id, label, rect, walkTo, verb, action) {
  return { id, label, rect, walkTo, verb, action, visible: () => true };
}

/** Build a fresh world: Nell in the cottage, nothing solved yet. */
export function createWorld() {
  return {
    scene: SCENE_COTTAGE,
    nell: { x: 640, y: 520, facing: 1, walking: false, targetX: null, bob: 0 },
    pendingAction: null, // hotspot to act on once Nell arrives
    flags: {
      readLogbook: false,
      drawerOpen: false,
      hasKey: false,
      lampRoomUnlocked: false,
      gullFed: false,
      crankTaken: false,
      mechanismOiled: false,
      mechanismWound: false,
      lampLit: false,
      won: false,
      lost: false,
    },
    gull: { x: 950, y: 430, mood: 'proud', hop: 0 },
    shipProgress: 0, // 0..1, the ship's approach to the rocks
    elapsed: 0,
    clicks: 0,
  };
}

/** The hotspots of a scene, with their current verbs and visibility. */
export function hotspotsForScene(world) {
  const flags = world.flags;
  if (world.scene === SCENE_COTTAGE) {
    return [
      hotspot(HOTSPOT_LOGBOOK, 'Logbook', { x: 300, y: 330, width: 130, height: 70 }, 400, VERB_LOOK, 'logbook'),
      hotspot(HOTSPOT_DRAWER, flags.drawerOpen ? 'Open drawer' : 'Locked drawer', { x: 520, y: 360, width: 110, height: 80 }, 575, flags.drawerOpen ? VERB_TAKE : VERB_OPEN, 'drawer'),
      hotspot(HOTSPOT_OILCAN, 'Oil can', { x: 700, y: 380, width: 80, height: 60 }, 740, VERB_TAKE, 'oilcan'),
      hotspot(HOTSPOT_CRACKER, 'Cracker', { x: 800, y: 400, width: 70, height: 40 }, 835, VERB_TAKE, 'cracker'),
      hotspot(HOTSPOT_MATCHES, 'Matches', { x: 180, y: 300, width: 70, height: 50 }, 215, VERB_TAKE, 'matches'),
      hotspot(HOTSPOT_FIREPLACE, 'Fireplace', { x: 60, y: 320, width: 110, height: 130 }, 150, VERB_LOOK, 'fireplace'),
      hotspot(HOTSPOT_WINDOW, 'Window', { x: 980, y: 180, width: 150, height: 130 }, 1055, VERB_LOOK, 'window'),
      hotspot(HOTSPOT_DOOR, 'Door to the cliff path', { x: 1130, y: 280, width: 100, height: 220 }, 1120, VERB_GO, 'door'),
    ].filter((spot) => spot.visible());
  }
  if (world.scene === SCENE_CLIFF) {
    const spots = [
      hotspot(HOTSPOT_GULL, 'Captain Beak', { x: 900, y: 330, width: 130, height: 140 }, 880, flags.gullFed ? VERB_TALK : VERB_TALK, 'gull'),
      hotspot(HOTSPOT_LAMPDOOR, flags.lampRoomUnlocked ? 'Lamp room door' : 'Locked lamp room door', { x: 185, y: 340, width: 80, height: 100 }, 250, flags.lampRoomUnlocked ? VERB_GO : VERB_OPEN, 'lampdoor'),
      hotspot(HOTSPOT_SHIP, 'The ship on the horizon', { x: 480, y: 350, width: 370, height: 80 }, 590, VERB_LOOK, 'ship'),
      hotspot(HOTSPOT_PATH, 'Path back to the cottage', { x: 60, y: 480, width: 140, height: 90 }, 120, VERB_GO, 'path'),
    ];
    if (flags.gullFed && !flags.crankTaken) {
      spots.push(hotspot(HOTSPOT_CRANK, 'Winding crank', { x: 830, y: 470, width: 90, height: 50 }, 875, VERB_TAKE, 'crank'));
    }
    return spots;
  }
  // Lamp room.
  return [
    hotspot(HOTSPOT_MECHANISM, 'Lamp mechanism', { x: 520, y: 300, width: 240, height: 200 }, 640, VERB_USE, 'mechanism'),
    hotspot(HOTSPOT_LAMP, 'The great lamp', { x: 560, y: 120, width: 160, height: 130 }, 640, VERB_LOOK, 'lamp'),
    hotspot(HOTSPOT_STAIRS, 'Stairs down to the cliff', { x: 80, y: 420, width: 140, height: 140 }, 150, VERB_GO, 'stairs'),
    hotspot(HOTSPOT_WINDOW, 'Lamp room window', { x: 1020, y: 150, width: 160, height: 150 }, 1100, VERB_LOOK, 'window'),
  ];
}

/** Tell Nell to walk to x; when she arrives, run the queued hotspot action. */
export function walkToHotspot(world, spot) {
  world.nell.targetX = spot.walkTo;
  world.nell.walking = true;
  world.pendingAction = spot;
}

/** Walk Nell toward a bare floor point (no action on arrival). */
export function walkToPoint(world, x) {
  world.nell.targetX = Math.max(60, Math.min(CANVAS_WIDTH - 60, x));
  world.nell.walking = true;
  world.pendingAction = null;
}

/**
 * Step the world: Nell's walk, the gull's idle hop, the ship's approach.
 * Returns the hotspot whose action fired this step, or null.
 */
export function stepWorld(world, dt, onAction) {
  world.elapsed += dt;
  const nell = world.nell;
  if (nell.walking && nell.targetX !== null) {
    const dx = nell.targetX - nell.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= Math.max(step, ARRIVE_DISTANCE)) {
      nell.x = nell.targetX;
      nell.walking = false;
      nell.targetX = null;
      nell.bob = 0;
      if (world.pendingAction) {
        const spot = world.pendingAction;
        world.pendingAction = null;
        if (onAction) onAction(spot);
        return spot;
      }
    } else {
      nell.x += Math.sign(dx) * step;
      nell.facing = Math.sign(dx);
      nell.bob += dt * 10;
    }
  }
  world.gull.hop += dt;
  if (!world.flags.won && !world.flags.lost) {
    world.shipProgress = Math.min(1, world.elapsed / 360);
    if (world.shipProgress >= 1) world.flags.lost = true;
  }
  return null;
}

/** The lamp room is reachable only with the brass key. */
export function canEnterLampRoom(world) {
  return world.flags.lampRoomUnlocked;
}

/** The code word from the logbook, once Nell has read it. */
export function knowsCodeWord(world) {
  return world.flags.readLogbook;
}

export { CODE_WORD };
