// render.js — the frame composer. The world is drawn by the look/ and
// scene/ modules under a camera; the HUD is drawn by the hud/ modules
// as fixed frame bars around it. Nothing floats over the road: top
// bar, bottom bar, and on gameplay shots a timing rail at the right.

import { drawSea } from './look/sea.js';
import { drawIsland } from './look/island.js';
import { drawAsphalt } from './look/asphalt.js';
import { drawKerbs } from './look/kerbs.js';
import { drawLavaRiver } from './look/lava-river.js';
import { drawBridgeDeck } from './look/bridge-deck.js';
import { drawStartLine, drawGates } from './look/start-line.js';
import { drawBoostPads } from './look/pad-glow.js';
import { drawGrandstand, drawHairpinStand } from './look/crowd.js';
import { drawPitBuildings, drawPitLaneSurface, drawPitStopScene } from './look/pit-buildings.js';
import { drawPitLane } from './look/pit-lane.js';
import { drawFlood } from './scene/flood-pools.js';
import { drawEruptionFx, drawEruptionVignette } from './scene/eruption-fx.js';
import { drawCornerLabels } from './look/corner-labels.js';
import { drawParticles, drawSpeedFx } from './look/particles-draw.js';
import { drawVolcano, drawVolcanoPlume } from './scene/volcano.js';
import { drawPalms } from './scene/palms.js';
import { drawRocks } from './scene/rocks.js';
import { drawPitVillage } from './scene/pit-village.js';
import { drawSteamVents } from './scene/steam-vents.js';
import { drawAsh } from './scene/ashfall.js';
import { drawSeaSparkle, drawFoam } from './look/foam-edge.js';
import { drawCoastline } from './look/coastline.js';
import { drawBoats } from './scene/boats.js';
import { drawBuoys } from './scene/buoys.js';
import { drawLighthouse } from './scene/lighthouse.js';
import { drawSkyBits } from './scene/sky-bits.js';
import { drawEmberCracks } from './look/ember-cracks.js';
import { drawTrackside } from './look/trackside.js';
import { drawCloudShadows } from './scene/cloud-shadows.js';
import { drawLongShadows, drawCarShadows } from './look/long-shadows.js';
import { drawExhaust } from './feel/exhaust-puffs.js';
import { drawGantry } from './scene/gantry.js';
import { drawEmbers } from './feel/ember-particles.js';
import { drawDuskLight } from './scene/dusk-light.js';
import { drawCar } from './cars/car-sprite.js';
import { sceneRect, makeCamera, applyCamera, endCamera } from './feel/camera.js';
import { drawTopBar } from './hud/top-bar.js';
import { drawMasthead, drawResultsBar } from './hud/masthead.js';
import { drawBottomShell, drawSpecLine } from './hud/bottom-bar.js';
import { drawTeachingCards, buildLiveCards } from './hud/teaching-cards.js';
import { drawTimingRail } from './hud/timing-rail.js';
import { drawEventBanner, drawCoverTitle } from './hud/event-banner.js';
import { drawMessageFlash } from './hud/message-flash.js';
import { drawTags, buildLiveTags } from './hud/action-tags.js';
import { drawPressEnter } from './hud/press-enter.js';
import { drawClassification, drawCupStandings, drawStrategyStory } from './hud/results-table.js';
import { strategyStory } from './race/strategy-story.js';
import { text } from './look/panel.js';
import { INK, INK_SOFT, FONT_UI } from './look/palette.js';
import { pointsLine } from './cup/points-table.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_RACE = 'race';
export const SCREEN_RESULTS = 'results';
export const ENTRY_TITLE = 'EMBER GP — A GRAND PRIX CUT FROM PAPER: THE VOLCANO IS WAKING UP — every lap the lava rises (deck heat 5.2→13.6%/s, the Serpent floods, one eruption); pit for COOL tyres or hold your position · 8 drivers · 5 laps · 12 corners · 2 routes · pit stops · 3 steam vents · a 6-round cup';

/** The island and everything on it, under one camera. */
export function drawWorld(ctx, race, t, smoke, cam, withLabels) {
  drawSea(ctx, cam.rect);
  applyCamera(ctx, cam);
  drawSeaSparkle(ctx);
  drawIsland(ctx);
  drawFoam(ctx);
  drawCoastline(ctx);
  drawBoats(ctx);
  drawBuoys(ctx);
  drawLighthouse(ctx);
  drawSkyBits(ctx);
  drawLavaRiver(ctx, t, race.lava ? race.lava.level : 0);
  drawEmberCracks(ctx, t);
  drawVolcano(ctx, t);
  drawAsphalt(ctx);
  drawKerbs(ctx);
  drawPitLane(ctx);
  // The staged cover's lane surface (cover staging only): the
  // whole pit band repainted in pale concrete at lane depth, so
  // the lane stops reading as a continuation of the road. Live
  // races and every other staging keep the grey lane.
  if (race && race.pitStopStaged) drawPitLaneSurface(ctx);
  drawFlood(ctx, race.lava ? race.lava.level : 0);
  drawBridgeDeck(ctx, t);
  drawVolcanoPlume(ctx, t);
  drawLongShadows(ctx);
  drawStartLine(ctx);
  drawGates(ctx, withLabels);
  drawGantry(ctx);
  drawBoostPads(ctx, t);
  drawGrandstand(ctx);
  drawHairpinStand(ctx);
  drawPitBuildings(ctx, withLabels);
  // The staged pit stop (cover staging only): a set piece in the
  // lane in front of box 2. Live races and every other staging
  // leave the lane as it was.
  if (race && race.pitStopStaged) drawPitStopScene(ctx);
  drawPitVillage(ctx);
  drawTrackside(ctx);
  drawPalms(ctx);
  drawRocks(ctx);
  drawSteamVents(ctx, race);
  if (withLabels) drawCornerLabels(ctx);
  drawParticles(ctx, smoke);
  drawEruptionFx(ctx, race, t);
  const order = [...race.cars].sort((a, b) => a.y - b.y);
  drawCarShadows(ctx, order);
  for (const car of order) drawSpeedFx(ctx, car);
  for (const car of order) {
    drawCar(ctx, car, car === race.player);
    if (car.exhaust) drawExhaust(ctx, car);
  }
  drawEmbers(ctx, t);
  drawCloudShadows(ctx);
  if (race.weather && race.weather.kind === 'ashfall') drawAsh(ctx, race.ashParts, t);
  endCamera(ctx);
  drawDuskLight(ctx, cam);
  drawEruptionVignette(ctx, race, cam.rect, t);
}

export function drawTitleScreen(ctx, race, t) {
  const rect = sceneRect(false);
  const cam = makeCamera(rect, { mode: 'wide' });
  drawWorld(ctx, race, t, null, cam, true);
  drawMasthead(ctx);
  drawBottomShell(ctx);
  text(ctx, 'ARROWS / WASD — DRIVE · ↓ IN THE PIT LANE — STOP', 16, 668, `800 13.5px ${FONT_UI}`, INK);
  text(ctx, 'SPACE — HANDBRAKE DRIFT · PADS — BOOST', 16, 692, `600 12px ${FONT_UI}`, INK_SOFT);
  drawPressEnter(ctx, 640, 658, 'PRESS ENTER TO RACE');
  text(ctx, '8 DRIVERS ON THE GRID BELOW', 1264, 668, `800 13.5px ${FONT_UI}`, INK, 'right');
  text(ctx, 'PIT FOR TYRES OR HOLD YOUR POSITION — WHEN IT ERUPTS, GET OUT OF THE SECTOR', 1264, 692, `600 12px ${FONT_UI}`, INK_SOFT, 'right');
  drawSpecLine(ctx, 714);
}

export function drawRaceScreen(ctx, race, t, smoke, staged) {
  const rail = !staged || staged.rail !== false;
  const rect = sceneRect(rail);
  const cam = makeCamera(rect, (staged && staged.cam) || { mode: 'wide' });
  drawWorld(ctx, race, t, smoke, cam, false);
  if (rail) drawTimingRail(ctx, race);
  drawTopBar(ctx, race);
  drawBottomShell(ctx);
  if (staged && staged.cover) drawCoverTitle(ctx, rect, staged.cover);
  else if (staged && staged.banner) drawEventBanner(ctx, rect, staged.banner.title, staged.banner.sub);
  else drawMessageFlash(ctx, rect, race);
  drawTags(ctx, cam, (staged && staged.tags) || buildLiveTags(race));
  drawTeachingCards(ctx, (staged && staged.cards) || buildLiveCards(race));
  drawSpecLine(ctx, 714);
}

export function drawResultsScreen(ctx, race, rows, cupData, storyData) {
  const rect = sceneRect(false);
  const cam = makeCamera(rect, { mode: 'wide' });
  drawWorld(ctx, race, 0, null, cam, false);
  ctx.fillStyle = 'rgba(18,14,24,0.45)';
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  drawResultsBar(ctx);
  drawBottomShell(ctx);
  const carsByName = Object.fromEntries(race.cars.map((c) => [c.name, c]));
  drawClassification(ctx, rows, race.player, 56, 92, 660);
  if (cupData) drawCupStandings(ctx, cupData.table, carsByName, race.player.name, cupData.racePoints, 748, 92, 476);
  drawStrategyStory(ctx, storyData || strategyStory(rows), 56, 484, 1168);
  drawPressEnter(ctx, 386, 560, 'PRESS ENTER TO RACE AGAIN');
  const winner = rows[0];
  const playerRow = rows.find((r) => r.car === race.player);
  text(ctx, `${winner.car.name} WINS THE EMBER GP · YOU FINISH P${playerRow.pos} · ${pointsLine()}`, 640, 672, `800 13px ${FONT_UI}`, INK, 'center');
  drawSpecLine(ctx, 714);
}
