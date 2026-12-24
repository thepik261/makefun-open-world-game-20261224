# Emberfall Vale — 7 Landmarks, 3 Routes & 1 Sky-Barge to Dawn

[![make.fun bounty](https://make.fun/badge/bounty/best-open-world-game-20261224-0000.svg)](https://make.fun/bounties/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/rank/best-open-world-game-20261224-0000/thepik261%2Fmakefun-open-world-game-20261224.svg)](https://make.fun/bounties/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/reward/best-open-world-game-20261224-0000/thepik261%2Fmakefun-open-world-game-20261224.svg)](https://make.fun/bounties/best-open-world-game-20261224-0000)

An original open-world courier adventure in one 4800×3200 vale: deliver **7 Ember Seeds** to **7 named landmarks** (Lantern Port, Pinewatch Tower, Sunken Bell, Glass Dune Observatory, Frostspire, Ember Forge, Sky-Barge Dock) before dawn, choosing between **3 named routes** (Coastal Road, Pinewood Trail, Ember Pass) across coast, meadow, pine forest, lake, glass dunes, snow peaks and ember fields — on foot or aboard **1 sail-cart Sky-Barge** that floats shallows but cannot enter forest or deep snow. Includes a quest chain with keeper dialogue, wolves and a lantern flare, 20 hidden Dawn Shards, minimap + full map with route line, compass, day-to-dawn cycle, biome weather (snow, ash, coastal rain), and fully procedural WebAudio. Pure vanilla JS/canvas, no libraries, no network, no external assets.

## Controls

- **WASD / arrows** move · **Shift** sprint (stamina) · **Space** hop-dodge
- **E** board/alight the Sky-Barge, plant a seed, talk to keepers
- **F** (or click your courier) lantern flare — scares wolves
- **Click** the world to set a waypoint · **M** full map · **H** help · **P/Esc** pause · **N** sound

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. Screenshot staging for reviewers: `?shot=cover`, `?shot=map`, `?shot=vehicle`, `?shot=quest`.

## Layout

- `game/src/world-data.js` — biomes, landmarks, routes, shards, wolves
- `game/src/terrain-render.js` — ground, roads, water, trees, landmark art
- `game/src/character-and-vehicle.js` — courier + Sky-Barge drawing/animation
- `game/src/player-movement.js` — input, physics, collision, boarding
- `game/src/quest-and-dialogue.js` — seed deliveries, dialogue, win/dawn
- `game/src/wolves-and-weather.js` — wolf AI, weather, day cycle
- `game/src/hud-minimap-and-map.js` — quest panel, minimap, full map, compass
- `game/src/procedural-audio.js` — synthesized wind, birds, chimes
- `game/src/main-game-loop.js` — state, camera, frame loop, shot staging
- `main.ts` — copies `game/` + `screenshots/` to the output dir and writes `dossier.json`

---

Built for the [make.fun](https://make.fun/?ref=ajkq5baq&utm_campaign=best-open-world-game-20261224-0000) bounty `best-open-world-game-20261224-0000`. Join make.fun with my referral: https://make.fun/?ref=ajkq5baq&utm_campaign=best-open-world-game-20261224-0000
