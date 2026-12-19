'use client';

import { useEffect } from 'react';

// Loads the motion code on the first scroll (or straight away if the page opened already
// scrolled, e.g. at /#projects), so Framer Motion never counts towards the first load.
// Under reduced motion nothing is loaded at all.
const EVENTS = ['scroll', 'wheel', 'touchmove', 'keydown'] as const;

export function MotionLoader() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    let started = false;
    const go = () => {
      if (started) return;
      started = true;
      for (const e of EVENTS) removeEventListener(e, go);
      import('./motion').then(({ startMotion }) => {
        if (cancelled) return;
        stop = startMotion();
        document.documentElement.dataset.motion = 'on';
      });
    };
    if (scrollY > 0) go();
    else for (const e of EVENTS) addEventListener(e, go, { passive: true });
    return () => {
      cancelled = true;
      for (const e of EVENTS) removeEventListener(e, go);
      stop?.();
    };
  }, []);
  return null;
}
