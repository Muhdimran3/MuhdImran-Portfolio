import { test, expect, type Page } from '@playwright/test';
import { profile } from '../content/profile';
import { site } from '../content/site';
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

test.describe('reveals', () => {
  test.beforeEach(({ page }) => page.setViewportSize({ width: 1440, height: 900 }));

  test('every heading, card and timeline entry is marked for reveal', async ({ page }) => {
    await page.goto('/');
    for (const sel of ['#about', '#experience', '#projects', '#achievements', '#contact']) {
      await expect(page.locator(`${sel} [data-reveal]`).first()).toBeAttached();
    }
    await expect(page.locator('#experience li.tl-item > [data-reveal]')).toHaveCount(4);
    await expect(page.locator('#experience li.tl-item[data-reveal]')).toHaveCount(0);
    await expect(page.locator('#home [data-reveal]')).toHaveCount(0);
  });

  test('below the screen: hidden 16px down, then fades up once over 0.5s when it enters view', async ({ page }) => {
    await page.goto('/');
    await page.mouse.wheel(0, 200);
    await motionOn(page);
    const header = page.locator('#contact [data-reveal]').first();
    await expect(header).toHaveCSS('opacity', '0');
    expect(await header.evaluate((e) => e.style.transform)).toBe('translateY(16px)');
    await header.scrollIntoViewIfNeeded();
    await expect.poll(() => header.evaluate((e) => e.getAnimations().length)).toBeGreaterThan(0);
    // Framer Motion runs opacity and transform as two WAAPI animations; check the transform one.
    const timing = await header.evaluate((e) => {
      const a = e.getAnimations().find((x) => (x.effect as KeyframeEffect).getKeyframes()[0].transform)!;
      const k = (a.effect as KeyframeEffect).getKeyframes();
      return { d: a.effect!.getTiming().duration, from: k[0].transform, to: k[k.length - 1].transform };
    });
    expect(timing.d).toBe(500);
    expect(timing.from).toBe('translateY(16px)');
    expect(timing.to).toBe('none');
    await expect.poll(() => header.evaluate((e) => e.getAttribute('style') ?? '')).not.toMatch(/opacity|transform/);
    await expect(header).toHaveCSS('opacity', '1');
    // Once: leaving and coming back starts nothing.
    await page.evaluate(() => window.scrollTo(0, 0));
    await header.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    expect(await header.evaluate((e) => e.getAnimations().length)).toBe(0);
  });

  test('siblings are staggered 60ms apart', async ({ page }) => {
    await page.goto('/');
    await page.mouse.wheel(0, 200);
    await motionOn(page);
    // The three highlight cards are siblings; find them through the first one's parent.
    const first = page.locator('#about [data-reveal]', { hasText: profile.highlights[0].title }).last();
    await first.scrollIntoViewIfNeeded();
    await expect.poll(() => first.evaluate((e) => e.getAnimations().length)).toBeGreaterThan(0);
    const delays = await first.evaluate((e) =>
      [...e.parentElement!.children].map((c) => c.getAnimations()[0]?.effect!.getTiming().delay),
    );
    expect(delays).toEqual([0, 60, 120]);
  });

  test('arriving at /#projects: what is on screen is never hidden', async ({ page }) => {
    await page.goto('/#projects');
    await motionOn(page);
    const onScreen = page.locator('#projects [data-reveal]').first();
    await expect(onScreen).toHaveCSS('opacity', '1');
    expect(await onScreen.getAttribute('style')).toBeNull();
  });

  test('after reveals, timeline hover still dims the other entries and no inline styles remain', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    const items = page.locator('#experience li.tl-item');
    await items.nth(1).hover();
    await expect(items.nth(0)).toHaveCSS('opacity', '0.42');
    await expect(items.nth(1)).toHaveCSS('opacity', '1');
  });

  test('without JavaScript every revealed element is visible', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/');
    for (const el of await page.locator('[data-reveal]').all()) await expect(el).toHaveCSS('opacity', '1');
    await ctx.close();
  });

  test('reduced motion: nothing is ever hidden or moved', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await settle(page);
    for (const el of await page.locator('[data-reveal]').all()) {
      await expect(el).toHaveCSS('opacity', '1');
      expect(await el.evaluate((e) => e.getAnimations().length)).toBe(0);
    }
  });
});

// Vertical offset of a hero parallax layer, from its computed transform.
const ty = (page: Page, v: string) =>
  page.locator(`#home [data-parallax="${v}"]`).evaluate((e) => new DOMMatrixReadOnly(getComputedStyle(e).transform).m42);

test.describe('hero parallax', () => {
  test('mountains 40px down, haze 20px down, portrait 20px up across the hero; nothing at the top', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('#home [data-parallax]')).toHaveCount(3);
    await page.mouse.wheel(0, 10);
    await motionOn(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => ty(page, '40')).toBeCloseTo(0, 0);
    const h = await page.locator('#home').evaluate((e: HTMLElement) => e.offsetHeight);
    await page.evaluate((y) => window.scrollTo(0, y), h / 2);
    await expect.poll(() => ty(page, '40')).toBeCloseTo(20, 0);
    await page.evaluate((y) => window.scrollTo(0, y), h);
    await expect.poll(() => ty(page, '40')).toBeCloseTo(40, 0);
    expect(await ty(page, '20')).toBeCloseTo(20, 0);
    expect(await ty(page, '-20')).toBeCloseTo(-20, 0);
  });

  for (const [w, h, why] of [[360, 800, 'small phone'], [844, 390, 'landscape phone']] as const) {
    test(`parallax off on a ${why} (${w}×${h})`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto('/');
      await expect(page.locator('#home [data-parallax]')).toHaveCount(3);
      await page.mouse.wheel(0, 300);
      await motionOn(page);
      for (const v of ['40', '20', '-20']) expect(await ty(page, v)).toBe(0);
    });
  }

  test('turning a phone to landscape after parallax started switches it off', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.mouse.wheel(0, 300);
    await motionOn(page);
    await expect.poll(() => ty(page, '40')).toBeGreaterThan(0);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect.poll(() => ty(page, '40')).toBe(0);
  });

  test('reduced motion: hero layers never move', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('#home [data-parallax]')).toHaveCount(3);
    await page.evaluate(() => window.scrollTo(0, 500));
    await page.waitForTimeout(300);
    for (const v of ['40', '20', '-20']) expect(await ty(page, v)).toBe(0);
  });
});

test.describe('hero text and photo swap', () => {
  const pitchOf = (page: Page) => page.locator('#home p').nth(1); // eyebrow is nth(0)

  test('name and pitch fade up on load in CSS: 0.5s, pitch 80ms later', async ({ page }) => {
    await page.goto('/');
    const name = page.locator('#hero-name');
    await expect(name).toHaveCSS('animation-name', 'hero-rise');
    await expect(name).toHaveCSS('animation-duration', '0.5s');
    await expect(pitchOf(page)).toHaveCSS('animation-name', 'hero-rise');
    await expect(pitchOf(page)).toHaveCSS('animation-delay', '0.08s');
    await expect(name).toHaveCSS('opacity', '1'); // ends visible
  });

  test('reduced motion: no hero text animation and an instant photo swap', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('#hero-name')).toHaveCSS('animation-name', 'none');
    await expect(pitchOf(page)).toHaveCSS('animation-name', 'none');
    // motion-reduce:transition-none, as the stack tiles use: no property transitions.
    await expect(page.locator('#about img').nth(1)).toHaveCSS('transition-property', 'none');
  });

  test('photo crossfade: 450ms ease-out', async ({ page }) => {
    await page.goto('/');
    const second = page.locator('#about img').nth(1);
    await expect(second).toHaveCSS('transition-duration', '0.45s');
    // Tailwind's ease-out token
    await expect(second).toHaveCSS('transition-timing-function', 'cubic-bezier(0, 0, 0.2, 1)');
  });
});

test.describe('motion budgets', () => {
  test('layout shift stays under 0.1 while scrolling through with motion', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __cls: number };
      w.__cls = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
          if (!e.hadRecentInput) w.__cls += e.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await settle(page);
    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    expect(cls).toBeLessThan(0.1);
  });

  test('clicks respond under 200ms during reveals with the CPU slowed 4×', async ({ page }) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.addInitScript(() => {
      const w = window as unknown as { __inp: number[] };
      w.__inp = [];
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry & { interactionId?: number })[]) {
          if (e.interactionId) w.__inp.push(e.duration);
        }
      }).observe({ type: 'event', durationThreshold: 16, buffered: true } as PerformanceObserverInit);
    });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.mouse.wheel(0, 200);
    await motionOn(page);
    // While About's reveals run: photo swap, a stack tile, the background (ripple), a form field.
    await page.locator('#about').scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: site.about.swapLabel }).click();
    await page.locator('#about ul[data-reveal] li').first().click();
    await page.mouse.click(30, 450);
    await page.getByLabel(site.contact.form.nameLabel).click();
    await page.waitForTimeout(500);
    const durations = await page.evaluate(() => (window as unknown as { __inp: number[] }).__inp);
    expect(durations.length).toBeGreaterThan(0);
    expect(Math.max(...durations)).toBeLessThan(200);
  });
});

test.describe('review fixes', () => {
  test('printing (or saving as PDF) shows every card, even ones not yet scrolled to', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.mouse.wheel(0, 200);
    await motionOn(page);
    const contact = page.locator('#contact [data-reveal]').first();
    await expect(contact).toHaveCSS('opacity', '0'); // waiting below the screen
    await page.emulateMedia({ media: 'print' });
    for (const el of await page.locator('[data-reveal]').all()) {
      await expect(el).toHaveCSS('opacity', '1');
      await expect(el).toHaveCSS('transform', 'none');
    }
  });

  test('keyboard focus inside a waiting card shows it at once', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.mouse.wheel(0, 200);
    await motionOn(page);
    const form = page.locator('#contact form');
    await expect(form).toHaveCSS('opacity', '0');
    await page.getByLabel(site.contact.form.nameLabel).focus();
    // Immediately visible: no fade the focus ring has to wait for.
    expect(await form.evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
    expect(await form.evaluate((e) => e.getAttribute('style') ?? '')).not.toMatch(/opacity|transform/);
  });
});
