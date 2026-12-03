// circuit-shape.js — the Magma Isle circuit itself: a closed loop of tarmac
// with a shape you can recognise — a harbour straight in the south, a climb
// up the west shore, a fast sweep carved across the volcano's northern
// shoulder, and in the south-east a five-apex serpent that the lava bridge
// cuts straight past. Resampled into evenly spaced samples with headings
// and arc lengths so any car can be placed by distance alone.

export const WORLD = { width: 1280, height: 720 };
export const TRACK_HALF_WIDTH = 46;
export const VOLCANO = { x: 513, y: 264, r: 113 };
export const METRES_PER_UNIT = 3.4; // display scale: 1 world unit = 3.4 m

// The lava river: spills from the crater rim east-south-east across the
// infield, passes under the bridge at mid-deck, and reaches the sea at
// the south-east shore.
export const LAVA_RIVER = [
  [579, 280], [696, 317], [819, 360], [927, 411], [1030, 473], [1138, 529], [1218, 571],
];

// Control points of the main loop, in racing order. From THE SPLIT the
// lap weaves through the serpent — five apexes hugging the east shore —
// while the bridge chord (lava-bridge.js) cuts straight to the landing.
const LOOP_POINTS = [
  [278, 566], [208, 440], [231, 270], [339, 153], [513, 108],
  [711, 114], [889, 162], [1058, 214], [1152, 289], [1091, 374],
  [1181, 458], [1086, 538], [889, 585], [715, 602], [480, 597],
];

// Twelve named corners, at the fraction of the lap nearest each one.
// Fractions measured from the built path (see racing-build-notes v3).
export const CORNERS = [
  { frac: 0.00, name: 'START/FINISH' },
  { frac: 0.058, name: 'CINDER BEND' },
  { frac: 0.128, name: 'ASHFALL RISE' },
  { frac: 0.191, name: 'NORTH GATE' },
  { frac: 0.262, name: 'CRATER CREST' },
  { frac: 0.341, name: 'SUMMIT SWEEP' },
  { frac: 0.483, name: 'THE SPLIT' },
  { frac: 0.532, name: "SERPENT'S ELBOW" },
  { frac: 0.575, name: 'EMBER HAIRPIN' },
  { frac: 0.626, name: "SERPENT'S TAIL" },
  { frac: 0.676, name: 'CINDER SWITCH' },
  { frac: 0.757, name: 'BRIDGE LANDING' },
];

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

function closedCurve(points, stepsPerSpan) {
  const out = [];
  const n = points.length;
  for (let i = 0; i < n; i += 1) {
    const p0 = points[(i + n - 1) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    for (let s = 0; s < stepsPerSpan; s += 1) {
      const t = s / stepsPerSpan;
      out.push([catmullRom(p0[0], p1[0], p2[0], p3[0], t), catmullRom(p0[1], p1[1], p2[1], p3[1], t)]);
    }
  }
  return out;
}

export function openCurve(points, stepsPerSpan) {
  const ext = [points[0], ...points, points[points.length - 1]];
  const out = [];
  for (let i = 1; i < ext.length - 2; i += 1) {
    for (let s = 0; s < stepsPerSpan; s += 1) {
      const t = s / stepsPerSpan;
      out.push([catmullRom(ext[i - 1][0], ext[i][0], ext[i + 1][0], ext[i + 2][0], t),
        catmullRom(ext[i - 1][1], ext[i][1], ext[i + 1][1], ext[i + 2][1], t)]);
    }
  }
  out.push([...points[points.length - 1]]);
  return out;
}

/** Resample vertices into even samples carrying heading + cumulative length. */
export function buildPath(vertices, closed) {
  const raw = [];
  const spans = closed ? vertices.length : vertices.length - 1;
  for (let i = 0; i < spans; i += 1) {
    const a = vertices[i];
    const b = vertices[(i + 1) % vertices.length];
    raw.push({ x: a[0], y: a[1], seg: Math.hypot(b[0] - a[0], b[1] - a[1]) });
  }
  let total = 0;
  for (const p of raw) total += p.seg;
  const count = Math.max(16, Math.round(total / 4));
  const samples = [];
  let vi = 0;
  let used = 0;
  for (let i = 0; i < count; i += 1) {
    const target = (i / count) * total;
    while (vi < raw.length - 1 && used + raw[vi].seg < target) { used += raw[vi].seg; vi += 1; }
    const segLen = raw[vi].seg || 1;
    const f = Math.min(1, Math.max(0, (target - used) / segLen));
    const a = vertices[vi];
    const b = vertices[(vi + 1) % vertices.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    samples.push({ x: a[0] + dx * f, y: a[1] + dy * f, dx: dx / len, dy: dy / len, s: target });
  }
  return { samples, length: total, closed };
}

export function nearestSampleIndex(path, x, y) {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < path.samples.length; i += 1) {
    const p = path.samples[i];
    const d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
    if (d < bestD) { bestD = d; best = i; }
  }
  return best;
}

/** Point and heading at arc distance `s` along a path. */
export function pointAt(path, s) {
  const n = path.samples.length;
  const dist = path.closed ? ((s % path.length) + path.length) % path.length : Math.min(Math.max(s, 0), path.length - 0.001);
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (path.samples[mid].s < dist) lo = mid + 1; else hi = mid;
  }
  const i = Math.max(0, lo - 1);
  const a = path.samples[i];
  const b = path.samples[(i + 1) % n];
  const span = (path.closed ? (b.s - a.s + path.length) % path.length : b.s - a.s) || 1;
  const f = path.closed
    ? Math.min(1, Math.max(0, ((dist - a.s + path.length) % path.length) / span))
    : Math.min(1, Math.max(0, (dist - a.s) / span));
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, dx: a.dx + (b.dx - a.dx) * f, dy: a.dy + (b.dy - a.dy) * f };
}

/** Nearest sample of a path to a world point, with signed lateral offset. */
export function nearestOnPath(path, x, y) {
  const i = nearestSampleIndex(path, x, y);
  const p = path.samples[i];
  const rx = x - p.x;
  const ry = y - p.y;
  return { index: i, sample: p, dist: Math.hypot(rx, ry), lateral: rx * -p.dy + ry * p.dx };
}

export const mainPath = buildPath(closedCurve(LOOP_POINTS, 14), true);
export const CIRCUIT_KM = (mainPath.length * METRES_PER_UNIT / 1000).toFixed(2);

/** The named corner a lap fraction is currently inside. */
export function cornerAt(frac) {
  let current = CORNERS[CORNERS.length - 1];
  for (const c of CORNERS) if (frac >= c.frac) current = c;
  return current;
}
