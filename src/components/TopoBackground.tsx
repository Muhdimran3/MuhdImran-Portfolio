'use client';

import { useEffect, useRef } from 'react';
import { drawContours, RIPPLE_PEAK, type DrawState, type Ripple } from './topo/contours';
import type { TopoMessage } from './topo/topo.worker';

// Live topographic contour map behind the sections between the hero and the footer.
// Load it through TopoLayer (next/dynamic, ssr: false); it attaches to its parent element
// ([data-topo]). Drawing happens in a Web Worker on an OffscreenCanvas, so the animation
// never blocks clicks or typing; this component only keeps time, eases the pointer peak
// and decides what is on screen. Without OffscreenCanvas it draws one static frame.

const FRAME_MS = 33; // ~30 fps
const MAX_DPR = 2;
const MAX_PIXELS = 24e6; // above this (or 16,000px tall) the canvas drops to 1x
const MAX_DRAW_H = 1400; // tallest band redrawn per frame
const STILL_BAND = 400; // static mode draws the map in bands as they scroll into view
const MAX_RIPPLES = 4;
const RIPPLE_LIFE = 2.6; // seconds
const EDGE_MASK = 'linear-gradient(180deg,transparent 0,#000 280px,#000 calc(100% - 140px),transparent 100%)';

type Renderer = {
  size: (width: number, height: number) => void;
  /** Draws the bands; false if the previous frame is still drawing (then nothing is sent). */
  draw: (state: DrawState, bands: [number, number][]) => boolean;
  dispose: () => void;
};

function workerRenderer(cv: HTMLCanvasElement): Renderer | null {
  if (typeof Worker === 'undefined' || !('transferControlToOffscreen' in cv)) return null;
  const worker = new Worker(new URL('./topo/topo.worker.ts', import.meta.url), { type: 'module' });
  const off = cv.transferControlToOffscreen();
  const post = (m: TopoMessage, transfer: Transferable[] = []) => worker.postMessage(m, transfer);
  post({ type: 'init', canvas: off }, [off]);
  let busy = false;
  worker.onmessage = () => (busy = false);
  return {
    size: (width, height) => post({ type: 'size', width, height }),
    draw: (state, bands) => {
      if (busy) return false;
      busy = true;
      post({ type: 'draw', state, bands });
      return true;
    },
    dispose: () => worker.terminate(),
  };
}

function mainThreadRenderer(cv: HTMLCanvasElement): Renderer | null {
  const ctx = cv.getContext('2d');
  if (!ctx) return null;
  return {
    size: (width, height) => {
      cv.width = width;
      cv.height = height;
    },
    draw: (state, bands) => {
      for (const [y0, y1] of bands) drawContours(ctx, state, 0, y0, state.W, y1);
      return true;
    },
    dispose: () => {},
  };
}

export function TopoBackground() {
  const shadeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = shadeRef.current?.parentElement;
    if (!wrap) return;

    // The canvas is created here, not rendered by React: a canvas can be handed to a worker
    // only once, and this way every mount (including React's dev double-mount) gets a new one.
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.className = 'pointer-events-none absolute inset-0 z-0 h-full w-full';
    cv.style.maskImage = EDGE_MASK;
    cv.style.setProperty('-webkit-mask-image', EDGE_MASK);
    wrap.prepend(cv);

    const worker = workerRenderer(cv);
    const renderer = worker ?? mainThreadRenderer(cv);
    if (!renderer) return () => cv.remove();

    // Reduced motion, touch, or no worker drawing: one static frame, no loop, no pointer or click reaction.
    const still =
      !worker ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      matchMedia('(hover: none)').matches;

    const t: DrawState & { tx: number; ty: number; tamp: number } = {
      W: 0, H: 0, dpr: 1, bx: -9999, by: -9999, tx: -9999, ty: -9999, amp: 0, tamp: 0, tm: 0, ripples: [],
    };
    // Click ripples with their start time (seconds, performance.now clock).
    let drops: (Ripple & { t0: number })[] = [];

    // Page zoom aware: CSS px of the wrapper per layout px.
    const scale = () => wrap.getBoundingClientRect().width / wrap.offsetWidth || 1;
    // Wrapper-space rows currently inside the viewport.
    const visibleRows = (): [number, number] => {
      const rc = wrap.getBoundingClientRect();
      const k = scale();
      return [Math.max(0, -rc.top / k), Math.min(t.H, (window.innerHeight - rc.top) / k)];
    };
    const snapshot = (): DrawState => ({
      W: t.W, H: t.H, dpr: t.dpr, bx: t.bx, by: t.by, amp: t.amp, tm: t.tm,
      ripples: drops.map(({ x, y, front, a }) => ({ x, y, front, a })),
    });

    // Static mode: draw each band once, when it first scrolls into view. Nothing is drawn
    // up front, so the (off-screen) map costs nothing at page load.
    let drawnBands = new Set<number>();
    let pending: [number, number][] = [];
    const drawStill = () => {
      const [top, bottom] = visibleRows();
      for (let b = Math.floor(top / STILL_BAND); b * STILL_BAND < bottom; b++) {
        if (drawnBands.has(b)) continue;
        drawnBands.add(b);
        pending.push([b * STILL_BAND, (b + 1) * STILL_BAND]);
      }
      if (pending.length && renderer.draw(snapshot(), pending)) pending = [];
    };

    const setup = () => {
      const W = wrap.offsetWidth;
      const H = wrap.offsetHeight;
      if (!W || !H) return;
      let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      if (W * H * dpr * dpr > MAX_PIXELS || H * dpr > 16000) dpr = 1;
      renderer.size(Math.round(W * dpr), Math.round(H * dpr)); // also clears the canvas
      Object.assign(t, { W, H, dpr });
      drawnBands = new Set();
      pending = [];
      if (still) drawStill();
      // Animated mode needs no full draw: the loop redraws the visible part every frame.
    };

    let raf = 0;
    let last = 0;
    let onScreen = false;

    const frame = (ts: number) => {
      raf = requestAnimationFrame(frame);
      if (last && ts - last < FRAME_MS) return;
      const dt = last ? Math.min(0.1, (ts - last) / 1000) : FRAME_MS / 1000;
      last = ts;
      t.tm += dt * 0.7;
      t.bx += (t.tx - t.bx) * 0.2;
      t.by += (t.ty - t.by) * 0.2;
      t.amp += (t.tamp - t.amp) * 0.1;
      if (t.tamp === 0 && t.amp < 0.003) t.amp = 0;
      if (drops.length) {
        const now = ts / 1000;
        drops = drops.filter((R) => now - R.t0 < RIPPLE_LIFE);
        for (const R of drops) {
          const age = Math.max(0, now - R.t0);
          R.front = 40 + age * 380;
          R.a = RIPPLE_PEAK * Math.exp(-age * 1.5) * Math.min(1, age * 8);
        }
      }
      let [top, bottom] = visibleRows();
      if (bottom <= top) return;
      if (bottom - top > MAX_DRAW_H) {
        const c = t.amp > 0 ? t.by : drops.length ? drops[drops.length - 1].y : top + MAX_DRAW_H / 2;
        top = Math.max(top, c - MAX_DRAW_H / 2);
        bottom = Math.min(bottom, top + MAX_DRAW_H);
      }
      renderer.draw(snapshot(), [[top, bottom]]);
    };
    const start = () => {
      if (still || raf || !onScreen || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    setup();

    // The 1px inset keeps "touching the viewport edge" (e.g. the wrapper starting exactly
    // below a full-height hero) from counting as on screen.
    const io = new IntersectionObserver(
      (entries) => {
        onScreen = entries[entries.length - 1].isIntersecting;
        if (still) {
          if (onScreen) drawStill();
        } else if (onScreen) start();
        else stop();
      },
      { rootMargin: '-1px 0px' },
    );
    io.observe(wrap);

    const ro = new ResizeObserver(() => {
      if (Math.abs(wrap.offsetWidth - t.W) > 2 || Math.abs(wrap.offsetHeight - t.H) > 2) setup();
    });
    ro.observe(wrap);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);
    const onScroll = () => onScreen && drawStill();
    if (still) window.addEventListener('scroll', onScroll, { passive: true });

    const onMove = (e: PointerEvent) => {
      const rc = wrap.getBoundingClientRect();
      const k = scale();
      const x = (e.clientX - rc.left) / k;
      const y = (e.clientY - rc.top) / k;
      wrap.style.setProperty('--x', `${x}px`);
      wrap.style.setProperty('--y', `${y}px`);
      wrap.dataset.live = '';
      if (t.amp < 0.02) {
        t.bx = x;
        t.by = y;
      }
      t.tx = x;
      t.ty = y;
      t.tamp = 1;
    };
    // A click or tap drops a ripple where it lands. Passive listener that never prevents the
    // default, and the canvas has pointer-events: none, so links, buttons and fields still work.
    const onDown = (e: PointerEvent) => {
      const rc = wrap.getBoundingClientRect();
      const k = scale();
      const R = { x: (e.clientX - rc.left) / k, y: (e.clientY - rc.top) / k, front: 40, a: 0, t0: performance.now() / 1000 };
      drops = [...drops, R].slice(-MAX_RIPPLES);
    };
    const onLeave = () => {
      delete wrap.dataset.live;
      t.tamp = 0;
    };
    if (!still) {
      wrap.addEventListener('pointermove', onMove);
      wrap.addEventListener('pointerleave', onLeave);
      wrap.addEventListener('pointerdown', onDown, { passive: true });
    }

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('scroll', onScroll);
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      wrap.removeEventListener('pointerdown', onDown);
      renderer.dispose();
      cv.remove();
    };
  }, []);

  // Soft dark shade that follows the pointer; hidden on touch and under reduced motion.
  return (
    <div
      ref={shadeRef}
      data-shade
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-0 transition-opacity duration-500 in-data-live:opacity-100 motion-reduce:hidden [@media(hover:none)]:hidden"
      style={{
        maskImage: EDGE_MASK,
        WebkitMaskImage: EDGE_MASK,
        background:
          'radial-gradient(380px circle at var(--x) var(--y), rgba(4,6,12,.6) 0%, rgba(4,6,12,.28) 45%, transparent 100%)',
      }}
    />
  );
}
