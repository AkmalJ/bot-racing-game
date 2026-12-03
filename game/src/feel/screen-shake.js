// screen-shake.js — a decaying offset the camera applies when the player
// rattles over the basalt edge or the bridge deck grates. Pure feel: it
// never touches the simulation.

export function createShake() {
  return { power: 0, x: 0, y: 0 };
}

export function kick(shake, amount) {
  shake.power = Math.min(7, shake.power + amount);
}

export function stepShake(shake, dt) {
  shake.power = Math.max(0, shake.power - dt * 16);
  shake.x = (Math.random() - 0.5) * 2 * shake.power;
  shake.y = (Math.random() - 0.5) * 2 * shake.power;
  return shake;
}
