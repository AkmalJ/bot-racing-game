// rng.js — a tiny deterministic random source (mulberry32). Set dressing
// that is scattered by code — basalt speckles, rocks, crowd dots, ash —
// must land in the same place on every run, so screenshots and the
// dossier never wobble between captures.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic scatter of `count` points inside a rect. */
export function scatter(seed, count, x, y, w, h) {
  const rnd = mulberry32(seed);
  const pts = [];
  for (let i = 0; i < count; i += 1) {
    pts.push({ x: x + rnd() * w, y: y + rnd() * h, r: 0.6 + rnd() * 1.7, a: 0.25 + rnd() * 0.5 });
  }
  return pts;
}
