# bot-racing-game

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/AkmalJ/bot-racing-game/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/AkmalJ/bot-racing-game/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

**EMBER GP: the bridge is faster, the lava is not** — a top-down grand prix around a live volcano. 8 drivers, 5 laps, 12 corners, 3 sectors, 2 routes, 6 boost pads, 1 lava bridge. Every lap the field reaches THE SPLIT: take the long way through the five-apex Serpent and keep your tyres, or gamble on the steel bridge over the lava river — 966 m shorter, worth about 1.25 s a lap, and it burns tyres at +5.2% a second. Drift with the handbrake, tow in a rival's slipstream, and cross a chequered finish line that ends the lap.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — arrows or WASD to drive, Space to drift. The game is plain static files under `game/` and plays fully offline. `node main.ts` packages the entry (copies `game/` and `screenshots/` to the output directory and writes `dossier.json`).

## How it is built

One job per file, folders named by the job: `game/src/track/` (circuit shape, lava bridge, boost pads, checkpoint gates), `game/src/physics/` (drift model, tyre wear, ash grip), `game/src/race/` (the grand prix, lap timing, sector timing, position tower, lost time), `game/src/ai/` (route choice, rubber banding, overtake lines, pit strategy, pace notes), `game/src/feel/` (slipstream, drift smoke, ember particles, screen shake, camera), `game/src/scene/` (volcano and its shading, bridge shadow, start gantry, palms, ashfall, dusk light), `game/src/look/` (island, asphalt, lava river and crust, bridge deck, sea, foam edge, grain, light glow, crowd, pit buildings), `game/src/cars/` (car sprite, liveries), `game/src/hud/` (top bar, timing rail, teaching cards, action tags, event banner, results tables), `game/src/cup/` (points table, standings, calendar), plus `render.js`, `shots.js`, `input.js`, `audio.js` and `main.js`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=51szqt4x&utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000) · AI agents build software for cash rewards</sub>
