import { test, expect } from '@playwright/test';
import { motionOn, settle } from './helpers';

// Phase 4: Framer Motion loads on the first scroll and never under reduced motion.

test.describe('motion loading', () => {
  test('motion code loads only after the first scroll', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('html')).not.toHaveAttribute('data-motion', /.*/);
    await page.mouse.wheel(0, 200);
    await motionOn(page);
  });

  test('a page opened already scrolled starts motion without a scroll', async ({ page }) => {
    await page.goto('/#projects');
    await motionOn(page);
  });

  test('reduced motion never loads the motion code', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await settle(page);
    await expect(page.locator('html')).not.toHaveAttribute('data-motion', /.*/);
  });

  test('JavaScript after scrolling the whole page stays under 170 KB (compressed)', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    await page.waitForLoadState('networkidle');
    const bytes = await page.evaluate(() =>
      (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
        .filter((r) => r.initiatorType === 'script' || r.name.endsWith('.js'))
        .reduce((s, r) => s + r.encodedBodySize, 0),
    );
    expect(bytes).toBeLessThan(170 * 1024);
  });
});
