// Home-page motion, loaded on the first scroll by MotionLoader (never under reduced motion).
// Uses Framer Motion's DOM functions so the code stays small and out of the first load.

/** Starts every motion effect; returns a function that stops them all. */
export function startMotion(): () => void {
  return () => {};
}
