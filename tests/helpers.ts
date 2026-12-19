import { expect, type Page } from '@playwright/test';

// Phase 4 motion helpers, shared by motion.spec.ts and smoke.spec.ts (a helpers file, not a
// spec: importing one spec into another would register its tests twice).

/** Waits until the motion module has started (MotionLoader sets html[data-motion="on"]). */
export const motionOn = (page: Page) => expect(page.locator('html')).toHaveAttribute('data-motion', 'on');

/** Scrolls the whole page in 500px steps, then waits until no reveal is pending or running. */
export const settle = async (page: Page) => {
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
  });
  await expect
    .poll(() => page.locator('[data-reveal][style*="opacity"], [data-reveal][style*="transform"]').count())
    .toBe(0);
};
