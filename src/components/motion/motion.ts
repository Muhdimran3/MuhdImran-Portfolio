// Home-page motion, loaded on the first scroll by MotionLoader (never under reduced motion).
// Uses Framer Motion's DOM functions so the code stays small and out of the first load.

import { inView, scroll } from 'framer-motion/dom';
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
  // Elements still waiting or fading in, with what finishes them at once.
  const pending = new Map<Element, VoidFunction>();
  for (const el of els) {
    el.style.opacity = '0';
    el.style.transform = HIDDEN;
    const siblings = el.parentElement ? [...el.parentElement.children].filter((c) => c.hasAttribute('data-reveal')) : [el];
    const delay = Math.min(siblings.indexOf(el) * STAGGER_S, STAGGER_MAX_S);
    let run: ReturnType<typeof animate> | undefined;
    const stopWatching = inView(
      el,
      () => {
        stopWatching(); // once
        run = animate(el, { opacity: [0, 1], transform: [HIDDEN, 'none'] }, { duration: REVEAL_S, ease: 'easeOut', delay });
        run.finished.then(() => finish(), () => finish());
      },
      { amount: 0.15 },
    );
    const finish = () => {
      stopWatching();
      run?.stop(); // commits the current frame inline; clear() removes it
      clear(el);
      pending.delete(el);
    };
    pending.set(el, finish);
    stops.push(finish);
  }
  // Keyboard focus inside a card that is still hidden or fading shows it at once, so the
  // focus ring is never on an invisible element.
  const onFocus = (e: FocusEvent) => {
    const el = (e.target as Element | null)?.closest('[data-reveal]');
    if (el) pending.get(el)?.();
  };
  document.addEventListener('focusin', onFocus);
  return () => {
    document.removeEventListener('focusin', onFocus);
    for (const stop of stops) stop();
  };
}

// Parallax only where there is room for it (docs/architecture.md): not on small phones
// (under 390px) or landscape phones (under 500px tall).
const PARALLAX_ROOM = '(min-width: 390px) and (min-height: 500px)';

/**
 * Shifts each hero [data-parallax="<px>"] layer linearly from 0 to <px> as the hero scrolls
 * out of view, driven by a scroll timeline. Each shift is smaller than the scroll distance,
 * so the gap it opens at a layer's top edge is always above the screen.
 */
function parallax(): () => void {
  const hero = document.getElementById('home');
  const layers = [...document.querySelectorAll<HTMLElement>('#home [data-parallax]')];
  if (!hero || !layers.length) return () => {};
  const room = matchMedia(PARALLAX_ROOM);
  let running: VoidFunction[] = [];
  const stop = () => {
    running.forEach((s) => s());
    running = [];
  };
  const start = () => {
    stop();
    if (!room.matches) return;
    for (const el of layers) {
      const px = Number(el.dataset.parallax) || 0;
      const run = animate(el, { transform: ['none', `translateY(${px}px)`] }, { ease: 'linear' });
      const detach = scroll(run, { target: hero, offset: ['start start', 'end start'] });
      running.push(() => {
        detach();
        run.cancel();
        // Cancelling commits the last frame as an inline style; drop it so the layer rests.
        el.style.removeProperty('transform');
      });
    }
  };
  start();
  room.addEventListener('change', start);
  return () => {
    room.removeEventListener('change', start);
    stop();
  };
}

/** Starts every motion effect; returns a function that stops them all. */
export function startMotion(): () => void {
  const stops = [revealAll(), parallax()];
  return () => stops.forEach((stop) => stop());
}
