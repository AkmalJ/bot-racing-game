// drift-smoke.js — a small particle pool for drift smoke, off-track dust and
// bridge heat shimmer sparks. Particles are plain data; render.js draws them.

export function createSmoke() {
  return { parts: [] };
}

export function puff(smoke, x, y, kind, amount) {
  for (let i = 0; i < amount; i += 1) {
    if (smoke.parts.length > 240) smoke.parts.shift();
    smoke.parts.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 22,
      vy: (Math.random() - 0.5) * 22 - 6,
      life: 0.7 + Math.random() * 0.5,
      age: 0,
      kind,
      size: 5 + Math.random() * 8,
    });
  }
}

export function stepSmoke(smoke, dt) {
  for (const p of smoke.parts) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.size += 14 * dt;
  }
  smoke.parts = smoke.parts.filter((p) => p.age < p.life);
}

/** Pre-seed a staged screenshot with a believable drift cloud. */
export function seedDriftCloud(smoke, x, y, angle) {
  for (let i = 0; i < 26; i += 1) {
    const back = i * 3.1;
    smoke.parts.push({
      x: x - Math.cos(angle) * back + (Math.random() - 0.5) * 12,
      y: y - Math.sin(angle) * back + (Math.random() - 0.5) * 12,
      vx: 0, vy: -4, life: 1, age: i / 30, kind: 'smoke', size: 6 + i * 0.55,
    });
  }
}
