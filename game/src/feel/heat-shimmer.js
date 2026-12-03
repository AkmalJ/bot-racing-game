// heat-shimmer.js — the bridge deck cooks the air above it: sparks and
// shimmer motes lift off the steel whenever a car crosses at speed.
// They ride the same particle pool as the drift smoke; this module
// only decides when they spawn.

export function spawnSparks(smoke, x, y, amount) {
  for (let i = 0; i < amount; i += 1) {
    if (smoke.parts.length > 240) smoke.parts.shift();
    smoke.parts.push({
      x: x + (Math.random() - 0.5) * 16,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 8,
      vy: -18 - Math.random() * 16,
      life: 0.45 + Math.random() * 0.3,
      age: 0,
      kind: 'spark',
      size: 2 + Math.random() * 2.4,
    });
  }
}
