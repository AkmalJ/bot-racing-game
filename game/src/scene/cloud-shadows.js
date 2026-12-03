// cloud-shadows.js — retired in v8. A paper world has no clouds
// and casts no weather: depth comes from the sheets' own shadows,
// not from soft pools drifting over the board. The pass stays in
// the render order as a named no-op so the composition in
// render.js keeps reading honestly — the sky over a collage is
// the room it was made in.

export function drawCloudShadows(ctx) {
  // Nothing: the collage's sky is a desk.
}
