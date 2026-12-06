[![The Lighthouse Keeper's Last Letter](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/cocolats18-svg/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/cocolats18-svg/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

# The Lighthouse Keeper's Last Letter — a point-and-click game

You are Nell, apprentice keeper of a cliff lighthouse. The great lamp has
gone out on the night a ship is due. Read the keeper's last letter in the
logbook, find the brass key, oil and wind the lamp, and light it before the
ship reaches the rocks — with a little help from Captain Beak, a seagull who
never forgets a cracker.

Three scenes: the keeper's cottage, the cliff path, and the lamp room. Every
puzzle is solved from the story, not by combining everything with everything:
the logbook gives you the code word, the code word opens the drawer, the
drawer gives you the key, the key opens the lamp room, the gull trades the
crank for a cracker, and the lamp needs oil, then winding, then a match.

Pure static files: open `game/index.html` in desktop Chrome and play — no
build step, no network requests, all art painted on canvas and all sound
synthesized with WebAudio.

## How to play

- **Click** — Nell walks to where you click, then the action happens.
  Click a hotspot to look at it, talk to it, take it or use it; hover a
  hotspot and the cursor label says what will happen (Look / Talk / Take /
  Use / Go / Open).
- **Inventory** — click an item in the strip at the bottom to select it,
  then click a hotspot to use it there. **1–9** selects an inventory item.
- **Dialogue** — click or press **Enter** to advance a line.
- **Esc / P** pauses, **M** mutes.

## Scoring

- Lighting the lamp wins. Your score starts at 1000 and falls by 2 for every
  second and 3 for every click — a quick, careful keeper scores highest.
- The ship reaches the rocks after 6 minutes. If it gets there first, the
  lamp stays dark and you start over.

## Files

- `game/index.html` — the page, canvas and styles.
- `game/src/main.js` — bootstrap, game loop, click-to-walk rules, puzzle answers.
- `game/src/config.js` — every tuning number: sizes, speeds, the code word.
- `game/src/world.js` — the three scenes, hotspots, Nell's walk, puzzle state.
- `game/src/dialogue.js` — the dialogue queue and typewriter reveal.
- `game/src/inventory.js` — the inventory strip and item selection.
- `game/src/render.js` — all canvas painting: scenes, Nell, Captain Beak, UI.
- `game/src/audio.js` — synthesized WebAudio effects and the shanty loop.
- `game/src/input.js` — mouse and keyboard input.
- `game/src/random.js` — a seeded random helper.
- `game/src/shots.js` — the four `?shot=` screenshot scenes.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json`.
- `serve.ts` — serves `game/` locally for play-testing.

## Screenshots

- `1-start.jpg` — the title screen over the cottage, Nell at her table.
- `2-play.jpg` — the cliff path, Nell talking with Captain Beak.
- `3-puzzle.jpg` — the lamp room, Nell oiling the mechanism.
- `4-end.jpg` — the lamp lit, the beam over the sea, the ship safe.
