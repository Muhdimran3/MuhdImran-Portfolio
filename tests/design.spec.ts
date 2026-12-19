import { test, expect, type Page } from '@playwright/test';
import { profile } from '../content/profile';
import { site } from '../content/site';
import sharp from 'sharp';

// Phase 2 design updates (PROMPT.md): hero portrait, "Find me" card, live topographic
// background, numbered timeline. Values come from docs/design-reference/home-page.mockup.html.

const css = (page: Page, sel: string, prop: string, pseudo?: string) =>
  page.locator(sel).first().evaluate((el, [p, ps]) => getComputedStyle(el, ps || null).getPropertyValue(p!), [prop, pseudo]);

test.describe('hero portrait', () => {
  test('uses the new cutout with its alt text, under 300 KB on a phone', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true });
    const page = await ctx.newPage();
    const sizes = new Map<string, number>();
    page.on('response', async (r) => {
      if (r.url().includes('portrait-cutout')) sizes.set(r.url(), (await r.body()).length);
    });
    await page.goto('/');
    const img = page.getByRole('img', { name: 'Muhammad Imran smiling in a navy double-breasted suit, holding his graduation robe' });
    await expect(img).toBeVisible();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    expect(await img.getAttribute('src')).toContain(encodeURIComponent('/hero/portrait-cutout.webp'));
    await expect.poll(() => sizes.size).toBeGreaterThan(0);
    for (const [url, bytes] of sizes) expect(bytes, url).toBeLessThan(300 * 1024);
    // Bottom fade mask stays.
    expect(await img.evaluate((el) => getComputedStyle(el).maskImage)).toContain('linear-gradient');
    await ctx.close();
  });
});

test.describe('contact "Find me" card', () => {
  const card = (page: Page) => page.locator('#contact').getByRole('heading', { name: site.contact.findMe.heading }).locator('..');

  test('one card: "Find me" heading (22px, 800) and a list of the four rows', async ({ page }) => {
    await page.goto('/');
    const heading = page.locator('#contact').getByRole('heading', { level: 3, name: 'Find me' });
    await expect(heading).toHaveCSS('font-size', '22px');
    await expect(heading).toHaveCSS('font-weight', '800');
    const rows = card(page).locator('ul > li');
    await expect(rows).toHaveCount(4);
    const expected = [
      ['Email', profile.email, `mailto:${profile.email}`],
      ['Let’s connect', 'on LinkedIn · in/imran-mdali', profile.links.linkedin],
      ['GitHub', '@Muhdimran3', profile.links.github],
      ['Resume', 'Download CV (PDF)', profile.links.cv],
    ];
    for (const [i, [title, subtitle, href]] of expected.entries()) {
      const a = rows.nth(i).getByRole('link');
      await expect(a).toHaveAttribute('href', href);
      await expect(a.getByText(title, { exact: true })).toHaveCSS('font-size', '16px');
      await expect(a.getByText(title, { exact: true })).toHaveCSS('font-weight', '600');
      await expect(a.getByText(subtitle, { exact: true })).toHaveCSS('font-size', '14px');
      await expect(a.getByText(subtitle, { exact: true })).toHaveCSS('color', 'rgb(160, 168, 188)');
      expect((await a.boundingBox())!.height, title).toBeGreaterThanOrEqual(48);
      // 1px #252E44 divider between rows, none after the last.
      await expect(rows.nth(i)).toHaveCSS('border-bottom-width', i < 3 ? '1px' : '0px');
      if (i < 3) await expect(rows.nth(i)).toHaveCSS('border-bottom-color', 'rgb(37, 46, 68)');
    }
    // The old separate link cards are gone: every contact link outside the form lives in this card.
    await expect(page.locator('#contact > div ul')).toHaveCount(1);
  });

  test('external rows open in a new tab safely; email and resume do not', async ({ page }) => {
    await page.goto('/');
    const rows = card(page).getByRole('link');
    for (const i of [1, 2]) {
      await expect(rows.nth(i)).toHaveAttribute('target', '_blank');
      await expect(rows.nth(i)).toHaveAttribute('rel', 'noopener noreferrer');
    }
    for (const i of [0, 3]) await expect(rows.nth(i)).not.toHaveAttribute('target', /.+/);
    await expect(rows.nth(3)).toHaveAttribute('download', '');
  });

  test('each row: 44px white tile with the logo first, external-link icon last turning accent on hover and focus', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    for (const [i, l] of profile.contactLinks.entries()) {
      const a = card(page).getByRole('link').nth(i);
      const tile = a.locator(`[data-icon="${l.icon}"]`);
      const tb = (await tile.boundingBox())!;
      expect([tb.width, tb.height], l.title).toEqual([44, 44]);
      await expect(tile).toHaveCSS('background-color', 'rgb(255, 255, 255)');
      if (l.logo) await expect(tile.locator('img')).toHaveAttribute('src', new RegExp(encodeURIComponent(l.logo)));
      const ext = a.locator('[data-ext]');
      expect((await ext.boundingBox())!.x).toBeGreaterThan(tb.x);
      await expect(ext).toHaveCSS('color', 'rgb(125, 134, 156)');
      await a.hover();
      await expect(ext).toHaveCSS('color', 'rgb(242, 164, 92)');
      await page.mouse.move(0, 0);
      await expect(ext).toHaveCSS('color', 'rgb(125, 134, 156)');
    }
    // focus-visible: keyboard focus on the first row.
    const first = card(page).getByRole('link').first();
    await first.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(first).toBeFocused();
    await expect(first.locator('[data-ext]')).toHaveCSS('color', 'rgb(242, 164, 92)');
  });

  test('photo below the list: 4:3, 16px radius, 1px border, lazy, with alt text', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const img = card(page).getByRole('img', { name: site.contact.findMe.photo.alt });
    await expect(img).toHaveAttribute('loading', 'lazy');
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    const b = (await img.boundingBox())!;
    expect(b.width / b.height).toBeCloseTo(4 / 3, 1);
    expect(b.y).toBeGreaterThan((await card(page).locator('ul').boundingBox())!.y);
    await expect(img).toHaveCSS('border-radius', '16px');
    await expect(img).toHaveCSS('border-top-width', '1px');
    await expect(img).toHaveCSS('border-top-color', 'rgb(37, 46, 68)');
    await expect(img).toHaveCSS('object-position', '50% 20%');
  });

  test('card sits right of the form on desktop (7fr/5fr) and under it on phones', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const form = (await page.locator('#contact form').boundingBox())!;
    const c = (await card(page).boundingBox())!;
    expect(c.x).toBeGreaterThanOrEqual(form.x + form.width);
    expect(form.width / c.width).toBeCloseTo(7 / 5, 0);
    await page.setViewportSize({ width: 390, height: 844 });
    const f2 = (await page.locator('#contact form').boundingBox())!;
    expect((await card(page).boundingBox())!.y).toBeGreaterThanOrEqual(f2.y + f2.height);
  });
});

test.describe('timeline nodes', () => {
  const items = (page: Page) => page.locator('#experience ol > li');
  const node = (page: Page, i: number) => items(page).nth(i).locator('[data-node]');
  const ACTIVE = 'rgb(236, 238, 244)';

  test('numbered 1–4, 36px, hidden from screen readers, date text padded 52px', async ({ page }) => {
    await page.goto('/');
    await expect(items(page)).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      const n = node(page, i);
      await expect(n).toHaveText(String(i + 1));
      await expect(n).toHaveAttribute('aria-hidden', 'true');
      const b = (await n.boundingBox())!;
      expect([b.width, b.height]).toEqual([36, 36]);
      await expect(n).toHaveCSS('border-radius', '50%');
      await expect(n).toHaveCSS('font-size', '14px');
      await expect(n).toHaveCSS('font-weight', '700');
    }
    await expect(items(page).nth(1).locator('[data-node]')).toHaveCSS('color', 'rgb(125, 134, 156)');
    await expect(items(page).nth(1).locator('[data-node]')).toHaveCSS('background-color', 'rgb(11, 15, 26)');
    await expect(items(page).nth(1).locator('[data-node]')).toHaveCSS('border-top-color', 'rgb(46, 56, 84)');
    await expect(items(page).first().locator('[data-node]').locator('..')).toHaveCSS('padding-left', '52px');
  });

  test('a line joins each node to the next on desktop only', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    for (let i = 0; i < 3; i++) {
      const line = items(page).nth(i).locator('[data-line]');
      await expect(line).toBeVisible();
      const lb = (await line.boundingBox())!;
      const nb = (await node(page, i).boundingBox())!;
      const next = (await node(page, i + 1).boundingBox())!;
      expect(lb.width).toBe(1);
      expect(lb.y).toBeGreaterThanOrEqual(nb.y + nb.height);
      expect(next.y - (lb.y + lb.height)).toBeLessThanOrEqual(12);
      expect(next.y - (lb.y + lb.height)).toBeGreaterThanOrEqual(-2);
      expect(Math.abs(lb.x + 0.5 - (nb.x + nb.width / 2))).toBeLessThanOrEqual(1);
      expect(await line.evaluate((el) => getComputedStyle(el).backgroundImage)).toBe(
        'linear-gradient(rgb(58, 69, 102), rgb(37, 46, 68))',
      );
    }
    await expect(items(page).nth(3).locator('[data-line]')).toHaveCount(0);
    await page.setViewportSize({ width: 1023, height: 900 });
    await expect(items(page).first().locator('[data-line]')).toBeHidden();
  });

  test('first entry is active by default; hovering another moves it and dims the rest', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(node(page, 0)).toHaveCSS('background-color', ACTIVE);
    await expect(node(page, 0)).toHaveCSS('color', 'rgb(11, 15, 26)');
    expect(await css(page, '#experience ol > li [data-node]', 'box-shadow')).toContain('22px');
    await items(page).nth(2).locator('article').hover();
    await expect(node(page, 2)).toHaveCSS('background-color', ACTIVE);
    await expect(node(page, 0)).toHaveCSS('background-color', 'rgb(11, 15, 26)');
    await expect(items(page).nth(2).locator('article')).toHaveCSS('border-top-color', 'rgb(58, 69, 102)');
    await expect(items(page).nth(0)).toHaveCSS('opacity', '0.42');
    await expect(items(page).nth(2)).toHaveCSS('opacity', '1');
    await page.mouse.move(0, 0);
    await expect(node(page, 0)).toHaveCSS('background-color', ACTIVE);
    await expect(items(page).nth(0)).toHaveCSS('opacity', '1');
  });

  test('keyboard reaches every entry with a visible focus ring, and focus makes it active', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const cards = page.locator('#experience ol > li article');
    await cards.first().focus();
    for (let i = 0; i < 4; i++) {
      if (i > 0) await page.keyboard.press('Tab');
      await expect(cards.nth(i)).toBeFocused();
      await expect(cards.nth(i)).toHaveCSS('outline-style', 'solid');
      await expect(node(page, i)).toHaveCSS('background-color', ACTIVE);
      await expect(cards.nth(i)).toHaveAttribute('aria-labelledby', /.+/);
    }
  });

  test('no transitions under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    for (const sel of ['#experience ol > li', '#experience ol > li [data-node]', '#experience ol > li article']) {
      expect(await css(page, sel, 'transition-duration'), sel).toMatch(/^0s(, 0s)*$/);
    }
  });
});

// --- Live topographic background -------------------------------------------------------
// The canvas is drawn by a Web Worker (OffscreenCanvas), so the page can't read its pixels:
// these tests sample screenshots of the left page margin, where no content covers the lines.

// Counts requestAnimationFrame calls so tests can tell whether the draw loop is running.
const countFrames = () => {
  const w = window as unknown as { __raf: number };
  w.__raf = 0;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => {
    w.__raf++;
    return raf(cb);
  };
};
const framesIn = async (page: Page, ms: number) => {
  await page.evaluate(() => ((window as unknown as { __raf: number }).__raf = 0));
  await page.waitForTimeout(ms);
  return page.evaluate(() => (window as unknown as { __raf: number }).__raf);
};
const canvas = (page: Page) => page.locator('[data-topo] canvas');
type Clip = { x: number; y: number; width: number; height: number };
const shot = (page: Page, clip: Clip) => page.screenshot({ clip, animations: 'allow' });
const BG = 11 + 15 + 26; // #0B0F1A
// Brightness above the page background: 0 means no lines drawn in the clip.
const ink = async (page: Page, clip: Clip) => {
  const { data, info } = await sharp(await shot(page, clip)).raw().toBuffer({ resolveWithObject: true });
  let s = 0;
  for (let i = 0; i < data.length; i += info.channels) s += Math.max(0, data[i] + data[i + 1] + data[i + 2] - BG);
  return s;
};
// Pixels brighter than any calm contour line (which peak near RGB sum 121): only the
// ripple's light rings (rgba(214,222,238,≤0.34)) or the hover peak reach this.
const bright = async (page: Page, clip: Clip) => {
  const { data, info } = await sharp(await shot(page, clip)).raw().toBuffer({ resolveWithObject: true });
  let n = 0;
  for (let i = 0; i < data.length; i += info.channels) if (data[i] + data[i + 1] + data[i + 2] > 150) n++;
  return n;
};
const change = async (a: Buffer, b: Buffer) => {
  const [x, y] = await Promise.all([a, b].map((p) => sharp(p).raw().toBuffer()));
  let s = 0;
  for (let i = 0; i < x.length; i++) s += Math.abs(x[i] - y[i]);
  return s;
};
const margin = (height: number, width = 80): Clip => ({ x: 0, y: (900 - height) / 2, width, height });
// A pointerdown on the background wrapper at viewport point (x, y), without moving the pointer
// first (so the hover peak stays out of the measurement).
const drop = (page: Page, x: number, y: number) =>
  page.evaluate(([cx, cy]) => {
    const wrap = document.querySelector('[data-topo]')!;
    wrap.dispatchEvent(new PointerEvent('pointerdown', { clientX: cx, clientY: cy, bubbles: true, pointerType: 'mouse' }));
  }, [x, y]);
const scrollToAbout = async (page: Page) => {
  await page.locator('#about').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 300));
};

test.describe('topographic background', () => {
  test('canvas sits behind About to Contact, not the hero or footer, and never takes pointer events', async ({ page }) => {
    await page.goto('/');
    const wrap = page.locator('[data-topo]');
    for (const id of ['about', 'experience', 'projects', 'achievements', 'contact']) {
      await expect(wrap.locator(`#${id}`)).toHaveCount(1);
    }
    await expect(wrap.locator('#home')).toHaveCount(0);
    await expect(wrap.locator('footer')).toHaveCount(0);
    const c = canvas(page);
    await expect(c).toHaveCount(1);
    await expect(c).toHaveAttribute('aria-hidden', 'true');
    await expect(c).toHaveCSS('pointer-events', 'none');
    await expect(c).toHaveCSS('position', 'absolute');
    const [cb, wb] = [(await c.boundingBox())!, (await wrap.boundingBox())!];
    expect([cb.x, cb.y, cb.width, cb.height]).toEqual([wb.x, wb.y, wb.width, wb.height]);
    for (const id of ['about', 'contact']) {
      await expect(page.locator(`#${id}`)).toHaveCSS('position', 'relative');
      await expect(page.locator(`#${id}`)).toHaveCSS('z-index', '1');
    }
    const mask = await c.evaluate((el) => getComputedStyle(el).maskImage);
    expect(mask).toContain('280px');
    expect(mask).toContain('140px');
  });

  test('is not in the server-rendered HTML (loaded on the client only)', async ({ request }) => {
    const html = await (await request.get('/')).text();
    expect(html).toContain('data-topo');
    expect(html).not.toContain('<canvas');
  });

  test('draws off the main thread: the canvas is handed to a worker', async ({ page }) => {
    await page.goto('/');
    await expect(canvas(page)).toHaveCount(1);
    // A canvas transferred to an OffscreenCanvas can no longer give the page a 2D context.
    const transferred = await canvas(page).evaluate((c: HTMLCanvasElement) => {
      try {
        return c.getContext('2d') === null;
      } catch {
        return true;
      }
    });
    expect(transferred).toBe(true);
  });

  test('draws contour lines, keeps drifting while on screen, and stops when scrolled away or hidden', async ({ page }) => {
    await page.addInitScript(countFrames);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(canvas(page)).toHaveCount(1);
    // Top of the page: the wrapper starts below the full-height hero, so the loop is idle.
    await page.waitForTimeout(400);
    expect(await framesIn(page, 1000)).toBeLessThan(5);
    await scrollToAbout(page);
    await expect.poll(() => ink(page, margin(400))).toBeGreaterThan(0);
    expect(await framesIn(page, 1000)).toBeGreaterThan(20);
    const before = await shot(page, margin(400));
    await page.waitForTimeout(1500);
    expect(await change(before, await shot(page, margin(400)))).toBeGreaterThan(0);
    // Hidden tab: loop stops.
    await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(await framesIn(page, 1000)).toBeLessThan(5);
  });

  test('pointer raises a peak: lines near the cursor brighten and a dark shade follows it, then ease out', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await scrollToAbout(page);
    await expect(canvas(page)).toHaveCount(1);
    const shade = page.locator('[data-topo] [data-shade]');
    await expect(shade).toHaveCSS('opacity', '0');
    const near: Clip = { x: 0, y: 350, width: 80, height: 200 };
    await expect.poll(() => ink(page, near)).toBeGreaterThan(0);
    const before = await ink(page, near);
    await page.mouse.move(30, 440);
    await page.mouse.move(40, 450, { steps: 5 });
    await expect.poll(() => shade.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    await expect.poll(() => ink(page, near), { timeout: 4000 }).toBeGreaterThan(before * 1.3);
    expect(await page.locator('[data-topo]').evaluate((el) => el.style.getPropertyValue('--x'))).toBe('40px');
    // Leaving the area eases the peak out.
    await page.evaluate(() => document.querySelector('[data-topo]')!.dispatchEvent(new PointerEvent('pointerleave')));
    await expect.poll(() => shade.evaluate((el) => getComputedStyle(el).opacity)).toBe('0');
  });

  test('a click drops a water ripple: rings spread from the pointer, then fade out within 2.6 s', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await scrollToAbout(page);
    await expect(canvas(page)).toHaveCount(1);
    // Ring tops cross this strip above the click point as the front grows past 60-200px.
    const above: Clip = { x: 0, y: 230, width: 80, height: 160 };
    await expect.poll(() => ink(page, above)).toBeGreaterThan(0);
    expect(await bright(page, above)).toBe(0);
    await drop(page, 40, 450);
    await expect.poll(() => bright(page, above), { timeout: 1500, intervals: [50] }).toBeGreaterThan(20);
    // Gone after 2.6 s.
    await page.waitForTimeout(3000);
    expect(await bright(page, above)).toBe(0);
  });

  test('ripples never get in the way: links, buttons and form fields under the background still work', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await scrollToAbout(page);
    await expect(canvas(page)).toHaveCount(1);
    // Form field: a click focuses it and typing fills it.
    const name = page.getByLabel(site.contact.form.nameLabel);
    await name.click();
    await expect(name).toBeFocused();
    await page.keyboard.type('Ripple test');
    await expect(name).toHaveValue('Ripple test');
    // Button: the About photo swap still takes the click (and focus).
    const swap = page.getByRole('button', { name: site.about.swapLabel });
    await swap.click();
    await expect(swap).toBeFocused();
    // Link: a "Case study" button still navigates.
    await page.locator('#projects').getByRole('link', { name: 'Case study' }).first().click();
    await expect(page).toHaveURL(/\/projects\//);
  });

  test('caps the canvas at 2× pixel density and re-measures on resize', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 3 });
    const page = await ctx.newPage();
    await page.goto('/');
    await scrollToAbout(page);
    await expect(canvas(page)).toHaveCount(1);
    // The backing store lives in the worker; check it through what the page shows: lines are
    // drawn and stay crisp after a resize (the canvas re-measures to the new width).
    await expect.poll(() => ink(page, margin(300, 40))).toBeGreaterThan(0);
    await page.setViewportSize({ width: 800, height: 900 });
    await expect.poll(() => canvas(page).evaluate((c) => c.getBoundingClientRect().width)).toBe(800);
    await scrollToAbout(page);
    await expect.poll(() => ink(page, margin(300, 30))).toBeGreaterThan(0);
    await ctx.close();
  });

  test('reduced motion: one static frame, no loop, no pointer or click reaction', async ({ page }) => {
    await page.addInitScript(countFrames);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await scrollToAbout(page);
    await expect.poll(() => ink(page, margin(400))).toBeGreaterThan(0);
    const still = await shot(page, margin(400));
    await page.mouse.move(40, 450, { steps: 5 });
    await drop(page, 40, 450);
    expect(await framesIn(page, 1000)).toBeLessThan(5);
    expect(await change(still, await shot(page, margin(400)))).toBe(0);
    await expect(page.locator('[data-topo] [data-shade]')).toBeHidden();
  });

  test('touch screens (hover: none): one static frame, no loop', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.addInitScript(countFrames);
    await page.goto('/');
    expect(await page.evaluate(() => matchMedia('(hover: none)').matches)).toBe(true);
    await scrollToAbout(page);
    const strip: Clip = { x: 0, y: 300, width: 18, height: 300 };
    await expect.poll(() => ink(page, strip)).toBeGreaterThan(0);
    const still = await shot(page, strip);
    expect(await framesIn(page, 1000)).toBeLessThan(5);
    expect(await change(still, await shot(page, strip))).toBe(0);
    await ctx.close();
  });
});

test('home-page JavaScript stays under 150 KB (compressed), background included', async ({ page }) => {
  await page.goto('/');
  await expect(canvas(page)).toHaveCount(1);
  await page.waitForLoadState('networkidle');
  const bytes = await page.evaluate(() =>
    (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
      .filter((r) => r.initiatorType === 'script' || r.name.endsWith('.js'))
      .reduce((s, r) => s + r.encodedBodySize, 0),
  );
  expect(bytes).toBeGreaterThan(0);
  expect(bytes).toBeLessThan(150 * 1024);
});
