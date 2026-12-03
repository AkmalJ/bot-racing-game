// pace-notes.js — each rival's base pace, the number their whole drive
// is built around. Fixed per driver, so the field has genuinely fast
// and slow cars and the same names win the same kinds of races.

export const AI_BASE_SPEED = [0, 252, 244, 258, 238, 248, 232, 242];

export function baseSpeed(car) {
  return AI_BASE_SPEED[car.driverIndex] || 240;
}
