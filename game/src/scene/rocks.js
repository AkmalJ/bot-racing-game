// rocks.js — basalt boulders scattered over the infield and
// aprons: grey paper chunks with one pale cut face, placed
// deterministically clear of the road. Old lava, sitting where it
// cooled. (Their shadows are drawn by look/long-shadows.js.)

import { mulberry32 } from '../look/rng.js';
import { fillSheet, tracePts } from '../look/paper.js';

function buildRocks() {
  const rnd = mulberry32(1234);
  const spots = [
    [450, 345], [585, 320], [880, 250], [395, 505], [1000, 105],
    [700, 252], [1065, 640], [180, 560], [760, 420], [290, 330],
  ];
  return spots.map(([x, y]) => {
    const r = 9 + rnd() * 10;
    const verts = [];
    // v9: vertex count and reach vary per boulder — no two rocks
    // are the same hexagon a die would stamp.
    const n = 5 + Math.floor(rnd() * 3);
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2 + rnd() * 0.62;
      const d = r * (0.6 + rnd() * 0.58);
      verts.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8]);
    }
    return { x, y, r, verts };
  });
}

export const ROCKS = buildRocks();

export function drawRocks(ctx) {
  for (const rock of ROCKS) {
    fillSheet(ctx, (c) => tracePts(c, rock.verts), '#57504e', { dx: 3, dy: 4, shadowAlpha: 0.22 });
    // Pale cut face toward the light.
    ctx.fillStyle = 'rgba(240,226,196,0.32)';
    ctx.beginPath();
    ctx.moveTo(rock.x, rock.y - rock.r * 0.6);
    ctx.lineTo(rock.x - rock.r * 0.55, rock.y + rock.r * 0.1);
    ctx.lineTo(rock.x + rock.r * 0.1, rock.y + rock.r * 0.3);
    ctx.closePath(); ctx.fill();
  }
}
