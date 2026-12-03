// rocks.js — basalt boulders scattered over the infield and aprons:
// dark angular polygons with one lit face, placed deterministically
// clear of the road. Old lava, sitting where it cooled.

import { mulberry32 } from '../look/rng.js';

function buildRocks() {
  const rnd = mulberry32(1234);
  const spots = [
    [470, 190], [830, 210], [500, 498], [905, 585], [255, 265], [1065, 320],
    [380, 585], [985, 130], [455, 395], [855, 430], [300, 445], [1100, 520],
    [700, 252], [352, 382],
  ];
  return spots.map(([x, y]) => {
    const r = 9 + rnd() * 10;
    const verts = [];
    const n = 6;
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2 + rnd() * 0.5;
      const d = r * (0.7 + rnd() * 0.45);
      verts.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8]);
    }
    return { x, y, r, verts };
  });
}

const ROCKS = buildRocks();

export function drawRocks(ctx) {
  for (const rock of ROCKS) {
    ctx.fillStyle = 'rgba(18,14,10,0.3)';
    ctx.beginPath(); ctx.ellipse(rock.x + 3, rock.y + rock.r * 0.55, rock.r * 1.05, rock.r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a4038';
    ctx.beginPath();
    rock.verts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath(); ctx.fill();
    // Lit face toward the west light.
    ctx.fillStyle = 'rgba(226,196,150,0.30)';
    ctx.beginPath();
    ctx.moveTo(rock.x, rock.y - rock.r * 0.6);
    ctx.lineTo(rock.x - rock.r * 0.55, rock.y + rock.r * 0.1);
    ctx.lineTo(rock.x + rock.r * 0.1, rock.y + rock.r * 0.3);
    ctx.closePath(); ctx.fill();
  }
}
