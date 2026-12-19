import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { projects } from '../content/projects';
import { profile } from '../content/profile';

// Phase 3: case-study pages at /projects/[slug] (docs/design.md § Project page,
// docs/design-reference/exposure-radar.mockup.html).

test.describe('project pages', () => {
  for (const p of projects) {
    test(`${p.slug}: hero shows title, summary, badge only if any, and Role/Team/Date/Stack`, async ({ page }) => {
      const res = await page.goto(`/projects/${p.slug}`);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(p.name);
      const hero = page.locator('main section').first();
      await expect(hero.getByText(p.summary)).toBeVisible();
      if (p.badge) await expect(hero.getByText(p.badge)).toBeVisible();
      else await expect(hero.locator('span.rounded-pill')).toHaveCount(0);
      const meta = hero.locator('dl > div');
      await expect(meta).toHaveCount(4);
      const values = [p.role, p.team, p.date, p.stack.join(' · ')];
      for (const [i, label] of ['Role', 'Team', 'Date', 'Stack'].entries()) {
        await expect(meta.nth(i).locator('dt')).toHaveText(label);
        await expect(meta.nth(i).locator('dd')).toHaveText(values[i]);
      }
      await expect(hero.getByRole('link', { name: 'Back to projects' })).toHaveAttribute('href', '/#projects');
    });

    test(`${p.slug}: title, description and Open Graph preview from the first screenshot`, async ({ page }) => {
      await page.goto(`/projects/${p.slug}`);
      await expect(page).toHaveTitle(`${p.name} — ${profile.fullName}`);
      const og = (prop: string) => page.locator(`meta[property="${prop}"]`).getAttribute('content');
      expect(await page.locator('meta[name="description"]').getAttribute('content')).toBe(p.summary);
      expect(await og('og:image')).toBe(`https://muhdimran.vercel.app${p.images[0].src}`);
      expect(await og('og:image:width')).toBe(String(p.images[0].width));
      expect(await og('og:image:height')).toBe(String(p.images[0].height));
      expect(await og('og:url')).toBe(`https://muhdimran.vercel.app/projects/${p.slug}`);
      expect(await og('og:type')).toBe('article');
    });
  }

  test('unknown slug is a 404 with the site’s dark not-found page', async ({ page }) => {
    const res = await page.goto('/projects/does-not-exist');
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 15, 26)');
  });

  test('all three pages are prerendered at build time', async () => {
    for (const p of projects) {
      expect(fs.existsSync(`.next/server/app/projects/${p.slug}.html`), p.slug).toBe(true);
    }
  });

  test('live topo background sits behind the page sections with the same top fade, not the footer', async ({ page }) => {
    await page.goto('/projects/exposure-radar');
    const wrap = page.locator('main [data-topo]');
    await expect(wrap.locator('canvas')).toHaveCount(1);
    await expect(wrap.locator('h1')).toHaveCount(1);
    await expect(wrap.locator('footer')).toHaveCount(0);
    expect(await wrap.locator('canvas').evaluate((c) => getComputedStyle(c).maskImage)).toContain('280px');
    await expect(page.locator('main section').first()).toHaveCSS('z-index', '1');
  });
});
