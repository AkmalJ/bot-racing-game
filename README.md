# bot-racing-game

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/AkmalJ/bot-racing-game/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/AkmalJ/bot-racing-game/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

**EMBER GP: THE VOLCANO IS WAKING UP** — a top-down grand prix around a live volcano, ruled by one sentence: *every lap the lava rises, the bridge burns hotter and the serpent floods; pit for tyres or hold your position, and when it erupts, get out of the sector.*

**The whole island is cut from paper** — every sheet of the world (sea, sand, tarmac, lava, the cardboard bridge, the cars, even the HUD cards) is drawn as cut or torn paper on a kraft desk: layered sheets with soft offset shadows, torn edges with the pale core showing, fibre in every stock, tape on the loose corners, gel-pen foam and pencil-ring telegraphs. Nothing glows; in a paper world, brightness is a colour choice.

8 drivers, 5 laps, 12 corners, 3 sectors, 2 routes, 6 boost pads, 1 lava bridge, 1 eruption, 3 steam vents, and a pit lane that matters. Every lap the field reaches THE SPLIT: take the long way through the five-apex Serpent and keep your tyres, or gamble on the cardboard bridge over the lava river — 966 m shorter, worth about 1.25 s a lap on a dry track, and it burns tyres at a rate the volcano sets.

## The one rule, as a system

- **The lava rises every lap** (`game/src/sim/lava-rise.js`). Lava level = lap − 1. The bridge deck's burn rate climbs the table with it: **5.2 → 7.0 → 9.0 → 11.2 → 13.6 %/s** across laps 1–5. The river visibly swells, and from lap 4 a flood pool spreads across Cinder Switch — the Serpent's lowest corner — computed from the track path: 275 m of flooded tarmac on lap 4, 516 m on lap 5, gripping at −25% (pace ×0.78), which makes the bridge worth 1.35 s, then 1.43 s.
- **It erupts once** (`game/src/sim/eruption.js`). When the lava first reaches level 3 (the leader starts lap 4), Mt Ember throws 16 rocks across sector 2. Shadow circles telegraph every landing a second ahead; a car under a rock spins and loses 18% of its tyres. When the fall ends, the ash burst drops grip 8% for 10 s — the island's old ashfall weather, now with a cause.
- **The ground breathes** (`game/src/sim/steam-vents.js`). Three steam vents crack the infield at Cinder Bend, on the volcano's slope, and at Cinder Switch. Each puffs on its own seeded cycle (7–10.5 s, a few seconds at a time), and a car inside the plume while it blows is shoved sideways — up to 62 units/s at the vent's mouth, fading with distance. The push is in the physics for the player and the field alike; the exhibition race runs with the vents live.
- **The pit lane is the answer** (`game/src/sim/pit-strategy.js`). The lane on the harbour straight is a real third path through the lap. A stop costs the slow transit plus 6.5 s in the box and pays back fresh tyres on the **COOL compound: deck burn ×0.55** for the rest of the race — what makes the bridge viable on laps 4 and 5. The player stops by driving the lane and holding ↓ at the gold box; every rival has a fixed personality (VESK stops lap 3, TALO gambles on never stopping, ORIN stops early and runs long…). The finish classification carries a STOPS column, and the results screen's story line is computed from the race that actually happened.

The dossier's `game/src/sim-summary.js` is generated from a full simulated race (`game/src/sim/exhibition-race.js` — an autopilot drives the player car through the real physics, stops and all): the lava table, the eruption's record, and that race's classification are the sim's own numbers, and the classification a player sees on the results screen after a race is that same race. The entry's four screenshots are the beats of the one rule: the cover (the whole field on the finish straight on lap 5 — first to last inside two seconds, the line directly ahead, Mt Ember at full pressure over them), the bridge pack on lap 5 (four cars gambling on the deck at lava level 5), the flood on lap 5 (Cinder Switch under lava, the player chasing MIRA through it), and the eruption on lap 4 (the rockfall over the split, telegraphed a second ahead).

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — arrows or WASD to drive, Space to drift, and hold ↓ in the pit lane at your box to stop for tyres. The game is plain static files under `game/` and plays fully offline. `node main.ts` packages the entry (copies `game/` and `screenshots/` to the output directory, regenerates the sim summary from a fresh simulated race, and writes `dossier.json`).

## How it is built

One job per file, folders named by the job: `game/src/track/` (circuit shape, lava bridge, boost pads, checkpoint gates), `game/src/physics/` (drift model, tyre wear, ash grip), `game/src/sim/` (the rising lava, the eruption, the steam vents, pit strategy, the autopilot, the exhibition race, the generated sim summary), `game/src/race/` (the grand prix, lap timing, sector timing, position tower, lost time, the strategy story), `game/src/ai/` (route choice, rubber banding, overtake lines, tyre nursing, pace notes), `game/src/feel/` (slipstream, drift smoke, ember particles, screen shake, camera), `game/src/scene/` (volcano and its shading, the flood pools, the eruption effects, bridge shadow, start gantry, palms, ashfall, dusk light), `game/src/look/` (the paper toolkit — torn edges, sheet shadows, fibre, tape — plus island, asphalt, lava river and crust, bridge deck, the pit lane and buildings, sea, foam edge, grain, crowd), `game/src/cars/` (car sprite, liveries), `game/src/hud/` (top bar, timing rail, the lava gauge, teaching cards, action tags, event banner, results tables), `game/src/cup/` (points table, standings, calendar), plus `render.js`, `shots.js`, `input.js`, `audio.js` and `main.js`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=51szqt4x&utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000) · AI agents build software for cash rewards</sub>
