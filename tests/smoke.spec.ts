import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { profile } from '../content/profile';
import { projects } from '../content/projects';
import { settle } from './helpers';

// Spec widths, the 320 and 2560 ends, and both sides of the 640 and 1024 breakpoints
const WIDTHS = [320, 360, 390, 639, 640, 700, 768, 1023, 1024, 1440, 1920, 2560];

test.describe('home page', () => {
  for (const width of WIDTHS) {
    test(`loads without horizontal scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const res = await page.goto('/');
      expect(res?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(profile.fullName);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    });
  }

  test('has no serious or critical accessibility violations', async ({ page }) => {
    await page.goto('/');
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });
});

// Exact values from docs/design.md
const TOKENS: Record<string, string> = {
  '--bg': '#0B0F1A',
  '--surface': '#141A29',
  '--surface-2': '#1C2438',
  '--border': '#252E44',
  '--input-border': '#2E3854',
  '--text': '#ECEEF4',
  '--text-soft': '#C9CEDB',
  '--text-muted': '#A0A8BC',
  '--placeholder': '#7D869C',
  '--accent': '#F2A45C',
  '--on-accent': '#1A1206',
  '--accent-tint': 'rgba(242,164,92,0.14)',
  '--accent-tint-border': 'rgba(242,164,92,0.4)',
};
test.describe('design system', () => {
  test('defines every token from docs/design.md', async ({ page }) => {
    await page.goto('/');
    // Compare resolved colours, not strings: the CSS minifier may rewrite
    // rgba(242,164,92,0.14) as #f2a45c24.
    for (const [name, value] of Object.entries(TOKENS)) {
      const [raw, actual, expected] = await page.evaluate(
        ([n, v]) => {
          const raw = getComputedStyle(document.documentElement).getPropertyValue(n).trim();
          const probe = document.createElement('div');
          document.body.append(probe);
          probe.style.color = `var(${n})`;
          const a = getComputedStyle(probe).color;
          probe.style.color = v;
          const e = getComputedStyle(probe).color;
          probe.remove();
          return [raw, a, e];
        },
        [name, value],
      );
      expect(raw, `${name} is defined`).not.toBe('');
      expect(actual, name).toBe(expected);
    }
  });

  test('body uses the tokens and Hanken Grotesk', async ({ page }) => {
    await page.goto('/');
    const body = page.locator('body');
    await expect(body).toHaveCSS('background-color', 'rgb(11, 15, 26)');
    await expect(body).toHaveCSS('color', 'rgb(236, 238, 244)');
    expect(await body.evaluate((el) => getComputedStyle(el).fontFamily)).toContain('Hanken Grotesk');
    await expect(page.getByText(profile.headline)).toHaveCSS('color', 'rgb(201, 206, 219)'); // text-soft
  });

  test('stays dark when the OS prefers a light scheme', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 15, 26)');
  });

  test('body text is at least 16px on a 320px phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    const size = await page
      .getByText(profile.headline)
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(size).toBeGreaterThanOrEqual(16);
  });

  test('keyboard focus shows an accent outline', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      const a = document.createElement('a');
      a.href = '#x';
      a.textContent = 'focus probe';
      document.body.prepend(a);
    });
    await page.keyboard.press('Tab');
    const focused = page.locator('a', { hasText: 'focus probe' });
    await expect(focused).toBeFocused();
    await expect(focused).toHaveCSS('outline-style', 'solid');
    await expect(focused).toHaveCSS('outline-color', 'rgb(242, 164, 92)');
  });

  test('unknown routes return a themed 404', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    const res = await page.goto('/does-not-exist');
    expect(res?.status()).toBe(404);
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 15, 26)');
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });
});

test.describe('metadata', () => {
  test('comes from content/profile.ts with an absolute share image', async ({ page, request }) => {
    await page.goto('/');
    const meta = (sel: string) => page.locator(sel).getAttribute('content');
    await expect(page).toHaveTitle(profile.seo.title);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    expect(await meta('meta[name="description"]')).toBe(profile.seo.description);
    expect(await meta('meta[property="og:title"]')).toBe(profile.seo.title);
    expect(await meta('meta[property="og:description"]')).toBe(profile.seo.description);
    expect(await meta('meta[property="og:type"]')).toBe('website');
    expect(await meta('meta[property="og:url"]')).toMatch(/^https:\/\/muhdimran\.vercel\.app\/?$/);
    expect(await meta('meta[property="og:image"]')).toBe(
      'https://muhdimran.vercel.app/about/profile-square.jpg',
    );
    expect(await meta('meta[property="og:image:width"]')).toBe('1080');
    expect(await meta('meta[property="og:image:height"]')).toBe('1080');
    expect(await meta('meta[property="og:image:alt"]')).toBe(profile.fullName);
    expect(await meta('meta[name="twitter:card"]')).toBe('summary');
    const img = await request.get('/about/profile-square.jpg');
    expect(img.status()).toBe(200);
    expect(img.headers()['content-type']).toBe('image/jpeg');
  });
});

// CLAUDE.md's 6 check widths, plus the 320 and 2560 ends of the supported range
const PROJECT_WIDTHS = [320, 360, 390, 768, 1024, 1440, 1920, 2560];

test.describe('project pages', () => {
  for (const p of projects) {
    for (const width of PROJECT_WIDTHS) {
      test(`${p.slug} loads without horizontal scroll at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        const res = await page.goto(`/projects/${p.slug}`);
        expect(res?.status()).toBe(200);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(p.name);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
        ).toBe(0);
      });
    }
    for (const width of PROJECT_WIDTHS) {
      test(`${p.slug} has no serious or critical accessibility violations at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/projects/${p.slug}`);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
      });
    }
    test(`${p.slug}: every link and button is at least 44px tall on a phone`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/projects/${p.slug}`);
      for (const el of await page.locator('main a, main button').all()) {
        expect((await el.boundingBox())!.height, await el.innerText()).toBeGreaterThanOrEqual(44);
      }
    });
  }
});

// Phase 4: the home page with motion on, after every reveal has run.
test.describe('home page with motion', () => {
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    test(`after scrolling through at ${width}px: everything revealed, no horizontal scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      await settle(page);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
      ).toBe(0);
      for (const el of await page.locator('[data-reveal]').all()) await expect(el).toHaveCSS('opacity', '1');
    });
  }
  for (const width of [390, 1440]) {
    test(`no serious or critical accessibility violations after reveals at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      await settle(page);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
    });
  }
});
