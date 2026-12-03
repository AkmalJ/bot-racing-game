// slipstream.js — sit in the hole a rival punches in the air and the car
// pulls forward: within 46 units behind a car, roughly aligned, the player
// gains tow. The HUD turns it into a chase target: distance to tow range.

export const TOW_RANGE = 46;
export const TOW_PULL = 42;

/** The rival the player is towing behind, or null, plus metres to tow range. */
export function towTarget(player, cars) {
  let best = null;
  let bestDist = Infinity;
  for (const other of cars) {
    if (other === player) continue;
    const dx = other.x - player.x;
    const dy = other.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 130) continue;
    const behind = dx * Math.cos(player.angle) + dy * Math.sin(player.angle);
    const side = Math.abs(dx * -Math.sin(player.angle) + dy * Math.cos(player.angle));
    if (behind > 4 && side < 26 && dist < bestDist) { best = other; bestDist = dist; }
  }
  if (!best) return null;
  return { car: best, dist: bestDist, inTow: bestDist <= TOW_RANGE };
}

/** Extra acceleration while towing. */
export function towAcceleration(player, cars) {
  const t = towTarget(player, cars);
  return t && t.inTow && player.speed > 120 ? TOW_PULL : 0;
}
