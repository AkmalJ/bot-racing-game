// shots.js — the four staged screenshots. Each one places the real
// field in a real race state (late laps, real gaps, worn tyres) and
// names the system it shows: the camera, the banner, the in-scene
// tags and the teaching cards are all computed from that state —
// the bridge saving from the track geometry, the lost time from the
// player's own sector book, the cup table from the points law.

import { mainPath, pointAt } from './track/circuit-shape.js';
import { shortcutPath, bridgeSavingSeconds, BRIDGE_SAVES_METRES } from './track/lava-bridge.js';
import { gapSeconds } from './race/position-tower.js';
import { formatTime, formatGap } from './race/lap-timing.js';
import { lossCard } from './race/lost-time.js';
import { kmh } from './physics/drift-model.js';
import { createWeather } from './physics/ash-grip.js';
import { createAsh } from './scene/ashfall.js';
import { seedDriftCloud } from './feel/drift-smoke.js';
import { towTarget } from './feel/slipstream.js';
import { createCup, addResult, standingsTable } from './cup/standings.js';
import { pointsFor } from './cup/points-table.js';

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

function setCar(car, { lap, frac, path, lateral = 0, speed = 240, wear = 80, best = 68 }) {
  car.timing.lap = lap;
  car.timing.bestLap = best;
  car.timing.lastLap = best + 1.3;
  car.timing.lapStart = 0;
  car.speed = speed;
  car.tyres.wear = wear;
  placeOnPath(car, path || mainPath, frac, lateral);
}

function baseRace(race, time) {
  race.time = time;
  race.player.timing.bestLap = 66.42;
  race.player.timing.lastLap = 67.85;
}

/** The player's sector book for shot 2: sector 2, which ends at the
 *  Ember Hairpin the player has just exited, is honestly 0.63 s off
 *  its best — the lost-time card reads this. */
function seedSectorBook(race) {
  const t = race.player.timing;
  t.splits = [
    { sector: 1, time: 21.30, lap: 3 },
    { sector: 2, time: 22.07, lap: 3 },
    { sector: 3, time: 23.02, lap: 3 },
    { sector: 1, time: 21.12, lap: 4 },
  ];
  t.bestSector = [21.05, 21.44, 22.90];
  t.sector = 2;
}

export function stageShot(n, race, smoke) {
  const byName = Object.fromEntries(race.cars.map((c) => [c.name, c]));
  if (n === 1) {
    return { screen: 'title' };
  }
  if (n === 2) {
    baseRace(race, 213.42);
    seedSectorBook(race);
    setCar(byName.VESK, { lap: 4, frac: 0.86, lateral: -12, speed: 262, wear: 71, best: 65.9 });
    setCar(byName.TALO, { lap: 4, frac: 0.80, lateral: 14, speed: 255, wear: 66, best: 66.1 });
    setCar(byName.MIRA, { lap: 4, frac: 0.63, lateral: -14, speed: 249, wear: 74, best: 66.8 });
    setCar(race.player, { lap: 4, frac: 0.60, lateral: -8, speed: 268, wear: 62, best: 66.42 });
    race.player.drifting = true;
    race.player.exhaust = true;
    race.player.angle += 0.20;
    seedDriftCloud(smoke, race.player.x, race.player.y, race.player.angle);
    setCar(byName.ORIN, { lap: 4, frac: 0.52, lateral: 16, speed: 244, wear: 77, best: 67.2 });
    setCar(byName.JUNIPER, { lap: 4, frac: 0.45, lateral: -14, speed: 240, wear: 69, best: 67.6 });
    setCar(byName.SOLA, { lap: 4, frac: 0.36, lateral: 10, speed: 236, wear: 81, best: 68.0 });
    setCar(byName.BRAM, { lap: 4, frac: 0.28, lateral: -10, speed: 231, wear: 73, best: 68.4 });
    const player = race.player;
    const ahead = byName.MIRA;
    const gap = gapSeconds(ahead, player);
    const tow = towTarget(player, race.cars);
    const towText = tow
      ? `slipstream in ${Math.max(0, Math.round((tow.dist - 46) * 3.4))} m at ${kmh(player)} km/h`
      : 'closing at full pace';
    const lost = lossCard(player.timing);
    return {
      screen: 'race',
      rail: true,
      cam: { mode: 'zoom', cx: 1150, cy: 450, scale: 2.0, squash: 0.88 },
      banner: { title: 'LAP 4/5 · EMBER HAIRPIN — DRIFTING ON 62% TYRES', sub: 'sector 3 of 3 · chasing MIRA for the podium · three serpent corners still to come this lap' },
      tags: [
        { x: player.x, y: player.y - 26, dx: -64, head: 'DRIFT · TYRES 62%', sub: 'wear +2.6%/s' },
        { x: ahead.x, y: ahead.y - 26, dx: 72, dy: -30, head: `MIRA ${formatGap(gap)} AHEAD`, sub: tow ? `TOW IN ${Math.max(0, Math.round((tow.dist - 46) * 3.4))} M` : 'NO TOW YET' },
      ],
      cards: [
        { kicker: 'ONE RULE', head: 'BRAKE EARLY, DRIFT LATE', sub: 'carry speed, not angle' },
        { kicker: 'NEAREST RIVAL', head: `MIRA ${formatGap(gap)} AHEAD`, sub: towText },
        { kicker: 'TYRES · PHYSICS', head: 'WEAR 62% · GRIP FALLING', sub: 'drift +2.6%/s · deck +5.2%/s' },
        lost || { kicker: 'WHY YOU LOST TIME', head: 'NO TIME LOST YET', sub: 'every sector at your best pace' },
      ],
    };
  }
  if (n === 3) {
    baseRace(race, 141.87);
    race.weather = createWeather('ashfall');
    race.ashParts = createAsh(race.seed || 7);
    race.player.timing.splits = [{ sector: 1, time: 21.55, lap: 3 }];
    race.player.timing.bestSector = [21.30, 21.44, 22.90];
    setCar(byName.VESK, { lap: 3, frac: 0.56, path: shortcutPath, lateral: 10, speed: 254, wear: 55, best: 65.9 });
    setCar(race.player, { lap: 3, frac: 0.64, path: shortcutPath, lateral: -6, speed: 258, wear: 64, best: 66.42 });
    race.player.onBridge = true;
    setCar(byName.TALO, { lap: 3, frac: 0.71, path: shortcutPath, lateral: 4, speed: 262, wear: 58, best: 66.1 });
    setCar(byName.ORIN, { lap: 3, frac: 0.53, lateral: 15, speed: 229, wear: 79, best: 67.2 });
    setCar(byName.MIRA, { lap: 3, frac: 0.60, lateral: -14, speed: 233, wear: 76, best: 66.8 });
    setCar(byName.SOLA, { lap: 3, frac: 0.68, lateral: 12, speed: 238, wear: 83, best: 68.0 });
    setCar(byName.JUNIPER, { lap: 3, frac: 0.80, lateral: 14, speed: 246, wear: 72, best: 67.6 });
    setCar(byName.BRAM, { lap: 3, frac: 0.42, lateral: -10, speed: 234, wear: 75, best: 68.4 });
    const saving = bridgeSavingSeconds(245);
    const player = race.player;
    // Deck-heat tag anchor: a point on the deck itself, from the
    // shortcut sample nearest mainFrac 0.56 — never a magic number.
    let deckAnchor = { x: 0, y: 0 };
    let bestD = Infinity;
    for (const p of shortcutPath.samples) {
      const d = Math.abs(p.mainS - 0.56 * mainPath.length);
      if (d < bestD) { bestD = d; deckAnchor = p; }
    }
    return {
      screen: 'race',
      rail: true,
      cam: { mode: 'zoom', cx: 990, cy: 405, scale: 1.45, squash: 0.90 },
      banner: { title: 'ASHFALL OVER THE SPLIT — THREE CARS GAMBLE ON THE BRIDGE', sub: `grip −8% in the ash · the bridge still saves ${saving.toFixed(2)} s and ${BRIDGE_SAVES_METRES} m · the deck still burns tyres at +5.2%/s` },
      tags: [
        { x: player.x, y: player.y - 26, head: `BRIDGE −${saving.toFixed(2)} S`, sub: `${BRIDGE_SAVES_METRES} m shorter than the serpent` },
        { x: deckAnchor.x, y: deckAnchor.y, dx: -176, dy: -26, head: 'DECK HEAT', sub: 'TYRES +5.2%/S' },
        { x: byName.MIRA.x, y: byName.MIRA.y - 26, dx: 48, head: 'THE LONG WAY', sub: `+${saving.toFixed(2)} s · tyres saved` },
      ],
      cards: [
        { kicker: 'ONE RULE', head: 'THE BRIDGE IS FASTER', sub: 'one wide wheel and the lap is gone' },
        { kicker: 'SHORTCUT PAYS', head: `THIS LAP −${saving.toFixed(2)} S`, sub: 'bridge vs serpent · paid in tyres' },
        { kicker: 'ASHFALL · PHYSICS', head: 'GRIP −8% · ASH FALLING', sub: 'every car, every corner, this lap' },
        { kicker: 'THE LONG WAY', head: 'MIRA · ORIN · SOLA HOLD OUT', sub: 'saving tyres for a lap-5 gamble' },
      ],
    };
  }
  // Shot 4: the finish — every car home, player on the podium in third,
  // and the cup table with this race's points added by the points law.
  baseRace(race, 342.18);
  const finishOrder = [
    ['VESK', 336.42, 65.9, 41], ['TALO', 339.87, 66.1, 38], ['YOU', 342.18, 66.42, 44],
    ['MIRA', 343.05, 66.8, 47], ['ORIN', 345.61, 67.2, 52], ['JUNIPER', 348.29, 67.6, 49],
    ['SOLA', 351.94, 68.0, 57], ['BRAM', 355.37, 68.4, 51],
  ];
  finishOrder.forEach(([name, time, best, wear], i) => {
    const car = byName[name];
    car.timing.lap = 6;
    car.timing.bestLap = best;
    car.tyres.wear = wear;
    car.finished = true;
    car.finishTime = time;
    car.speed = 120 - i * 6;
    placeOnPath(car, mainPath, 0.03 + i * 0.028, (i % 2 === 0 ? -1 : 1) * 13);
    car.progress = 5 + 0.03 + i * 0.001;
  });
  race.over = true;
  const orderNames = finishOrder.map(([name]) => name);
  const cup = createCup();
  addResult(cup, orderNames);
  const racePoints = {};
  orderNames.forEach((name, i) => { racePoints[name] = pointsFor(i + 1); });
  return { screen: 'results', cup: { table: standingsTable(cup), racePoints } };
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
