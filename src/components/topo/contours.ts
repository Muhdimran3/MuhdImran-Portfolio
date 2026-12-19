// Contour map drawing for the topographic background, shared by the worker (topo.worker.ts)
// and the main-thread fallback. Ported from docs/design-reference/topo-background.reference.js:
// 2D value noise, marching squares on an 8px grid, a level every 0.075.

const GRID = 8; // marching-squares cell, px
const LEVEL_STEP = 0.075; // height between contour lines
const SIGMA2 = 2 * 120 * 120; // pointer peak: Gaussian, sigma 120px
const LINE = 'rgba(138,147,171,0.2)';
// Click ripple (water drop): a travelling wave added to the height field, plus 3 thin rings.
const RIPPLE_REACH = 260; // only within ±260px of the wave front
const RIPPLE_WIDTH = 14000; // Gaussian envelope across the front, exp(-d²/14000)
const RIPPLE_WAVE = 0.055; // sin(0.055 d)
export const RIPPLE_PEAK = 0.32; // starting amplitude, before the ramp-in
const RING_GAP = 34;
const RING_WIDTHS = [1.3, 1.0, 0.7];

function hash(i: number, j: number) {
  let n = Math.imul(i, 374761393) + Math.imul(j, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

// 2D value noise with quintic smoothing, at feature size f.
function noise(x: number, y: number, f: number) {
  x /= f;
  y /= f;
  const i = Math.floor(x);
  const j = Math.floor(y);
  const fx = x - i;
  const fy = y - j;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = hash(i, j);
  const b = hash(i + 1, j);
  const c = hash(i, j + 1);
  const d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// Height at (x, y) at time tm: three drifting octaves, normalised to about 0–1.
function field(x: number, y: number, tm: number) {
  const r =
    noise(x + tm * 9, y - tm * 6, 320) +
    0.3 * noise(x - tm * 15 + 977, y + tm * 8 + 331, 160) +
    0.04 * noise(x + 51, y + tm * 10 + 712, 80);
  return (r / 1.34 - 0.12) / 0.76;
}

/** One live click ripple: centre, wave-front radius and current amplitude. */
export type Ripple = { x: number; y: number; front: number; a: number };

/** What one frame needs: canvas size, pointer peak, click ripples and noise time. */
export type DrawState = {
  W: number;
  H: number;
  dpr: number;
  bx: number; // peak centre
  by: number;
  amp: number; // peak strength, 0–1
  tm: number; // noise time
  ripples: Ripple[];
};

type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export function drawContours(ctx: Ctx2D, t: DrawState, x0: number, y0: number, x1: number, y1: number) {
  x0 = Math.max(0, x0);
  y0 = Math.max(0, y0);
  x1 = Math.min(t.W, x1);
  y1 = Math.min(t.H, y1);
  if (x1 <= x0 || y1 <= y0) return;
  const i0 = Math.floor(x0 / GRID) - 1;
  const i1 = Math.ceil(x1 / GRID) + 1;
  const j0 = Math.floor(y0 / GRID) - 1;
  const j1 = Math.ceil(y1 / GRID) + 1;
  const w = i1 - i0 + 1;
  const h = new Float32Array(w * (j1 - j0 + 1));
  const peak = t.amp > 0.001;
  const centre = peak ? field(t.bx, t.by, t.tm) : 0;
  const rp = t.ripples;
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const x = i * GRID;
      const y = j * GRID;
      let v = field(x, y, t.tm);
      for (let q = 0; q < rp.length; q++) {
        const R = rp[q];
        const dx = x - R.x;
        const dy = y - R.y;
        const d = Math.sqrt(dx * dx + dy * dy) - R.front; // distance from the wave front
        if (d > -RIPPLE_REACH && d < RIPPLE_REACH) v += R.a * Math.exp(-(d * d) / RIPPLE_WIDTH) * Math.sin(d * RIPPLE_WAVE);
      }
      if (peak) {
        const dx = x - t.bx;
        const dy = y - t.by;
        const wt = t.amp * Math.exp(-(dx * dx + dy * dy) / SIGMA2);
        // Raise towards a peak and flatten the local slope, so rings form round the cursor.
        if (wt > 0.0005) v += wt * (0.85 + 0.85 * (centre - v));
      }
      h[(j - j0) * w + (i - i0)] = v;
    }
  }

  ctx.setTransform(t.dpr, 0, 0, t.dpr, 0, 0);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, x1 - x0, y1 - y0);
  ctx.clip();
  ctx.clearRect(x0, y0, x1 - x0, y1 - y0);
  if (peak) {
    const g = ctx.createRadialGradient(t.bx, t.by, 0, t.bx, t.by, 330);
    g.addColorStop(0, `rgba(222,228,240,${0.2 + 0.4 * t.amp})`);
    g.addColorStop(1, LINE);
    ctx.strokeStyle = g;
  } else {
    ctx.strokeStyle = LINE;
  }
  ctx.lineWidth = 1.15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const S = GRID;
  for (let j = j0; j < j1; j++) {
    for (let i = i0; i < i1; i++) {
      const r = (j - j0) * w + (i - i0);
      const a = h[r];
      const b = h[r + 1];
      const c = h[r + w + 1];
      const d = h[r + w];
      const lo = Math.min(a, b, c, d);
      const hi = Math.max(a, b, c, d);
      const x = i * S;
      const y = j * S;
      for (let L = Math.ceil(lo / LEVEL_STEP) * LEVEL_STEP; L < hi; L += LEVEL_STEP) {
        const idx = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        const top = x + (S * (L - a)) / (b - a);
        const right = y + (S * (L - b)) / (c - b);
        const bottom = x + (S * (L - d)) / (c - d);
        const left = y + (S * (L - a)) / (d - a);
        switch (idx) {
          case 1: case 14: ctx.moveTo(x, left); ctx.lineTo(bottom, y + S); break;
          case 2: case 13: ctx.moveTo(bottom, y + S); ctx.lineTo(x + S, right); break;
          case 3: case 12: ctx.moveTo(x, left); ctx.lineTo(x + S, right); break;
          case 4: case 11: ctx.moveTo(top, y); ctx.lineTo(x + S, right); break;
          case 6: case 9: ctx.moveTo(top, y); ctx.lineTo(bottom, y + S); break;
          case 7: case 8: ctx.moveTo(x, left); ctx.lineTo(top, y); break;
          case 5: ctx.moveTo(top, y); ctx.lineTo(x + S, right); ctx.moveTo(x, left); ctx.lineTo(bottom, y + S); break;
          case 10: ctx.moveTo(x, left); ctx.lineTo(top, y); ctx.moveTo(bottom, y + S); ctx.lineTo(x + S, right); break;
        }
      }
    }
  }
  ctx.stroke();
  // Rings at the front, front − 34 and front − 68, fading with the wave.
  for (const R of rp) {
    const fade = Math.max(0, R.a / RIPPLE_PEAK);
    for (let n = 0; n < RING_WIDTHS.length; n++) {
      const r = R.front - n * RING_GAP;
      if (r <= 4) continue;
      ctx.beginPath();
      ctx.arc(R.x, R.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(214,222,238,${0.34 * fade * (1 - n * 0.3)})`;
      ctx.lineWidth = RING_WIDTHS[n];
      ctx.stroke();
    }
  }
  ctx.restore();
}
