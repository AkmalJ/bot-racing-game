// ash-grip.js — the island's second weather. When ash falls from Mt
// Ember the track goes greasy: every car's cornering grip drops 8% and
// the fall itself is drawn over the scene. One weather object rides on
// the race; physics and the AI both read its grip, so the number the
// banners quote is the number the cars actually feel.

export const WEATHERS = {
  clear: { kind: 'clear', name: 'CLEAR', grip: 1.0, ash: 0 },
  ashfall: { kind: 'ashfall', name: 'ASHFALL', grip: 0.92, ash: 1 },
};

export function createWeather(kind) {
  const w = WEATHERS[kind] || WEATHERS.clear;
  return { ...w };
}

/** The grip change as the HUD quotes it, e.g. "GRIP −8%" or "GRIP 100%". */
export function gripLabel(weather) {
  if (!weather || weather.grip >= 1) return 'GRIP 100%';
  return `GRIP −${Math.round((1 - weather.grip) * 100)}%`;
}
