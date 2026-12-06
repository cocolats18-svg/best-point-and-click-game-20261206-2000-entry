// The Lighthouse Keeper's Last Letter — bootstrap, game loop and the
// click-to-walk rules. Wires input, world, dialogue, inventory, audio and
// rendering together; the puzzle answers live in runHotspotAction.
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  CODE_WORD,
  INVENTORY_BAR,
  INVENTORY_SLOT,
  SCENE_CLIFF,
  SCENE_COTTAGE,
  SCENE_LAMP,
  SCREEN_END,
  SCREEN_LOST,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SHIP_TIME_LIMIT,
} from './config.js';
import { createInput, endFrameInput, pointInRect, takeClick, wasKeyPressed } from './input.js';
import { createWorld, hotspotsForScene, stepWorld, walkToHotspot, walkToPoint } from './world.js';
import { ITEM_CRACKER, ITEM_CRANK, ITEM_KEY, ITEM_MATCHES, ITEM_OIL } from './world.js';
import { createDialogue, isDialogueShowing, pressDialogue, say, sayMany, stepDialogue } from './dialogue.js';
import { addItem, createInventory, removeItem, selectItem, selectItemByIndex } from './inventory.js';
import { drawFrame } from './render.js';
import {
  createAudio,
  ensureAudio,
  playClunk,
  playGull,
  playLampLit,
  playLost,
  playOpen,
  playPickup,
  playStep,
  playWin,
  startMusic,
  stopMusic,
  toggleMute,
} from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

/** The whole game state in one object, so shots.js can stage it directly. */
export function createGame() {
  return {
    screen: SCREEN_TITLE,
    world: createWorld(),
    dialogue: createDialogue(),
    inventory: createInventory(),
    audio: createAudio(),
    input: createInput(canvas),
    hovered: null,
    hoverOverride: null,
    paused: false,
    score: 0,
    timeText: '0:00',
    shotMode: null,
  };
}

const game = createGame();

function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Score: a full purse for a quick, careful keeper, less for dawdling. */
function computeScore(gameState) {
  const world = gameState.world;
  const timePenalty = Math.floor(world.elapsed) * 2;
  const clickPenalty = world.clicks * 3;
  return Math.max(100, 1000 - timePenalty - clickPenalty);
}

function openGame(gameState) {
  gameState.screen = SCREEN_PLAY;
  sayMany(gameState.dialogue, [
    { speaker: 'Nell', text: 'The great lamp is out — and the ship is due before dawn. The keeper\u2019s last letter says the lamp-room code word is in the logbook.' },
    { speaker: 'Nell', text: 'First: read the logbook, find the key, and get this lamp burning again.' },
  ]);
}

/** The win: lamp lit, beam out, ship safe, end screen with score and time. */
function winGame(gameState) {
  const world = gameState.world;
  world.flags.won = true;
  world.flags.lampLit = true;
  gameState.score = computeScore(gameState);
  gameState.timeText = formatTime(world.elapsed);
  gameState.screen = SCREEN_END;
  playLampLit(gameState.audio);
  playWin(gameState.audio);
  stopMusic(gameState.audio);
  say(gameState.dialogue, 'Nell', 'We did it, Captain Beak. The ship is safe — and the letter is finally read.');
}

function loseGame(gameState) {
  gameState.world.flags.lost = true;
  gameState.screen = SCREEN_LOST;
  playLost(gameState.audio);
  stopMusic(gameState.audio);
}

function restartGame(gameState) {
  const fresh = createGame();
  gameState.screen = SCREEN_PLAY;
  gameState.world = fresh.world;
  gameState.dialogue = fresh.dialogue;
  gameState.inventory = fresh.inventory;
  gameState.paused = false;
  gameState.score = 0;
  gameState.timeText = '0:00';
  ensureAudio(gameState.audio);
  startMusic(gameState.audio);
  openGame(gameState);
}

/**
 * What happens when Nell arrives at a hotspot. `usedItem` is the selected
 * inventory item, or null for a plain click. Every branch answers at once:
 * a line of dialogue, a sound, an item, a scene change — never silence.
 */
export function runHotspotAction(gameState, spot, usedItem) {
  const world = gameState.world;
  const dialogue = gameState.dialogue;
  const inventory = gameState.inventory;
  const audio = gameState.audio;
  const flags = world.flags;

  // Using an inventory item on a hotspot.
  if (usedItem) {
    if (spot.id === 'gull' && usedItem === ITEM_CRACKER) {
      removeItem(inventory, ITEM_CRACKER);
      flags.gullFed = true;
      world.gull.mood = 'friendly';
      playGull(audio);
      playPickup(audio);
      sayMany(dialogue, [
        { speaker: 'Captain Beak', text: 'CAW! A cracker! Oh, you clever little keeper. A trade, then — the crank I borrowed. It\u2019s yours.' },
        { speaker: 'Nell', text: 'He dropped the winding crank on the path. Finally — the mechanism can turn again.' },
      ]);
      return;
    }
    if (spot.id === 'lampdoor' && usedItem === ITEM_KEY) {
      flags.lampRoomUnlocked = true;
      playOpen(audio);
      say(dialogue, 'Nell', 'The brass key turns. The lamp room door swings open — the stairs wind up into the dark.');
      return;
    }
    if (spot.id === 'mechanism' && usedItem === ITEM_OIL) {
      if (flags.mechanismOiled) {
        say(dialogue, 'Nell', 'The mechanism is already slick with oil. No more needed.');
        return;
      }
      flags.mechanismOiled = true;
      playClunk(audio);
      say(dialogue, 'Nell', 'Oil sinks into the old gears. They turn smooth as butter now.');
      return;
    }
    if (spot.id === 'mechanism' && usedItem === ITEM_CRANK) {
      if (!flags.mechanismOiled) {
        say(dialogue, 'Nell', 'The gears grind dry — oil first, or the crank will only chew them up.');
        return;
      }
      if (flags.mechanismWound) {
        say(dialogue, 'Nell', 'Already wound tight. The mechanism hums, ready.');
        return;
      }
      flags.mechanismWound = true;
      removeItem(inventory, ITEM_CRANK);
      playClunk(audio);
      say(dialogue, 'Nell', 'The crank turns, the weights rise, the lens begins its slow turn. One thing left: a flame.');
      return;
    }
    if (spot.id === 'lamp' && usedItem === ITEM_MATCHES) {
      if (!flags.mechanismOiled || !flags.mechanismWound) {
        say(dialogue, 'Nell', 'Not yet — the lamp needs oil in the gears and the crank wound first, or the flame will gutter out.');
        return;
      }
      removeItem(inventory, ITEM_MATCHES);
      winGame(gameState);
      return;
    }
    say(dialogue, 'Nell', `That does nothing here. The ${spot.label.toLowerCase()} has no use for it.`);
    return;
  }

  // Plain clicks, one branch per hotspot.
  switch (spot.action) {
    case 'logbook': {
      if (!flags.readLogbook) {
        flags.readLogbook = true;
        playOpen(audio);
        sayMany(dialogue, [
          { speaker: 'Logbook', text: `“…the lamp-room code word is ${CODE_WORD}. Tell it to no one but the sea. — Keeper Aldous”` },
          { speaker: 'Nell', text: `${CODE_WORD}. The drawer key must be hidden somewhere the code word opens.` },
        ]);
      } else {
        say(dialogue, 'Logbook', `“…the lamp-room code word is ${CODE_WORD}. Tell it to no one but the sea.”`);
      }
      break;
    }
    case 'drawer': {
      if (!flags.drawerOpen) {
        if (!flags.readLogbook) {
          say(dialogue, 'Nell', 'Locked tight. The keeper never locked a drawer without a reason — the logbook might say why.');
        } else {
          flags.drawerOpen = true;
          flags.hasKey = true;
          addItem(inventory, ITEM_KEY);
          playOpen(audio);
          playPickup(audio);
          sayMany(dialogue, [
            { speaker: 'Nell', text: `The drawer clicks open at the word ${CODE_WORD}. Inside: a brass key, heavy and warm.` },
            { speaker: 'Nell', text: 'Brass key — it must fit the lamp room door on the cliff.' },
          ]);
        }
      } else {
        say(dialogue, 'Nell', 'Empty now, except for dust and the smell of old paper.');
      }
      break;
    }
    case 'oilcan': {
      if (addItem(inventory, ITEM_OIL)) {
        playPickup(audio);
        say(dialogue, 'Nell', 'Lamp oil, thick and dark. The mechanism drinks this stuff.');
      } else {
        say(dialogue, 'Nell', 'Already carrying the oil can.');
      }
      break;
    }
    case 'cracker': {
      if (addItem(inventory, ITEM_CRACKER)) {
        playPickup(audio);
        say(dialogue, 'Nell', 'A dry sea biscuit. The gull on the cliff would trade the world for one.');
      } else {
        say(dialogue, 'Nell', 'Already carrying the cracker.');
      }
      break;
    }
    case 'matches': {
      if (addItem(inventory, ITEM_MATCHES)) {
        playPickup(audio);
        say(dialogue, 'Nell', 'A box of matches, dry as bone. One spark is all the lamp needs.');
      } else {
        say(dialogue, 'Nell', 'Already carrying the matches.');
      }
      break;
    }
    case 'crank': {
      if (flags.gullFed && !flags.crankTaken) {
        flags.crankTaken = true;
        addItem(inventory, ITEM_CRANK);
        playPickup(audio);
        say(dialogue, 'Nell', 'The winding crank, rescued from a gull\u2019s hoard. The lamp room is waiting.');
      }
      break;
    }
    case 'gull': {
      playGull(audio);
      if (!flags.gullFed) {
        sayMany(dialogue, [
          { speaker: 'Captain Beak', text: 'CAW. The lamp is out, little keeper, and the ship is coming. I watched the old keeper wind it a hundred times.' },
          { speaker: 'Captain Beak', text: 'I might remember where the crank went… for a cracker. Gulls never forget a cracker.' },
        ]);
      } else if (!flags.crankTaken) {
        say(dialogue, 'Captain Beak', 'CAW! The crank is right there on the path, where I dropped it. Take it, keeper — the ship won\u2019t wait.');
      } else {
        say(dialogue, 'Captain Beak', 'CAW! The lamp, keeper! Wind it, light it, and I\u2019ll tell the sea you did it.');
      }
      break;
    }
    case 'lampdoor': {
      if (flags.lampRoomUnlocked) {
        world.scene = SCENE_LAMP;
        world.nell.x = 200;
        world.nell.y = 520;
        playOpen(audio);
        say(dialogue, 'Nell', 'Up the winding stairs — the lamp room smells of brass and cold sea air.');
      } else if (flags.hasKey) {
        say(dialogue, 'Nell', 'Locked. The brass key from the drawer should fit — select it in the inventory, then click the door.');
      } else {
        say(dialogue, 'Nell', 'Locked fast. The keeper\u2019s key is somewhere in the cottage, I\u2019m sure of it.');
      }
      break;
    }
    case 'door': {
      world.scene = SCENE_CLIFF;
      world.nell.x = 180;
      world.nell.y = 520;
      playOpen(audio);
      say(dialogue, 'Nell', 'Rain on the cliff path, and the sea growling below. Captain Beak is on his post, as always.');
      break;
    }
    case 'path': {
      world.scene = SCENE_COTTAGE;
      world.nell.x = 1100;
      world.nell.y = 520;
      say(dialogue, 'Nell', 'Back inside, out of the rain. The cottage smells of woodsmoke and old paper.');
      break;
    }
    case 'stairs': {
      world.scene = SCENE_CLIFF;
      world.nell.x = 300;
      world.nell.y = 520;
      say(dialogue, 'Nell', 'Down to the cliff path. The ship is closer now — I can see its lights.');
      break;
    }
    case 'mechanism': {
      if (!flags.mechanismOiled) {
        say(dialogue, 'Nell', 'The mechanism is dry as old bones. It needs oil before anything else will turn.');
      } else if (!flags.mechanismWound) {
        say(dialogue, 'Nell', 'Oiled and waiting. The crank will wind the weights up — if I have it.');
      } else {
        say(dialogue, 'Nell', 'Oiled, wound, and ready. All it needs now is a flame in the lamp.');
      }
      break;
    }
    case 'lamp': {
      if (flags.lampLit) {
        say(dialogue, 'Nell', 'Burning bright and steady. The finest light on this coast.');
      } else if (!flags.mechanismOiled || !flags.mechanismWound) {
        say(dialogue, 'Nell', 'The great lamp, dark and cold. Oil the mechanism, wind it with the crank, then a match.');
      } else {
        say(dialogue, 'Nell', 'The lamp is ready — a match is all it needs. Select the matches, then click the lamp.');
      }
      break;
    }
    case 'ship': {
      const left = Math.max(0, Math.ceil(SHIP_TIME_LIMIT - world.elapsed));
      say(dialogue, 'Nell', `The ship rides low in the swell, ${Math.floor(left / 60)} minutes from the rocks. The lamp must burn before it gets there.`);
      break;
    }
    case 'fireplace': {
      say(dialogue, 'Nell', 'The fire is low but alive. The keeper used to read his letters here, with the lamp turning above.');
      break;
    }
    case 'window': {
      if (world.scene === SCENE_LAMP) {
        say(dialogue, 'Nell', 'From up here the whole coast is a black ribbon. The ship\u2019s lights are out there, getting closer.');
      } else {
        say(dialogue, 'Nell', 'Rain streaks the glass. Somewhere out there, a ship is counting on a light that isn\u2019t burning.');
      }
      break;
    }
    default: {
      say(dialogue, 'Nell', 'Nothing to do with that.');
      break;
    }
  }
}

/** Which hotspot, if any, sits under the pointer in the current scene. */
function hotspotAt(gameState, x, y) {
  if (gameState.screen !== SCREEN_PLAY) return null;
  const spots = hotspotsForScene(gameState.world);
  for (const spot of spots) {
    if (pointInRect(x, y, spot.rect)) return spot;
  }
  return null;
}

/** The inventory slot under the pointer, or null. */
function inventorySlotAt(gameState, x, y) {
  if (!pointInRect(x, y, INVENTORY_BAR)) return null;
  const startX = 130;
  const index = Math.floor((x - startX) / (INVENTORY_SLOT + 8));
  if (index < 0 || index >= gameState.inventory.items.length) return null;
  const slotX = startX + index * (INVENTORY_SLOT + 8);
  if (x < slotX || x > slotX + INVENTORY_SLOT) return null;
  return gameState.inventory.items[index];
}

function handleClick(gameState, click) {
  const world = gameState.world;
  const input = gameState.input;
  world.clicks += 1;
  ensureAudio(gameState.audio);

  if (gameState.screen === SCREEN_TITLE) {
    startMusic(gameState.audio);
    openGame(gameState);
    return;
  }
  if (gameState.screen === SCREEN_END || gameState.screen === SCREEN_LOST) {
    restartGame(gameState);
    return;
  }
  if (gameState.paused) return;

  // Dialogue eats the click first: finish the line, or move to the next.
  if (isDialogueShowing(gameState.dialogue)) {
    pressDialogue(gameState.dialogue);
    return;
  }

  // Inventory strip: pick an item up (select it) or put it away.
  const slotItem = inventorySlotAt(gameState, click.x, click.y);
  if (slotItem) {
    selectItem(gameState.inventory, slotItem);
    playStep(gameState.audio);
    return;
  }

  // A hotspot: walk there, then act (with the selected item, if any).
  const spot = hotspotAt(gameState, click.x, click.y);
  if (spot) {
    walkToHotspot(world, spot);
    playStep(gameState.audio);
    return;
  }

  // Bare floor: just walk.
  if (click.y < INVENTORY_BAR.y && click.y > 420) {
    walkToPoint(world, click.x);
    playStep(gameState.audio);
  }
}

function handleKeys(gameState) {
  const input = gameState.input;
  if (wasKeyPressed(input, 'm') || wasKeyPressed(input, 'M')) {
    toggleMute(gameState.audio);
  }
  if (wasKeyPressed(input, 'Escape') || wasKeyPressed(input, 'p') || wasKeyPressed(input, 'P')) {
    if (gameState.screen === SCREEN_PLAY) gameState.paused = !gameState.paused;
  }
  if (wasKeyPressed(input, 'Enter') || wasKeyPressed(input, ' ')) {
    if (gameState.screen === SCREEN_TITLE) {
      ensureAudio(gameState.audio);
      startMusic(gameState.audio);
      openGame(gameState);
    } else if (gameState.screen === SCREEN_END || gameState.screen === SCREEN_LOST) {
      restartGame(gameState);
    } else if (isDialogueShowing(gameState.dialogue)) {
      pressDialogue(gameState.dialogue);
    }
  }
  for (let digit = 1; digit <= 9; digit += 1) {
    if (wasKeyPressed(input, String(digit))) selectItemByIndex(gameState.inventory, digit - 1);
  }
}

let lastTime = 0;
function frame(time) {
  const dt = Math.min(0.05, (time - lastTime) / 1000 || 0.016);
  lastTime = time;

  handleKeys(game);
  const click = takeClick(game.input);
  if (click) handleClick(game, click);

  // Hover follows the pointer, for the cursor label.
  game.hovered = game.hoverOverride || hotspotAt(game, game.input.mouseX, game.input.mouseY);

  if (game.screen === SCREEN_PLAY && !game.paused) {
    stepWorld(game.world, dt, (spot) => {
      const used = game.inventory.selected;
      if (used) game.inventory.selected = null;
      runHotspotAction(game, spot, used);
    });
    stepDialogue(game.dialogue, dt);
    if (game.world.flags.lost && game.screen === SCREEN_PLAY) loseGame(game);
  } else {
    stepDialogue(game.dialogue, dt);
  }

  const spots = game.screen === SCREEN_PLAY ? hotspotsForScene(game.world) : [];
  drawFrame(ctx, game.world, game.dialogue, game.inventory, {
    screen: game.screen,
    spots,
    hovered: game.hovered,
    mouseX: game.input.mouseX,
    mouseY: game.input.mouseY,
    score: game.score,
    timeText: game.timeText,
  });

  if (game.paused && game.screen === SCREEN_PLAY) {
    ctx.fillStyle = 'rgba(8, 12, 24, 0.6)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f2e8d5';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText('Paused', 640, 340);
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Esc to resume · M to mute', 640, 380);
    ctx.textAlign = 'left';
  }

  endFrameInput(game.input);
  if (!game.shotMode) {
    requestAnimationFrame(frame);
  } else if (!window.__shotReady) {
    window.__shotReady = true;
  }
}

// Screenshot staging: ?shot=start|play|puzzle|end puts the real game into
// the named scene, then one frame is drawn and __shotReady is set.
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  game.shotMode = shotName;
  stageShot(game, shotName);
  requestAnimationFrame(frame);
} else {
  requestAnimationFrame(frame);
}

// A handle for play-testing from the console or automation.
window.__lighthouse = game;
