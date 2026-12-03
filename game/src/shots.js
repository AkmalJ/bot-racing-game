// shots.js — the four staged screenshots. Each one places the field
// in a real race state and names the system it shows, and since the
// volcano woke up each shot is a different beat of the one rule:
// shot 1 the cover (the whole field on the finish straight on
// lap 5, the volcano at full pressure over them, the game's title
// plate pinned at the corner), shot 2 the bridge pack on lap 5
// (four cars gambling on the deck, the closest camera of the set),
// shot 3 the flood on lap 5, and shot 4 the eruption on lap 4. The finish of the
// canonical exhibition race — simulated live by
// sim/exhibition-race.js, stops, eruption and all — is what a
// player sees on the results screen after a race; stageShot(5)
// still stages it, and its classification and strategy story are
// the sim's own numbers.

import { SIM_SUMMARY } from './sim-summary.js';
import { mainPath, pointAt, VOLCANO } from './track/circuit-shape.js';
import { shortcutPath, BRIDGE_SAVES_METRES } from './track/lava-bridge.js';
import { gapSeconds } from './race/position-tower.js';
import { formatTime, formatGap } from './race/lap-timing.js';
import { kmh } from './physics/drift-model.js';
import { seedDriftCloud } from './feel/drift-smoke.js';
import { towTarget } from './feel/slipstream.js';
import { createCup, addResult, standingsTable } from './cup/standings.js';
import { pointsFor } from './cup/points-table.js';
import {
  deckHeatRate, bridgeSavingAtLevel, floodMetres, lavaPressurePct,
} from './sim/lava-rise.js';
import { ventActivity } from './sim/steam-vents.js';
import { COOL_BURN_FACTOR } from './physics/tyre-wear.js';
import { stageEruption, ROCK_COUNT, ROCK_TYRE_DAMAGE, TELEGRAPH_SECONDS, ASH_SECONDS } from './sim/eruption.js';
import { runExhibitionRace } from './sim/exhibition-race.js';
import { strategyStory } from './race/strategy-story.js';

function placeOnPath(car, path, mainFrac, lateral) {
  let s;
  if (path === shortcutPath) {
    let best = 0;
    let bestD = Infinity;
    shortcutPath.samples.forEach((p, i) => {
      const d = Math.abs(p.mainS - mainFrac * mainPath.length);
      if (d < bestD) { bestD = d; best = i; }
    });
    s = shortcutPath.samples[best].s;
  } else {
    s = mainFrac * mainPath.length;
  }
  car.path = path;
  car.s = s;
  const pos = pointAt(path, s);
  car.x = pos.x + -pos.dy * lateral;
  car.y = pos.y + pos.dx * lateral;
  car.angle = Math.atan2(pos.dy, pos.dx);
  car.progress = (car.timing.lap - 1) + mainFrac;
  car.lastFrac = mainFrac;
}

function setCar(car, { lap, frac, path, lateral = 0, speed = 240, wear = 80, best = 8, stops = 0, stopLap = null, cool = false }) {
  car.timing.lap = lap;
  car.timing.bestLap = best;
  car.timing.lastLap = best + 1.3;
  car.timing.lapStart = 0;
  car.speed = speed;
  car.tyres.wear = wear;
  car.tyres.cool = cool;
  car.stops = stops;
  car.lastStopLap = stopLap;
  placeOnPath(car, path || mainPath, frac, lateral);
}

function baseRace(race, time) {
  race.time = time;
  race.player.timing.bestLap = 7.92;
  race.player.timing.lastLap = 8.31;
}

export function stageShot(n, race, smoke) {
  const byName = Object.fromEntries(race.cars.map((c) => [c.name, c]));
  if (n === 1) {
    // THE COVER — lap 5, the finish straight. The whole field is on
    // one straight under a maxed-out volcano: TALO leads onto it on
    // a no-stop gamble (41% and burning), the player chases right
    // behind on COOL tyres, six more cars stream in after them —
    // first to last inside two seconds, the finish line directly
    // ahead and Mt Ember's crater looming over the top of the
    // frame. The camera sits close enough that the cars are the
    // subject, wide enough that the volcano, the pit lane and the
    // line all read at once. The title treatment is the staged
    // cover plate (hud/event-banner.js, drawCoverTitle); the top
    // bar and rail carry the lap counter and the speed readout.
    baseRace(race, 43.60);
    race.lava.level = 4;
    race.eruption.phase = 'done';
    race.eruption.firedLap = 4;
    // The pit lane behind the pack is WORKING: the crew has the
    // spare car up on its jack in front of box 2 (look/pit-buildings
    // drawPitStopScene) — a set piece for this cover only.
    race.pitStopStaged = true;
    for (const rock of race.eruption.rocks) rock.landed = true;
    const t = race.player.timing;
    t.splits = [
      { sector: 1, time: 3.42, lap: 4 },
      { sector: 2, time: 3.61, lap: 4 },
      { sector: 3, time: 3.55, lap: 4 },
      { sector: 1, time: 3.41, lap: 5 },
      { sector: 2, time: 3.58, lap: 5 },
    ];
    t.bestSector = [3.38, 3.49, 3.50];
    t.sector = 3;
    setCar(byName.TALO, { lap: 5, frac: 0.972, lateral: 8, speed: 262, wear: 41, best: 7.05 });
    byName.TALO.exhaust = true;
    byName.TALO.streaks = true;
    setCar(race.player, { lap: 5, frac: 0.955, lateral: -8, speed: 274, wear: 68, best: 7.92, stops: 1, stopLap: 3, cool: true });
    race.player.drifting = true;
    race.player.exhaust = true;
    race.player.streaks = true;
    race.player.angle += 0.12;
    seedDriftCloud(smoke, race.player.x, race.player.y, race.player.angle);
    setCar(byName.VESK, { lap: 5, frac: 0.936, lateral: 10, speed: 258, wear: 77, best: 7.28, stops: 1, stopLap: 3, cool: true });
    byName.VESK.streaks = true;
    setCar(byName.MIRA, { lap: 5, frac: 0.915, lateral: -12, speed: 250, wear: 81, best: 7.40, stops: 1, stopLap: 3, cool: true });
    byName.MIRA.streaks = true;
    setCar(byName.SOLA, { lap: 5, frac: 0.888, lateral: 12, speed: 244, wear: 86, best: 7.57, stops: 1, stopLap: 4, cool: true });
    byName.SOLA.streaks = true;
    setCar(byName.JUNIPER, { lap: 5, frac: 0.862, lateral: -10, speed: 240, wear: 92, best: 8.18, stops: 1, stopLap: 4, cool: true });
    byName.JUNIPER.streaks = true;
    setCar(byName.BRAM, { lap: 5, frac: 0.838, lateral: 14, speed: 236, wear: 88, best: 8.03 });
    byName.BRAM.streaks = true;
    setCar(byName.ORIN, { lap: 5, frac: 0.812, lateral: -14, speed: 232, wear: 90, best: 8.40, stops: 1, stopLap: 2, cool: true });
    byName.ORIN.streaks = true;
    race.player.timing.lastLap = 8.31;
    const player = race.player;
    const leader = byName.TALO;
    const gap = gapSeconds(leader, player);
    const span = gapSeconds(leader, byName.ORIN);
    const level = 4;
    return {
      screen: 'race',
      rail: true,
      cam: { mode: 'zoom', cx: 470, cy: 430, scale: 1.68, squash: 0.82 },
      cover: {
        title: 'EMBER GP',
        rule: 'THE VOLCANO IS WAKING UP',
        sub: `lap 5 of 5 · eight cars, one line · lava pressure ${lavaPressurePct(level)}%`,
      },
      tags: [
        { x: 278, y: 566, dx: 36, dy: -118, head: 'THE FINISH — LAP 5 OF 5', sub: `first to last in ${span.toFixed(1)} s` },
        { x: VOLCANO.x + 4.5, y: VOLCANO.y - 2.5, dx: 170, dy: 46, head: 'MT EMBER', sub: `lava pressure ${lavaPressurePct(level)}% · deck ${deckHeatRate(level).toFixed(1)}%/s` },
      ],
      cards: [
        { kicker: 'ONE RULE', head: 'THE LAVA RISES EVERY LAP', sub: `lap 5: deck ${deckHeatRate(level).toFixed(1)}%/s · the switch is flooded`, sub2: `lava pressure ${lavaPressurePct(level)}% — the highest it gets` },
        { kicker: 'THE FINISH', head: 'FIVE LAPS · ONE LINE', sub: 'TALO leads the pack in — he never stopped', sub2: `tyres at ${Math.round(leader.tyres.wear)}% — the gamble pays at this line, or burns` },
        { kicker: 'THE CHASE', head: `YOU · ${formatGap(gap)} BACK`, sub: 'COOL compound — you stopped on lap 3', sub2: `closing at ${((kmh(player) - kmh(leader)) / 3.6).toFixed(1)} m/s with the line in sight` },
        { kicker: 'THE VOLCANO', head: 'MT EMBER AT FULL PRESSURE', sub: `the serpent is under lava — ${floodMetres(level)} m of it`, sub2: 'one eruption already fired, on lap 4' },
      ],
    };
  }
  if (n === 2) {
    // LAP 5 — the bridge pack. The lava is at its highest (level 4)
    // and four cars gamble on the deck in one frame: VESK leading
    // the pack out, MIRA ahead of the player, TALO behind on a
    // no-stop burn — while SOLA takes the flooded long way at frame
    // right and JUNIPER follows her through the serpent. The closest
    // camera of the set: the pack is the subject, the deck the stage.
    baseRace(race, 40.80);
    race.lava.level = 4;
    race.eruption.phase = 'done';
    race.eruption.firedLap = 4;
    for (const rock of race.eruption.rocks) rock.landed = true;
    const t = race.player.timing;
    t.splits = [
      { sector: 1, time: 3.42, lap: 4 },
      { sector: 2, time: 3.61, lap: 4 },
      { sector: 3, time: 3.55, lap: 4 },
      { sector: 1, time: 3.41, lap: 5 },
    ];
    t.bestSector = [3.38, 3.49, 3.50];
    t.sector = 2;
    setCar(byName.VESK, { lap: 5, frac: 0.715, path: shortcutPath, lateral: -8, speed: 266, wear: 80, best: 7.28, stops: 1, stopLap: 3, cool: true });
    byName.VESK.streaks = true;
    setCar(byName.MIRA, { lap: 5, frac: 0.672, path: shortcutPath, lateral: 10, speed: 258, wear: 83, best: 7.40, stops: 1, stopLap: 3, cool: true });
    byName.MIRA.streaks = true;
    setCar(race.player, { lap: 5, frac: 0.644, path: shortcutPath, lateral: -8, speed: 270, wear: 71, best: 7.92, stops: 1, stopLap: 3, cool: true });
    race.player.onBridge = true;
    race.player.drifting = true;
    race.player.exhaust = true;
    race.player.streaks = true;
    race.player.angle += 0.14;
    seedDriftCloud(smoke, race.player.x, race.player.y, race.player.angle);
    setCar(byName.TALO, { lap: 5, frac: 0.598, path: shortcutPath, lateral: 8, speed: 254, wear: 49, best: 7.05 });
    byName.TALO.exhaust = true;
    byName.TALO.streaks = true;
    setCar(byName.SOLA, { lap: 5, frac: 0.595, lateral: -10, speed: 231, wear: 88, best: 7.57, stops: 1, stopLap: 4, cool: true });
    byName.SOLA.streaks = true;
    setCar(byName.JUNIPER, { lap: 5, frac: 0.575, lateral: 12, speed: 238, wear: 94, best: 8.18, stops: 1, stopLap: 4, cool: true });
    setCar(byName.ORIN, { lap: 5, frac: 0.30, lateral: 10, speed: 244, wear: 91, best: 8.40, stops: 1, stopLap: 2, cool: true });
    setCar(byName.BRAM, { lap: 5, frac: 0.45, lateral: -12, speed: 236, wear: 89, best: 8.03 });
    race.player.timing.lastLap = 8.31;
    const player = race.player;
    const ahead = byName.MIRA;
    const gap = gapSeconds(ahead, player);
    const level = 4;
    const saving = bridgeSavingAtLevel(245, level);
    return {
      screen: 'race',
      rail: true,
      cam: { mode: 'zoom', cx: 962, cy: 425, scale: 2.25, squash: 0.90 },
      banner: {
        title: 'LAP 5/5 · THE BRIDGE — FOUR CARS GAMBLE ON THE DECK',
        sub: `lava level 5 · the deck burns ${deckHeatRate(level).toFixed(1)}%/s · the bridge saves ${saving.toFixed(2)} s and ${BRIDGE_SAVES_METRES} m · the long way is flooded`,
      },
      tags: [
        { x: player.x, y: player.y - 26, dx: -235, dy: -6, head: `DECK HEAT ${deckHeatRate(level).toFixed(1)}%/S`, sub: `COOL ×${COOL_BURN_FACTOR} — stopped lap 3 · tyres ${Math.round(player.tyres.wear)}%` },
        { x: ahead.x, y: ahead.y - 26, dx: -120, dy: 30, head: `MIRA ${formatGap(gap)} AHEAD`, sub: 'same deck · same heat' },
        { x: byName.SOLA.x, y: byName.SOLA.y - 26, dx: -170, dy: 92, head: 'THE LONG WAY', sub: `+${saving.toFixed(2)} s · grip −25% in the flood` },
      ],
      cards: [
        { kicker: 'ONE RULE', head: 'THE LAVA RISES EVERY LAP', sub: `lap 5: deck ${deckHeatRate(level).toFixed(1)}%/s · the switch is flooded`, sub2: `lava pressure ${lavaPressurePct(level)}% — the highest it gets` },
        { kicker: 'THE GAMBLE', head: `BRIDGE SAVES ${saving.toFixed(2)} S`, sub: `${BRIDGE_SAVES_METRES} m shorter — paid for in tyres`, sub2: `cool compound pays ${(deckHeatRate(level) * COOL_BURN_FACTOR).toFixed(1)}%/s up here` },
        { kicker: 'THE FIELD', head: 'FOUR CARS ON THE DECK', sub: 'VESK leads the pack out · MIRA holds second', sub2: `TALO never stopped — ${Math.round(byName.TALO.tyres.wear)}% and burning` },
        { kicker: 'THE LONG WAY', head: 'SOLA SAVES HER TYRES', sub: `${floodMetres(level)} m of the serpent is under lava`, sub2: `grip −25% in the flood — she loses the ${saving.toFixed(2)} s anyway` },
      ],
    };
  }
  if (n === 3) {
    // LAP 5 — the flood. The lava is at its highest, Cinder Switch is
    // under it, and the player (stopped lap 3, on COOL tyres) is
    // chasing MIRA through the water for the last podium place.
    baseRace(race, 44.62);
    // The player is staged right beside the Cinder Switch steam
    // vent — advance the clock to the first moment that vent is
    // puffing hard, so the frame catches the shove itself.
    {
      const vent = race.vents.list[2];
      for (let dt = 0; dt <= 14; dt += 0.05) {
        if (ventActivity(vent, race.time + dt) >= 0.85) { race.time += dt; break; }
      }
    }
    race.lava.level = 4;
    race.eruption.phase = 'done';
    race.eruption.firedLap = 4;
    for (const rock of race.eruption.rocks) rock.landed = true;
    const t = race.player.timing;
    t.splits = [
      { sector: 1, time: 3.42, lap: 4 },
      { sector: 2, time: 3.61, lap: 4 },
      { sector: 3, time: 3.55, lap: 4 },
      { sector: 1, time: 3.41, lap: 5 },
    ];
    t.bestSector = [3.38, 3.49, 3.50];
    t.sector = 2;
    setCar(byName.VESK, { lap: 5, frac: 0.92, lateral: -12, speed: 262, wear: 86, best: 7.28, stops: 1, stopLap: 3, cool: true });
    setCar(byName.TALO, { lap: 5, frac: 0.78, lateral: 14, speed: 255, wear: 62, best: 7.05 });
    setCar(byName.MIRA, { lap: 5, frac: 0.690, lateral: -10, speed: 233, wear: 84, best: 7.40, stops: 1, stopLap: 3, cool: true });
    setCar(race.player, { lap: 5, frac: 0.662, lateral: -6, speed: 268, wear: 74, best: 7.92, stops: 1, stopLap: 3, cool: true });
    race.player.drifting = true;
    race.player.exhaust = true;
    race.player.angle += 0.20;
    seedDriftCloud(smoke, race.player.x, race.player.y, race.player.angle);
    setCar(byName.ORIN, { lap: 5, frac: 0.628, lateral: 16, speed: 244, wear: 93, best: 8.40, stops: 1, stopLap: 2, cool: true });
    setCar(byName.JUNIPER, { lap: 5, frac: 0.55, lateral: -14, speed: 240, wear: 96, best: 8.18, stops: 1, stopLap: 4, cool: true });
    setCar(byName.SOLA, { lap: 5, frac: 0.47, lateral: 10, speed: 236, wear: 92, best: 7.57, stops: 1, stopLap: 4, cool: true });
    setCar(byName.BRAM, { lap: 5, frac: 0.39, lateral: -10, speed: 231, wear: 90, best: 8.03 });
    race.player.timing.lastLap = 8.31;
    const player = race.player;
    const ahead = byName.MIRA;
    const gap = gapSeconds(ahead, player);
    const tow = towTarget(player, race.cars);
    const level = 4;
    const saving = bridgeSavingAtLevel(245, level);
    return {
      screen: 'race',
      rail: true,
      // v11 restage: the camera stepped 58 units west so the frame's
      // left edge stops slicing the MAGMA TYRES board, ORIN's car
      // and the safety car in half — the vent, the player and the
      // flood apex now compose across the middle of the frame.
      cam: { mode: 'zoom', cx: 1042, cy: 512, scale: 1.85, squash: 0.88 },
      banner: {
        title: 'LAP 5/5 · CINDER SWITCH — THE SERPENT IS UNDER LAVA',
        sub: `lava level 5 · flooded tarmac grips at −25% · the bridge saves ${saving.toFixed(2)} s — and burns ${deckHeatRate(level).toFixed(1)}%/s`,
      },
      tags: [
        { x: player.x, y: player.y - 26, dx: -78, head: 'COOL TYRES · 74%', sub: 'stopped lap 3 · deck burn ×0.55' },
        { x: ahead.x, y: ahead.y - 26, dx: -128, dy: 56, head: `MIRA ${formatGap(gap)} AHEAD`, sub: 'in the flood · pace ×0.78' },
        { x: 1087, y: 537, dx: 208, dy: -168, head: 'FLOODING · GRIP −25%', sub: `${floodMetres(level)} m of lava over the apex` },
        { x: 1039, y: 467, dx: -17, dy: -30, head: 'STEAM VENT', sub: 'the puff shoves you wide' },
      ],
      cards: [
        { kicker: 'ONE RULE', head: 'THE LAVA RISES EVERY LAP', sub: `lap 5: deck ${deckHeatRate(level).toFixed(1)}%/s · the switch is flooded`, sub2: `lava pressure ${lavaPressurePct(level)}% — the highest it gets` },
        { kicker: 'NEAREST RIVAL', head: `MIRA ${formatGap(gap)} AHEAD`, sub: tow ? `slipstream in ${Math.max(0, Math.round((tow.dist - 46) * 3.4))} m at ${kmh(player)} km/h` : 'she is in the flood — closing at full pace', sub2: `closing at ${((kmh(player) - kmh(ahead)) / 3.6).toFixed(1)} m/s — same water, more pace` },
        { kicker: 'FLOOD · PHYSICS', head: 'GRIP −25% IN THE FLOOD', sub: `${floodMetres(level)} m of lava over the apex · lap 5 of 5`, sub2: `the bridge saves ${saving.toFixed(2)} s tonight` },
        { kicker: 'YOUR STOP', head: 'LAP-3 STOP · COOL COMPOUND', sub: 'fresh tyres while the deck was 9.0%/s', sub2: `cool deck burn ${deckHeatRate(level).toFixed(1)} → ${(deckHeatRate(level) * COOL_BURN_FACTOR).toFixed(1)}%/s` },
      ],
    };
  }
  if (n === 4) {
    // LAP 4 — the eruption. The lava has just reached level 3, sector
    // 2 is under a rockfall, VESK has already been hit on the deck,
    // and the next rock is telegraphed beside MIRA in the serpent.
    baseRace(race, 33.40);
    race.lava.level = 3;
    // Choose the staged instant around a rock that falls INSIDE the
    // camera's sector (fracs .52–.66): the frame freezes 0.7 s before
    // it lands, so its telegraph circle is already swelling.
    let incoming = null;
    let bestScore = Infinity;
    for (const rock of race.eruption.rocks) {
      if (rock.frac < 0.52 || rock.frac > 0.66) continue;
      const score = Math.abs(rock.landAt - (TELEGRAPH_SECONDS + 6.0));
      if (score < bestScore) { bestScore = score; incoming = rock; }
    }
    const elapsed = Math.max(1.2, incoming.landAt - TELEGRAPH_SECONDS - 0.7);
    stageEruption(race.eruption, elapsed);
    race.player.timing.splits = [{ sector: 1, time: 3.52, lap: 4 }];
    race.player.timing.bestSector = [3.38, 3.49, 3.50];
    race.player.timing.sector = 2;
    setCar(byName.VESK, { lap: 4, frac: 0.56, path: shortcutPath, lateral: 10, speed: 198, wear: 58, best: 7.28, stops: 1, stopLap: 3, cool: true });
    byName.VESK.angle += 0.55;
    byName.VESK.spin = 1.1;
    seedDriftCloud(smoke, byName.VESK.x, byName.VESK.y, byName.VESK.angle);
    race.eruption.hits.push({ car: 'VESK', at: 31.9, tyresAfter: 58 });
    setCar(race.player, { lap: 4, frac: 0.64, path: shortcutPath, lateral: -6, speed: 258, wear: 88, best: 7.92, stops: 1, stopLap: 3, cool: true });
    race.player.onBridge = true;
    race.player.streaks = true;
    race.player.timing.lastLap = 8.31;
    setCar(byName.TALO, { lap: 4, frac: 0.71, path: shortcutPath, lateral: 4, speed: 262, wear: 52, best: 7.05 });
    byName.TALO.streaks = true;
    setCar(byName.ORIN, { lap: 4, frac: 0.53, lateral: 15, speed: 229, wear: 90, best: 8.40, stops: 1, stopLap: 2, cool: true });
    // MIRA is placed by the eruption itself: beside the chosen rock,
    // swerving away from its telegraph circle — so the tag, the
    // circle and the car agree.
    setCar(byName.MIRA, { lap: 4, frac: incoming.frac, lateral: 0, speed: 233, wear: 90, best: 7.40, stops: 1, stopLap: 3, cool: true });
    {
      const vx = byName.MIRA.x - incoming.x;
      const vy = byName.MIRA.y - incoming.y;
      const vl = Math.hypot(vx, vy) || 1;
      byName.MIRA.x = incoming.x + (vx / vl) * 42;
      byName.MIRA.y = incoming.y + (vy / vl) * 42;
      byName.MIRA.angle += 0.30;
    }
    setCar(byName.SOLA, { lap: 4, frac: 0.68, lateral: 12, speed: 238, wear: 71, best: 7.57 });
    byName.SOLA.streaks = true;
    byName.MIRA.streaks = true;
    setCar(byName.JUNIPER, { lap: 4, frac: 0.80, lateral: 14, speed: 246, wear: 88, best: 8.18 });
    byName.JUNIPER.streaks = true;
    setCar(byName.BRAM, { lap: 4, frac: 0.42, lateral: -10, speed: 234, wear: 90, best: 8.03 });
    const level = 3;
    const saving = bridgeSavingAtLevel(245, level);
    const player = race.player;
    // Deck-heat tag anchor: a point on the deck itself, from the
    // shortcut sample nearest mainFrac 0.56 — never a magic number.
    let deckAnchor = { x: 0, y: 0 };
    let bestD = Infinity;
    for (const p of shortcutPath.samples) {
      const d = Math.abs(p.mainS - 0.56 * mainPath.length);
      if (d < bestD) { bestD = d; deckAnchor = p; }
    }
    const tags = [
      { x: byName.VESK.x, y: byName.VESK.y - 26, dx: -213, dy: 10, head: 'ROCK HIT', sub: `spin · tyres −${ROCK_TYRE_DAMAGE}%` },
      { x: player.x, y: player.y - 26, head: `BRIDGE −${saving.toFixed(2)} S`, sub: `${BRIDGE_SAVES_METRES} m shorter · COOL ×0.55` },
      { x: deckAnchor.x, y: deckAnchor.y, dx: -228, dy: 26, head: 'DECK HEAT', sub: `TYRES +${deckHeatRate(level).toFixed(1)}%/S` },
    ];
    if (incoming) {
      tags.push({ x: incoming.x, y: incoming.y, dx: 96, dy: -64, head: 'INCOMING', sub: 'get out of the circle' });
    }
    // The flood is already creeping over the Switch on lap 4 —
    // tag it where it lies, clear of SOLA's car on the main road.
    tags.push({ x: 1085, y: 555, dx: 130, dy: -30, head: 'THE SWITCH IS FLOODING', sub: `${floodMetres(level)} m under lava · grip −25%` });
    return {
      screen: 'race',
      rail: true,
      cam: { mode: 'zoom', cx: 990, cy: 405, scale: 1.45, squash: 0.90 },
      banner: {
        title: 'ERUPTION — SECTOR 2 · ROCKFALL OVER THE SPLIT',
        sub: `a hit costs a spin and −${ROCK_TYRE_DAMAGE}% tyres · ash follows: grip −8% for 10 s · the deck burns ${deckHeatRate(level).toFixed(1)}%/s on lap 4`,
      },
      tags,
      cards: [
        { kicker: 'ONE RULE', head: 'WHEN IT ERUPTS, GET OUT', sub: 'the circles show where the rocks land', sub2: `telegraph ${TELEGRAPH_SECONDS} s · ash cloud ${ASH_SECONDS} s` },
        { kicker: 'ERUPTION', head: `${ROCK_COUNT} ROCKS · SECTOR 2`, sub: `a hit = spin + −${ROCK_TYRE_DAMAGE}% tyres · ash −8% grip after`, sub2: 'VESK took one on the deck — tyres 58%' },
        { kicker: 'DECK · LAP 4', head: `BURNS ${deckHeatRate(level).toFixed(1)}%/S`, sub: `bridge saves ${saving.toFixed(2)} s · the long way is flooded`, sub2: `cool compound pays ${(deckHeatRate(level) * COOL_BURN_FACTOR).toFixed(1)}%/s up here` },
        { kicker: 'STRATEGY', head: 'VESK STOPPED LAP 3', sub: 'cool ×0.55 · TALO no-stop: 52% and burning', sub2: 'you stopped lap 3 too — same cool ×0.55' },
      ],
    };
  }
  // Shot 5 (not a submitted screenshot): the finish of the canonical
  // exhibition race — run the real sim (autopilot player, pit
  // personalities, the eruption) and lay its own classification over
  // the results screen, as a player sees it after a race.
  if (n !== 5) return { screen: 'title' };
  const ex = runExhibitionRace(race.seed || 7);
  // Tripwire: the committed sim summary must describe this same race.
  if (JSON.stringify(ex.finishOrder) !== JSON.stringify(SIM_SUMMARY.race.finishOrder)
    || JSON.stringify(ex.stops) !== JSON.stringify(SIM_SUMMARY.race.stops)) {
    console.warn('sim-summary drift: regenerate game/src/sim-summary.js (tools/run-sim-summary.mjs)');
  }
  race.time = ex.duration;
  race.lava.level = 4;
  race.eruption = ex.race.eruption;
  race.weather = ex.race.weather;
  const orderIndex = Object.fromEntries(ex.finishOrder.map((name, i) => [name, i]));
  for (const car of race.cars) {
    const src = ex.byName[car.name];
    const i = orderIndex[car.name];
    car.timing.lap = 6;
    car.timing.bestLap = src.timing.bestLap;
    car.timing.lastLap = src.timing.lastLap;
    car.tyres.wear = src.tyres.wear;
    car.tyres.cool = src.tyres.cool;
    car.stops = src.stops;
    car.lastStopLap = src.lastStopLap;
    car.pitSeconds = src.pitSeconds;
    car.finished = true;
    car.finishTime = src.finishTime;
    car.speed = 120 - i * 6;
    placeOnPath(car, mainPath, 0.03 + i * 0.028, (i % 2 === 0 ? -1 : 1) * 13);
    car.progress = 5 + 0.03 + i * 0.001;
  }
  race.over = true;
  const rows = resultsRows(race);
  const story = strategyStory(rows);
  const cup = createCup();
  addResult(cup, ex.finishOrder);
  const racePoints = {};
  ex.finishOrder.forEach((name, i) => { racePoints[name] = pointsFor(i + 1); });
  return { screen: 'results', cup: { table: standingsTable(cup), racePoints }, story };
}

export function resultsRows(race) {
  const done = [...race.cars].sort((a, b) => (a.finishTime ?? 1e9) - (b.finishTime ?? 1e9));
  const winner = done[0];
  return done.map((car, i) => ({
    pos: i + 1,
    car,
    timeLabel: car.finishTime ? formatTime(car.finishTime) : 'DNF',
    gapLabel: i === 0 ? '5 LAPS' : `+${(car.finishTime - winner.finishTime).toFixed(2)} S`,
  }));
}
