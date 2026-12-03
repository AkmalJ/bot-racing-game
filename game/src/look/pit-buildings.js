// pit-buildings.js — the pit complex on the infield above the harbour
// straight: four pit boxes with coloured roofs, open fronts and tiny
// crew silhouettes waiting in the shade, and the lane's name lettered
// on the basalt above them. Since the volcano woke up the crews earn
// their keep: the lane in front of these boxes (look/pit-lane.js) is
// where a stop for COOL tyres is won or lost.

import { text, rr } from './panel.js';
import { CREAM, FONT_UI } from './palette.js';
import { tiltFor } from './paper.js';
import { handRRPath } from './handcut.js';
import { mainPath, pointAt } from '../track/circuit-shape.js';
import { PIT_ENTRY_FRAC, PIT_EXIT_FRAC } from '../sim/pit-strategy.js';

const BUNTING_COLOURS = ['#ef476f', '#ffd23f', '#4cc9f0', '#06d6a0', '#f77f00'];

/** Bunting strung across the pit lane on two poles south of the
 *  boxes: race-day dressing over the lane the stops are made in. */
function drawLaneBunting(ctx) {
  const y = 552;
  ctx.strokeStyle = '#3a3230';
  ctx.lineWidth = 2;
  for (const px of [592, 840]) {
    ctx.beginPath(); ctx.moveTo(px, y + 12); ctx.lineTo(px, y - 4); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(40,30,24,0.6)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(592, y - 4);
  ctx.quadraticCurveTo(716, y + 12, 840, y - 4);
  ctx.stroke();
  for (let i = 0; i < 13; i += 1) {
    const f = (i + 0.5) / 13;
    const bx = 592 + (840 - 592) * f;
    const by = y - 4 + Math.sin(f * Math.PI) * 8.5;
    ctx.fillStyle = BUNTING_COLOURS[i % BUNTING_COLOURS.length];
    ctx.beginPath();
    ctx.moveTo(bx - 4, by);
    ctx.lineTo(bx + 4, by);
    ctx.lineTo(bx, by + 7);
    ctx.closePath(); ctx.fill();
  }
}

const ROOFS = ['#ef476f', '#4cc9f0', '#ffd23f', '#06d6a0'];
const CREWS = [3, 2, 4, 2]; // silhouettes per box

// ---------------------------------------------------------------------------
// THE STOP ITSELF — a staged pit stop in the lane in front of box 2,
// drawn only when a staging asks for it (race.pitStopStaged, set by
// the cover staging): the spare car up on its jack with the front
// offside wheel OFF, three crew in orange working it, tyre stacks
// and the fuel rig along the apron. It is world dressing, not a
// ninth race car: no name, no number, no tower entry — the eight
// drivers are all out on the straight, and this is the crew earning
// their keep on the car that stays home. The lane here runs west
// (path angle ≈ π at frac 0.845, lane centre lat 38 ≈ (665, 563)).
//
// v14.2 — SEPARATION FROM THE ROAD. As first staged, the scene's
// southern pieces (the loose wheel, the kneeling crew) sat a hair
// north of the dashed line on grey (#615a55) nearly identical to
// the road's (#5b5552), so the stopped car read as parked ON the
// racing surface. Two staged-layer defences now keep it in the
// lane: the whole scene is drawn through a small scale-and-lift
// (0.82 about (665, 550), lifted 4 north) that pulls every piece
// clear of the line, and a pit wall runs along the lane's road
// edge under the boxes — cream with red blocks and a dark cut
// edge, following the path at lat ≈ 24 — so lane and track read
// as two surfaces with a wall between them, not one grey sheet.

const STOP = { x: 665, y: 562 }; // the stopped car, lane centre

/** A point on the path's lateral offset line, the way pit-lane.js
 *  builds the lane band. */
function latPoint(frac, lat) {
  const p = pointAt(mainPath, frac * mainPath.length);
  return [p.x + -p.dy * lat, p.y + p.dx * lat];
}

function strokeLat(ctx, lat, f0, f1) {
  ctx.beginPath();
  for (let i = 0; i <= 40; i += 1) {
    const [x, y] = latPoint(f0 + (f1 - f0) * (i / 40), lat);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

/** v14.3 — THE LANE GETS ITS OWN SURFACE. v14.2 separated the
 *  stop from the road by placement and a wall, but the lane's
 *  surface stayed the road's own asphalt (#615a55 against the
 *  track's #5b5552), so the two still read as one merged grey
 *  sheet with a kerb on it. This pass — called from render.js
 *  immediately after drawPitLane, gated on the same
 *  race.pitStopStaged flag — repaints the ENTIRE band (the full
 *  pit stretch, lat 20–56, entry blend to exit blend) in opaque
 *  pale warm concrete, so no lane-grey touches road-grey anywhere
 *  the cover shows. It runs at lane depth, before the buildings:
 *  the boxes and their bunting draw over the concrete, exactly as
 *  they stood over the grey, and the wall and the stop draw over
 *  it later in drawPitStopScene. Stall lines mark the four boxes'
 *  working stalls on the new surface, and the dashed boundary
 *  line is repainted on the concrete (the fill covers the one
 *  pit-lane.js laid on the grey). */
export function drawPitLaneSurface(ctx) {
  const F0 = PIT_ENTRY_FRAC - 0.012;
  const F1 = PIT_EXIT_FRAC + 0.012;
  // v14.5 — THE ROAD FLOWS IN AND OUT. Through v14.4 the band
  // (grey base and concrete alike) ended at F0/F1 in a straight
  // cross-cut, so the pit road read as a slab that simply stops
  // against the infield at both ends — the "patahan" in the road
  // itself. The concrete now runs PAST both ends in merge
  // tongues: the road-side edge stays on lat 20 (the track's own
  // edge) for the whole span, while the infield edge sweeps down
  // from lat 56 to lat 23 over 0.03 of frac at each end, so the
  // surface narrows along the curve and lies against the track —
  // the pit road visibly leaves the track at its entry and
  // rejoins it at its exit, one continuous road. The painted
  // lines follow the same sweep into the tongues.
  const E = 0.03; // merge tongue length at each end, in frac
  const sweep = (t) => t * t * (3 - 2 * t); // smoothstep
  const prof = (base, tip) => (f) => (f < F0
    ? tip + (base - tip) * sweep((f - (F0 - E)) / E)
    : f > F1
      ? tip + (base - tip) * sweep(((F1 + E) - f) / E)
      : base);
  const northLat = prof(56, 23);
  ctx.beginPath();
  for (let i = 0; i <= 64; i += 1) {
    const f = (F0 - E) + (F1 - F0 + 2 * E) * (i / 64);
    const [x, y] = latPoint(f, 20);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  for (let i = 64; i >= 0; i -= 1) {
    const f = (F0 - E) + (F1 - F0 + 2 * E) * (i / 64);
    const [x, y] = latPoint(f, northLat(f));
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = '#9c8f7a'; // medium warm-grey concrete, opaque —
  // clearly lighter/warmer than the road's dark asphalt, not glaring
  ctx.fill();
  // Stall lines across the apron at the box gaps (boxes at world
  // x 600/658/716/774, each 50 wide): the seams between stalls,
  // painted white on the concrete, under everything that works on it.
  ctx.strokeStyle = 'rgba(252,248,238,0.9)';
  ctx.lineWidth = 2;
  for (const sx of [598, 654, 712, 770, 826]) {
    ctx.beginPath(); ctx.moveTo(sx, 557); ctx.lineTo(sx, 575); ctx.stroke();
  }
  // Solid white edge line along the lane's south edge, just north
  // of the pit wall: the lane's own painted boundary — swept into
  // the merge tongues (v14.5) so the line, like the road, never
  // just stops.
  const strokeProfile = (latFn, f0, f1) => {
    ctx.beginPath();
    for (let i = 0; i <= 64; i += 1) {
      const f = f0 + (f1 - f0) * (i / 64);
      const [x, y] = latPoint(f, latFn(f));
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };
  ctx.strokeStyle = 'rgba(252,248,238,0.95)';
  ctx.lineWidth = 2.6;
  strokeProfile(prof(22.5, 21.4), F0 - E, F1 + E);
  // The dashed boundary line, repainted on the concrete in
  // pit-lane.js's own style, swept into the tongues with it.
  ctx.strokeStyle = 'rgba(247,234,210,0.85)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([14, 10]);
  strokeProfile(prof(21, 20.7), F0 - E, F1 + E);
  ctx.setLineDash([]);
}

/** The pit wall along the lane's road-side edge: a low paper
 *  wall — dark cut edge, cream body, red blocks — sitting inside
 *  the lane band at lat ≈ 24, north of the dashed boundary line,
 *  never over the road. It stands on the concrete
 *  drawPitLaneSurface lays down.
 *
 *  v14.5 — CONTINUOUS, ENTRY TO EXIT. Through v14.4 the wall ran
 *  only across the middle of the lane (fracs 0.80–0.89, in front
 *  of the boxes) and stopped dead at both ends while the concrete
 *  ran on to the entry/exit blends — a visible break ("patahan")
 *  at each end of the assembly. The wall now spans the SAME
 *  stretch as the lane surface itself (PIT_ENTRY_FRAC−0.012 to
 *  PIT_EXIT_FRAC+0.012), following the path curve the whole way,
 *  and each layer tapers over the last ~0.024 of frac at both
 *  ends — three steps down in line width — so the ends ramp into
 *  the entry/exit curves at an angle instead of cutting off
 *  square. The red blocks keep their dash phase across the taper
 *  steps via lineDashOffset, so the block rhythm never restarts. */
function drawPitWall(ctx) {
  const F0 = PIT_ENTRY_FRAC - 0.012;
  const F1 = PIT_EXIT_FRAC + 0.012;
  const T = 0.024; // taper length at each end, in frac
  const layer = (style, lw, lat, dash) => {
    ctx.strokeStyle = style;
    ctx.setLineDash(dash || []);
    const seg = (f0, f1, w) => {
      ctx.lineWidth = w;
      if (dash) ctx.lineDashOffset = -((f0 - F0) * mainPath.length) % (dash[0] + dash[1]);
      strokeLat(ctx, lat, f0, f1);
    };
    let f = F0;
    for (const s of [0.22, 0.45, 0.72]) { const nf = f + T / 3; seg(f, nf, lw * s); f = nf; }
    seg(f, F1 - T, lw);
    f = F1 - T;
    for (const s of [0.72, 0.45, 0.22]) { const nf = f + T / 3; seg(f, nf, lw * s); f = nf; }
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
  };
  ctx.lineCap = 'butt';
  layer('#3a3230', 5.6, 24);
  layer('#efe6d0', 4.2, 24);
  layer('#c23b31', 4.2, 24, [13, 13]);
  layer('rgba(255,252,240,0.55)', 0.9, 26.4);
}

/** One crew figure: paper head + cap over a suit-coloured body.
 *  `kneel` shortens the body and adds the bent leg tick. */
function crewFigure(ctx, x, y, suit, kneel) {
  ctx.fillStyle = 'rgba(30,19,10,0.25)';
  ctx.beginPath(); ctx.ellipse(x + 2, y + 4.5, 4.6, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = suit;
  if (kneel) {
    rr(ctx, x - 2.8, y - 1.5, 5.6, 5.6, 2); ctx.fill();
    ctx.strokeStyle = suit; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x + 1, y + 3.6); ctx.lineTo(x + 5.2, y + 4.6); ctx.stroke();
  } else {
    rr(ctx, x - 2.8, y - 2.5, 5.6, 7.6, 2); ctx.fill();
  }
  ctx.fillStyle = '#2a2018';
  ctx.beginPath(); ctx.arc(x, y - 4.4, 2.7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = suit;
  ctx.beginPath(); ctx.arc(x, y - 5.1, 2.7, Math.PI, Math.PI * 2); ctx.fill();
}

/** A stack of loose tyres on the apron: dark rings piled, the top
 *  one's hub showing. */
function tyreStack(ctx, x, y, n) {
  ctx.fillStyle = 'rgba(30,19,10,0.25)';
  ctx.beginPath(); ctx.ellipse(x + 2, y + 3.5, 8.4, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < n; i += 1) {
    const ty = y - i * 2.3;
    ctx.fillStyle = '#241f22';
    ctx.beginPath(); ctx.ellipse(x, ty, 7.6, 5.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(240,235,220,0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(x, ty, 7.6, 5.6, 0, 0, Math.PI * 2); ctx.stroke();
  }
  const top = y - (n - 1) * 2.3;
  ctx.fillStyle = '#57504e';
  ctx.beginPath(); ctx.ellipse(x, top, 3.4, 2.4, 0, 0, Math.PI * 2); ctx.fill();
}

/** The spare car on its jack, drawn with the race cars' own paper
 *  grammar (look/cars grammar: dark under-piece, colour piece, pale
 *  cut edge) in the crew's cream-and-orange — and one wheel missing,
 *  because that is the whole point of the scene. Local frame: front
 *  is +x; the caller rotates it onto the lane's westward heading,
 *  which puts the missing front wheel on the south side, facing the
 *  road and the viewer. */
function stoppedCar(ctx) {
  ctx.fillStyle = 'rgba(30,19,10,0.20)';
  ctx.beginPath(); ctx.ellipse(6, 8, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(30,19,10,0.26)';
  ctx.beginPath(); ctx.ellipse(4, 5, 20, 12, 0, 0, Math.PI * 2); ctx.fill();
  // Tyres: three on, one off. The off corner keeps its bare hub.
  for (const [tx, ty] of [[-12, -12], [-12, 9], [9, 9]]) {
    ctx.fillStyle = '#241f22';
    rr(ctx, tx, ty, 9, 4.6, 2); ctx.fill();
    ctx.fillStyle = 'rgba(240,235,220,0.8)';
    ctx.beginPath(); ctx.arc(tx + 4.5, ty + 2.3, 1.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#8a8578';
  ctx.beginPath(); ctx.arc(13.5, -9.7, 2.1, 0, Math.PI * 2); ctx.fill();
  const cut = 9091;
  ctx.fillStyle = '#3a3230'; // rear wing piece
  handRRPath(ctx, -18, -11, 5.5, 22, 2, cut + 1, 0.55); ctx.fill();
  ctx.fillStyle = '#3a3230'; // dark under-piece
  handRRPath(ctx, -16, -10.5, 33, 21, 7, cut + 2, 0.85); ctx.fill();
  ctx.fillStyle = '#f2f0e9'; // cream body
  handRRPath(ctx, -14.5, -9, 30, 18, 6, cut + 3, 0.8); ctx.fill();
  ctx.strokeStyle = 'rgba(253,247,231,0.55)';
  ctx.lineWidth = 1.1;
  handRRPath(ctx, -14.5, -9, 30, 18, 6, cut + 3, 0.8); ctx.stroke();
  // Twin orange stripes — the crew's livery, no roundel, no number.
  ctx.fillStyle = '#f77f00';
  ctx.fillRect(-14, -7.4, 29, 3.6);
  ctx.fillRect(-14, 3.8, 29, 3.6);
  ctx.fillStyle = '#3a3230'; // cockpit
  handRRPath(ctx, -4, -6.4, 11, 12.8, 3.4, cut + 4, 0.5); ctx.fill();
  ctx.fillStyle = '#bfe0ea'; // windshield
  handRRPath(ctx, 3.2, -5.2, 5.4, 10.4, 2, cut + 5, 0.45); ctx.fill();
  ctx.fillStyle = '#ffd98f';
  for (const ly of [-6.2, 6.2]) { ctx.beginPath(); ctx.arc(16.6, ly, 1.7, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#e0483a';
  for (const ly of [-6.2, 6.2]) { ctx.beginPath(); ctx.arc(-17.6, ly, 1.5, 0, Math.PI * 2); ctx.fill(); }
}

export function drawPitStopScene(ctx) {
  const SUIT = '#f77f00';
  // The separator first, untransformed, following the path: the
  // pit wall, standing on the pale concrete drawPitLaneSurface
  // laid at lane depth (see drawPitWall).
  drawPitWall(ctx);
  // Then the scene itself, scaled 0.82 about (665, 550) and lifted
  // 4 north, so its southernmost pieces (the loose wheel, the
  // kneeling crew) end clear of the wall and the dashed line.
  ctx.save();
  ctx.translate(STOP.x, 546);
  ctx.scale(0.82, 0.82);
  ctx.translate(-STOP.x, -550);
  // Apron kit first: tyre stacks in front of boxes 1 and 3, the
  // toolbox, the fuel rig against box 2's front.
  tyreStack(ctx, 626, 557, 3);
  tyreStack(ctx, 728, 557, 2);
  ctx.fillStyle = '#241f22'; // one flat spare beside the short stack
  ctx.beginPath(); ctx.ellipse(739, 559, 6.5, 4.8, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#57504e';
  ctx.beginPath(); ctx.ellipse(739, 559, 2.9, 2, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(30,19,10,0.25)';
  rr(ctx, 607, 551, 13, 7, 2); ctx.fill();
  ctx.fillStyle = '#3a3540'; // toolbox
  rr(ctx, 605, 547, 13, 7, 2); ctx.fill();
  ctx.strokeStyle = CREAM; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(608.5, 550.5); ctx.lineTo(614.5, 550.5); ctx.stroke();
  ctx.fillStyle = 'rgba(30,19,10,0.25)';
  rr(ctx, 697, 555, 14, 9, 2); ctx.fill();
  ctx.fillStyle = '#c23b31'; // fuel rig
  rr(ctx, 695, 546, 14, 9, 2); ctx.fill();
  ctx.fillStyle = CREAM;
  rr(ctx, 697, 543.5, 10, 3, 1.5); ctx.fill();
  ctx.fillStyle = '#ffd98f';
  ctx.beginPath(); ctx.arc(705, 550.5, 1.6, 0, Math.PI * 2); ctx.fill();
  // The hose: from the rig, arcing south to the car's rear quarter.
  ctx.strokeStyle = 'rgba(35,32,43,0.8)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(697, 555);
  ctx.quadraticCurveTo(694, 570, 686, 571);
  ctx.stroke();
  // The trolley jack under the car's front, handle trailing south.
  ctx.fillStyle = '#c23b31';
  rr(ctx, 643, 567, 13, 5, 2); ctx.fill();
  ctx.strokeStyle = '#3a3230'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(646, 571); ctx.lineTo(639, 577); ctx.stroke();
  // The car itself, turned onto the lane's westward heading.
  ctx.save();
  ctx.translate(STOP.x, STOP.y);
  ctx.rotate(Math.PI + tiltFor(STOP.x, STOP.y, 0.03));
  stoppedCar(ctx);
  ctx.restore();
  // The wheel that came off, lying flat south of the front corner.
  ctx.fillStyle = 'rgba(30,19,10,0.25)';
  ctx.beginPath(); ctx.ellipse(650, 580, 7, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241f22';
  ctx.beginPath(); ctx.ellipse(648, 577, 6.6, 5, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#57504e';
  ctx.beginPath(); ctx.ellipse(648, 577, 3, 2.1, 0.2, 0, Math.PI * 2); ctx.fill();
  // The crew: one kneeling at the bare hub with the wheel gun, one
  // at the rear quarter on the hose, one behind the car with the
  // fresh tyre standing ready.
  crewFigure(ctx, 639, 575, SUIT, true);
  ctx.fillStyle = '#23202b'; // the wheel gun, pointed at the hub
  rr(ctx, 645, 570, 4.6, 3.2, 1); ctx.fill();
  crewFigure(ctx, 685, 576, SUIT, false);
  crewFigure(ctx, 681, 549, SUIT, false);
  ctx.fillStyle = 'rgba(30,19,10,0.25)';
  ctx.beginPath(); ctx.ellipse(690, 556, 4, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241f22'; // the fresh tyre, upright and waiting
  ctx.beginPath(); ctx.ellipse(689, 553, 3.4, 5.8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#57504e';
  ctx.beginPath(); ctx.ellipse(689, 553, 1.5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
/** The four boxes' footprints, shared with the shadow pass. */
export const PIT_BOXES = ROOFS.map((_, i) => ({ x: 600 + i * 58, y: 522, w: 50, h: 26 }));

export function drawPitBuildings(ctx, withText) {
  drawLaneBunting(ctx);
  const y = 522;
  if (withText) text(ctx, 'PIT LANE · CREWS READY', 716, y - 12, `700 12px ${FONT_UI}`, CREAM, 'center');
  for (let i = 0; i < 4; i += 1) {
    const x = 600 + i * 58;
    // v9: each box was glued down separately — a whisper of tilt
    // per box, about its own centre, so the row stops reading as
    // one stamped strip of four identical units.
    ctx.save();
    ctx.translate(x + 25, y + 13);
    ctx.rotate(tiltFor(x * 3 + i, y, 0.011));
    ctx.translate(-(x + 25), -(y + 13));
    // Dusk shadow, then the ground slab the box stands on — its
    // south face, so the building sits IN the world, not on it.
    ctx.fillStyle = 'rgba(15,12,10,0.32)';
    ctx.fillRect(x + 4, y + 5, 50, 26);
    ctx.fillStyle = '#241f2b';
    ctx.fillRect(x - 2, y + 25, 54, 6);
    ctx.fillStyle = '#3a3540';
    ctx.fillRect(x, y, 50, 26);
    ctx.fillStyle = '#14111a';
    ctx.fillRect(x + 5, y + 10, 40, 16); // open front
    // Crew silhouettes: head + shoulders dots standing in the opening.
    ctx.fillStyle = '#0b0910';
    for (let k = 0; k < CREWS[i]; k += 1) {
      const cx = x + 12 + k * 10;
      ctx.beginPath(); ctx.arc(cx, y + 17, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - 2.6, y + 19, 5.2, 7);
    }
    // The lit interior: a pale paper window where the crew works.
    ctx.fillStyle = 'rgba(255,214,130,0.35)';
    ctx.fillRect(x + 5, y + 10, 40, 16);
    // Roof with a thin lit edge.
    ctx.fillStyle = ROOFS[i];
    ctx.fillRect(x - 3, y - 6, 56, 9);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x - 3, y - 6, 56, 2);
    ctx.restore();
  }
}
