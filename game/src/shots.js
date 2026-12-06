// The screenshot scenes behind ?shot=start|play|puzzle|end. Each one sets
// the real game state directly — scene, flags, inventory, Nell's spot and
// one dialogue line, fully revealed — so the frame is exactly what a player
// sees at that moment, and the same name always gives the same frame.
import { SCENE_CLIFF, SCENE_COTTAGE, SCENE_LAMP, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './config.js';
import { addItem } from './inventory.js';
import { say } from './dialogue.js';
import { hotspotsForScene } from './world.js';

/** Reveal the current dialogue line at once, for a still frame. */
function revealLine(dialogue) {
  if (dialogue.current) dialogue.shownChars = dialogue.current.text.length;
}

function findSpot(game, id) {
  return hotspotsForScene(game.world).find((spot) => spot.id === id) || null;
}

/**
 * Put `game` into the named scene (start, play, puzzle or end; any other
 * name is start) and return the screen to draw.
 */
export function stageShot(game, name) {
  const world = game.world;
  const dialogue = game.dialogue;
  const inventory = game.inventory;

  if (name === 'play') {
    game.screen = SCREEN_PLAY;
    world.scene = SCENE_CLIFF;
    world.nell.x = 800;
    world.nell.y = 520;
    world.nell.facing = 1;
    world.shipProgress = 0.35;
    world.elapsed = 126;
    addItem(inventory, 'oil');
    addItem(inventory, 'cracker');
    say(dialogue, 'Captain Beak', 'CAW. The lamp is out, little keeper, and the ship is coming. I might remember where the crank went… for a cracker.');
    revealLine(dialogue);
    game.hoverOverride = findSpot(game, 'gull');
    return SCREEN_PLAY;
  }

  if (name === 'puzzle') {
    game.screen = SCREEN_PLAY;
    world.scene = SCENE_LAMP;
    world.flags.lampRoomUnlocked = true;
    world.flags.mechanismOiled = true;
    world.flags.mechanismWound = true;
    world.flags.hasKey = true;
    world.nell.x = 500;
    world.nell.y = 520;
    world.nell.facing = 1;
    world.shipProgress = 0.7;
    world.elapsed = 252;
    addItem(inventory, 'oil');
    addItem(inventory, 'key');
    addItem(inventory, 'matches');
    inventory.selected = 'oil';
    say(dialogue, 'Nell', 'Oil is in, the crank is wound — one match in the great lamp and the whole coast wakes up.');
    revealLine(dialogue);
    game.hoverOverride = findSpot(game, 'mechanism');
    return SCREEN_PLAY;
  }

  if (name === 'end') {
    game.screen = SCREEN_END;
    world.scene = SCENE_CLIFF;
    world.flags.lampLit = true;
    world.flags.won = true;
    world.flags.lampRoomUnlocked = true;
    world.flags.mechanismOiled = true;
    world.flags.mechanismWound = true;
    world.nell.x = 800;
    world.nell.y = 520;
    world.nell.facing = -1;
    world.shipProgress = 0.9;
    world.elapsed = 252;
    game.score = 862;
    game.timeText = '4:12';
    addItem(inventory, 'key');
    addItem(inventory, 'matches');
    addItem(inventory, 'oil');
    say(dialogue, 'Nell', 'We did it, Captain Beak. The ship is safe — and the letter is finally read.');
    revealLine(dialogue);
    return SCREEN_END;
  }

  // start: the title screen over the cottage, Nell at her table.
  game.screen = SCREEN_TITLE;
  world.scene = SCENE_COTTAGE;
  world.nell.x = 640;
  world.nell.y = 520;
  world.nell.facing = -1;
  addItem(inventory, 'oil');
  addItem(inventory, 'cracker');
  say(dialogue, 'Nell', 'The great lamp is out — and the ship is due before dawn. The keeper\u2019s last letter says the code word is in the logbook.');
  revealLine(dialogue);
  return SCREEN_TITLE;
}
