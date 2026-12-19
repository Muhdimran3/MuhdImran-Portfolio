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

test.describe('project screenshots', () => {
  test('screen projects: main screenshot with caption only when there is one', async ({ page }) => {
    for (const slug of ['exposure-radar', 'apac-claims']) {
      const p = projects.find((x) => x.slug === slug)!;
      await page.goto(`/projects/${slug}`);
      const fig = page.getByRole('region', { name: 'Screenshots' }).locator('figure');
      await expect(fig.getByRole('img', { name: p.images[0].alt })).toBeVisible();
      if (p.images[0].caption) await expect(fig.locator('figcaption')).toHaveText(p.images[0].caption);
      else await expect(fig.locator('figcaption')).toHaveCount(0);
    }
  });

  test('Pocket Doctor: the five framed phone screens, in order, with their alt text; login and sign-up gone', async () => {
    const p = projects.find((x) => x.slug === 'pocket-doctor')!;
    expect(p.images.map(({ src, alt, kind }) => [src, alt, kind])).toEqual([
      ['/projects/pocket-doctor/home.webp', "Pocket Doctor home screen with Check symptoms and today's reminder", 'phone'],
      ['/projects/pocket-doctor/chat.webp', 'Pocket Doctor AI symptom-checker chat with a diagnosis summary', 'phone'],
      ['/projects/pocket-doctor/medicine-timer.webp', 'Pocket Doctor form for adding a medicine timer', 'phone'],
      ['/projects/pocket-doctor/timer-list.webp', 'Pocket Doctor medicine timer list with overdue, today and taken reminders', 'phone'],
      ['/projects/pocket-doctor/notification.webp', 'Pocket Doctor medicine reminder notification on an Android lock screen', 'phone'],
    ]);
    for (const img of p.images) expect(img.width).toBe(560);
    for (const gone of ['login', 'sign-up']) {
      expect(fs.existsSync(`public/projects/pocket-doctor/${gone}.webp`)).toBe(false);
    }
  });

  test('Pocket Doctor gallery on desktop: 280px phones, lazy, no extra frame or background box', async ({ page }) => {
    const p = projects.find((x) => x.slug === 'pocket-doctor')!;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/projects/pocket-doctor');
    const list = page.getByRole('region', { name: 'Screenshots' }).getByRole('list');
    const items = list.getByRole('listitem');
    await expect(items).toHaveCount(p.images.length);
    await expect(list).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    for (const [i, img] of p.images.entries()) {
      const el = items.nth(i).getByRole('img', { name: img.alt });
      await expect(el).toHaveAttribute('loading', 'lazy');
      await expect(el).toHaveCSS('border-top-width', '0px');
      await expect(el).toHaveCSS('border-top-left-radius', '0px');
      await expect(items.nth(i)).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await el.scrollIntoViewIfNeeded();
      await expect.poll(() => el.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0)).toBe(true);
      const b = (await el.boundingBox())!;
      expect(Math.round(b.width)).toBe(280);
      expect(b.height / b.width).toBeCloseTo(img.height / img.width, 2);
    }
    // Wraps rather than scrolls on desktop.
    expect(await list.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0);
  });

  test('Pocket Doctor gallery on phones: one horizontal scroll-snap row, reachable by keyboard', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/projects/pocket-doctor');
    const list = page.getByRole('region', { name: 'Screenshots' }).getByRole('list');
    const items = list.getByRole('listitem');
    await expect(list).toHaveCSS('scroll-snap-type', 'x mandatory');
    await expect(list).toHaveCSS('overflow-x', 'auto');
    await expect(items.first()).toHaveCSS('scroll-snap-align', 'start');
    const ys = await items.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(new Set(ys).size).toBe(1);
    expect(await list.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
    await expect(list).toHaveAttribute('tabindex', '0');
    // The row scrolls inside itself; the page never scrolls sideways.
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
});

test.describe('project sections', () => {
  for (const p of projects) {
    test(`${p.slug}: problem, work and results in design order`, async ({ page }) => {
      await page.goto(`/projects/${p.slug}`);
      const h2 = page.locator('main h2');
      await expect(h2.nth(0)).toHaveText('The problem');
      await expect(h2.nth(1)).toHaveText(p.workHeading);
      await expect(h2.nth(2)).toHaveText('Results');
      for (const para of p.problem) await expect(page.getByRole('region', { name: 'The problem' })).toContainText(para);
      const items = page.getByRole('region', { name: p.workHeading }).getByRole('listitem');
      await expect(items).toHaveText(p.work.map((w) => `${w.title}: ${w.body}`));
      const results = page.getByRole('region', { name: 'Results' });
      for (const r of p.results) {
        await expect(results.getByText(r.value, { exact: true })).toHaveCSS('color', 'rgb(242, 164, 92)');
        await expect(results.getByText(r.label, { exact: true })).toBeVisible();
      }
    });
  }

  test('problem and work sit beside their headings on laptops, stacked on phones', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/projects/exposure-radar');
    const region = page.getByRole('region', { name: 'The problem' });
    const h = (await region.locator('h2').boundingBox())!;
    const t = (await region.locator('p').first().boundingBox())!;
    expect(t.x).toBeGreaterThan(h.x + h.width);
    await page.setViewportSize({ width: 390, height: 844 });
    const h2 = (await region.locator('h2').boundingBox())!;
    expect((await region.locator('p').first().boundingBox())!.y).toBeGreaterThan(h2.y + h2.height - 1);
  });
});

test.describe('project page ending', () => {
  test('code panel: repo projects open GitHub in a new tab; Pocket Doctor has no panel and no GitHub link', async ({ page }) => {
    for (const p of projects) {
      await page.goto(`/projects/${p.slug}`);
      const panel = page.getByRole('region', { name: 'See the code' });
      if (p.links.repo) {
        const a = panel.getByRole('link', { name: 'View on GitHub' });
        await expect(a).toHaveAttribute('href', p.links.repo);
        await expect(a).toHaveAttribute('target', '_blank');
        await expect(a).toHaveAttribute('rel', 'noopener noreferrer');
        if (p.repoNote) await expect(panel).toContainText(p.repoNote);
      } else {
        await expect(panel).toHaveCount(0);
        await expect(page.locator('main a[href*="github.com"]')).toHaveCount(0);
      }
    }
  });

  test('previous and next follow content order, without wrap-around or self-links', async ({ page }) => {
    const expected: Record<string, [string | null, string | null]> = {
      'exposure-radar': [null, 'apac-claims'],
      'apac-claims': ['exposure-radar', 'pocket-doctor'],
      'pocket-doctor': ['apac-claims', null],
    };
    const name = (s: string) => projects.find((p) => p.slug === s)!.name;
    for (const [slug, [prev, next]] of Object.entries(expected)) {
      await page.goto(`/projects/${slug}`);
      const nav = page.getByRole('navigation', { name: 'More projects' });
      const prevLink = nav.getByRole('link', { name: /Previous project/ });
      const nextLink = nav.getByRole('link', { name: /Next project/ });
      if (prev) {
        await expect(prevLink).toHaveAttribute('href', `/projects/${prev}`);
        await expect(prevLink).toContainText(name(prev));
      } else await expect(prevLink).toHaveCount(0);
      if (next) {
        await expect(nextLink).toHaveAttribute('href', `/projects/${next}`);
        await expect(nextLink).toContainText(name(next));
      } else await expect(nextLink).toHaveCount(0);
      await expect(nav.locator(`a[href="/projects/${slug}"]`)).toHaveCount(0);
    }
    await page.getByRole('navigation', { name: 'More projects' }).getByRole('link', { name: /Previous project/ }).click();
    await expect(page).toHaveURL(/\/projects\/apac-claims$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('APAC Claims Platform');
  });
});

test.describe('project page navigation', () => {
  test('nav on a project page marks Projects and still reaches home sections', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/projects/apac-claims');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: 'Projects', exact: true })).toHaveAttribute('aria-current', 'true');
    await expect(nav.getByRole('link', { name: 'Home', exact: true })).not.toHaveAttribute('aria-current', /.+/);
    await nav.getByRole('link', { name: 'About', exact: true }).click();
    await expect(page).toHaveURL(/\/#about$/);
    await expect(page.locator('#about')).toBeInViewport();
  });

  test('the logo link names where it goes: the home page, not "top" of a project page', async ({ page }) => {
    await page.goto('/projects/exposure-radar');
    const logo = page.getByRole('navigation', { name: 'Main' }).locator('a[href="/#home"]').first();
    await expect(logo).toHaveAccessibleName('MI. Home page');
    await logo.click();
    await expect(page).toHaveURL(/\/#home$/);
  });

  test('every home "Case study" button opens its project page', async ({ page }) => {
    for (const p of projects) {
      await page.goto('/');
      await page
        .locator('#projects')
        .getByRole('link', { name: 'Case study' })
        .and(page.locator(`[href="/projects/${p.slug}"]`))
        .click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(p.name);
    }
  });

  test('"Back to projects" returns to the home projects section', async ({ page }) => {
    await page.goto('/projects/pocket-doctor');
    await page.getByRole('link', { name: 'Back to projects' }).click();
    await expect(page).toHaveURL(/\/#projects$/);
    await expect(page.locator('#projects')).toBeInViewport();
  });
});
