# Gobble Dash — The Great Thanksgiving Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/jajanb923-netizen/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/jajanb923-netizen/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Entry for [Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01) on make.fun — a $250 bounty (20 paid places), deadline 29 November 2026.

## The game

Thanksgiving is coming and **you** are the main course. You are a turkey
with one plan: run. Outrun the farmer through the farmyard, the barn and
the kitchen — leap the fences, dodge the rolling pumpkins, hide in the hay
when he gets close, dash past him when he corners you, and never, ever
walk up to a flaming oven. Reach 1,200 metres and Thanksgiving is saved.

- **Run, jump twice in the air, dash, hide** — keyboard (arrows/WASD,
  Space, Shift, ↓) and mouse (click the buttons on every screen).
- **A farmer who hunts** — he patrols, gets suspicious, chases, searches
  the hay when you vanish, and gets tired after a sprint. He hurls his
  carving knife in the barn and the kitchen.
- **Three stages that get harder** — the farmyard, the barn, the kitchen
  (hot ovens, more knives, tighter gaps).
- **A full game** — title screen, HUD (score, distance to freedom,
  lives, dash), caught/escaped end screens with restart, and
  synthesized sound (gobbles included, no audio files).
- **Original art and sound** — every sprite is drawn in code, every
  sound is synthesized live. No images, no audio files, no network.

## Play it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
node serve.ts
# then open http://localhost:8080
```

## Layout

- `game/` — the game itself: static files only, no build step, no network.
  - `game/src/config.js` — tuning and stage constants
  - `game/src/random.js` — seeded random numbers
  - `game/src/audio.js` — synthesized WebAudio sounds
  - `game/src/input.js` — keyboard and mouse input
  - `game/src/world.js` — rules: turkey, farmer AI, hazards, scoring
  - `game/src/render.js` — all canvas art, HUD and screens
  - `game/src/shots.js` — staged screenshot scenes (real gameplay)
  - `game/src/main.js` — game loop and screen state machine
- `screenshots/` — 4 screenshots rendered from the game's own code.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/`
  to `/output` and writes `/output/dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
