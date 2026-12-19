// Home-page motion, loaded on the first scroll by MotionLoader (never under reduced motion).
// Uses Framer Motion's DOM functions so the code stays small and out of the first load.

import { inView } from 'framer-motion/dom';
import { animate } from 'framer-motion/dom/mini';

const REVEAL_Y = 16; // px, docs/design.md § Motion
const REVEAL_S = 0.5; // seconds
const STAGGER_S = 0.06; // between [data-reveal] siblings
const STAGGER_MAX_S = 0.24;
const HIDDEN = `translateY(${REVEAL_Y}px)`;

const clear = (el: HTMLElement) => {
  el.style.removeProperty('opacity');
  el.style.removeProperty('transform');
};

/**
 * Fades [data-reveal] elements up once as they enter view. Only elements still entirely
 * below the screen are hidden, so whatever is already on screen (e.g. after opening
 * /#projects) never disappears. Inline styles are removed when each reveal ends.
 */
function revealAll(): () => void {
  const els = [...document.querySelectorAll<HTMLElement>('[data-reveal]')].filter(
    (el) => el.getBoundingClientRect().top >= innerHeight,
  );
  const stops: VoidFunction[] = [];
  for (const el of els) {
    el.style.opacity = '0';
    el.style.transform = HIDDEN;
    const siblings = el.parentElement ? [...el.parentElement.children].filter((c) => c.hasAttribute('data-reveal')) : [el];
    const delay = Math.min(siblings.indexOf(el) * STAGGER_S, STAGGER_MAX_S);
    const stopWatching = inView(
      el,
      () => {
        stopWatching(); // once
        const run = animate(el, { opacity: [0, 1], transform: [HIDDEN, 'none'] }, { duration: REVEAL_S, ease: 'easeOut', delay });
        stops.push(() => run.stop());
        run.finished.then(() => clear(el), () => clear(el));
      },
      { amount: 0.15 },
    );
    stops.push(stopWatching);
  }
  return () => {
    for (const stop of stops) stop();
    els.forEach(clear);
  };
}

/** Starts every motion effect; returns a function that stops them all. */
export function startMotion(): () => void {
  const stops = [revealAll()];
  return () => stops.forEach((stop) => stop());
}
