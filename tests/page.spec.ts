import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { site } from '../content/site';

const serious = (v: { impact?: string | null }[]) => v.filter((x) => x.impact === 'serious' || x.impact === 'critical');

test.describe('whole page', () => {
  test('every image is served', async ({ page, request }) => {
    await page.goto('/');
    const srcs = await page.locator('img').evaluateAll((els) => els.map((e) => (e as HTMLImageElement).getAttribute('src')!));
    for (const src of new Set(srcs)) {
      const res = await request.get(src);
      expect(res.status(), src).toBe(200);
      expect(res.headers()['content-type'], src).toMatch(/^image\//);
    }
  });

  test('every same-site link resolves (case studies excepted until Phase 3)', async ({ page, request }) => {
    await page.goto('/');
    const hrefs = await page.locator('a[href^="/"]').evaluateAll((els) => els.map((e) => e.getAttribute('href')!));
    for (const href of new Set(hrefs)) {
      const [path, hash] = href.split('#');
      if (hash) await expect(page.locator(`#${hash}`), href).toHaveCount(1);
      if (path && path !== '/' && !path.startsWith('/projects/')) {
        expect((await request.get(path)).status(), href).toBe(200);
      }
    }
  });

  test('every link and button is at least 44px on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const sizes = await page.locator('a:visible, button:visible').evaluateAll((els) =>
      els.map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent?.trim() || e.getAttribute('aria-label'), w: r.width, h: r.height }; }),
    );
    for (const s of sizes) expect(s.h >= 44 && s.w >= 44, JSON.stringify(s)).toBe(true);
  });

  test('no serious accessibility issues on desktop, phone, or with the menu open', async ({ page }) => {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      expect(serious((await new AxeBuilder({ page }).analyze()).violations), `${width}px`).toEqual([]);
    }
    await page.getByRole('button', { name: site.menu.open }).click();
    expect(serious((await new AxeBuilder({ page }).analyze()).violations), 'menu open').toEqual([]);
  });
});
