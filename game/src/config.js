// The Lighthouse Keeper's Last Letter — tuning numbers and shared constants.
// One clear job: every number the rest of the game reads, in one place.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const SCENE_COTTAGE = 'cottage';
export const SCENE_CLIFF = 'cliff';
export const SCENE_LAMP = 'lamp';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';
export const SCREEN_LOST = 'lost';

export const WALK_SPEED = 190; // pixels per second, Nell's strolling pace
export const ARRIVE_DISTANCE = 6;

export const SHIP_TIME_LIMIT = 360; // seconds before the ship reaches the rocks
export const SHIP_WARNING_TIME = 90; // seconds left when the sky turns urgent

export const DIALOGUE_BOX = { x: 90, y: 556, width: 1100, height: 96 };
export const INVENTORY_BAR = { x: 0, y: 664, width: 1280, height: 56 };
export const INVENTORY_SLOT = 52;

export const VERB_LOOK = 'Look';
export const VERB_TALK = 'Talk';
export const VERB_TAKE = 'Take';
export const VERB_USE = 'Use';
export const VERB_GO = 'Go';
export const VERB_OPEN = 'Open';

export const CODE_WORD = 'STORMWARD';

export const COLORS = {
  nightSky: '#1b2a4a',
  duskSky: '#2e3d63',
  sea: '#16324a',
  cottageWall: '#6b4a2f',
  cottageFloor: '#4a3220',
  lampBrass: '#c9a227',
  lampGlass: '#ffe9a8',
  dialogueBg: 'rgba(12, 18, 32, 0.92)',
  dialogueBorder: '#c9a227',
  inventoryBg: 'rgba(10, 14, 24, 0.88)',
  text: '#f2e8d5',
  mutedText: '#b8a98a',
};
