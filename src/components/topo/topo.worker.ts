// Draws the topographic background off the main thread, on a canvas handed over with
// transferControlToOffscreen(). The page keeps the timing, easing and visibility logic
// (TopoBackground.tsx) and sends one message per frame; this worker only draws.

import { drawContours, type DrawState } from './contours';

export type TopoMessage =
  | { type: 'init'; canvas: OffscreenCanvas }
  | { type: 'size'; width: number; height: number }
  | { type: 'draw'; state: DrawState; bands: [number, number][] };

let canvas: OffscreenCanvas | null = null;
let ctx: OffscreenCanvasRenderingContext2D | null = null;

self.onmessage = (e: MessageEvent<TopoMessage>) => {
  const m = e.data;
  if (m.type === 'init') {
    canvas = m.canvas;
    ctx = canvas.getContext('2d');
  } else if (m.type === 'size' && canvas) {
    canvas.width = m.width; // also clears it
    canvas.height = m.height;
  } else if (m.type === 'draw' && ctx) {
    for (const [y0, y1] of m.bands) drawContours(ctx, m.state, 0, y0, m.state.W, y1);
    // Tells the page this frame is done, so it never queues frames faster than they draw.
    self.postMessage('done');
  }
};
