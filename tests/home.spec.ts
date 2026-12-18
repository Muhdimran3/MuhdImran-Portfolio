import { test, expect, type Page } from '@playwright/test';
import { profile } from '../content/profile';
import { site } from '../content/site';

const box = async (page: Page, sel: string) => (await page.locator(sel).first().boundingBox())!;

test.describe('hero', () => {
  test('shows eyebrow, name, pitch and both calls to action', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('#home');
    await expect(hero.getByText(profile.eyebrow)).toBeVisible();
    await expect(hero.getByRole('heading', { level: 1 })).toHaveText(profile.fullName);
    await expect(hero.getByText(profile.headline)).toBeVisible();
    await expect(hero.getByRole('link', { name: site.hero.primaryCta })).toHaveAttribute('href', '/#projects');
    const cv = hero.getByRole('link', { name: site.hero.secondaryCta });
    await expect(cv).toHaveAttribute('href', profile.links.cv);
    await expect(cv).toHaveAttribute('download', '');
    await expect(hero.getByRole('img', { name: site.hero.portrait.alt })).toBeVisible();
  });

  test('second name line is Light 300 in #B9C0D0', async ({ page }) => {
    await page.goto('/');
    const line2 = page.locator('h1').getByText(profile.nameSecondLine);
    await expect(line2).toHaveCSS('font-weight', '300');
    await expect(line2).toHaveCSS('color', 'rgb(185, 192, 208)');
  });

  test('portrait is right of the text on desktop and above it on phones', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    expect((await box(page, '#home img[alt^="Muhammad Imran"]')).x).toBeGreaterThan((await box(page, 'h1')).x + 300);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    const p = await box(page, '#home img[alt^="Muhammad Imran"]');
    expect(p.y + p.height).toBeLessThanOrEqual((await box(page, 'h1')).y + 1);
  });

  test('fills at least the screen height on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    expect((await box(page, '#home')).height).toBeGreaterThanOrEqual(844);
  });
});

test.describe('nav', () => {
  test('desktop pill lists every section and marks the one in view', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main' });
    for (const item of site.nav) {
      await expect(nav.getByRole('link', { name: item.label, exact: true })).toHaveAttribute('href', `/#${item.id}`);
    }
    const home = nav.getByRole('link', { name: 'Home', exact: true });
    await expect(home).toHaveAttribute('aria-current', 'true');
    await expect(home).toHaveCSS('background-color', 'rgb(242, 164, 92)');
    await expect(home).toHaveCSS('color', 'rgb(26, 18, 6)');
    await page.locator('#about').scrollIntoViewIfNeeded();
    await expect(nav.getByRole('link', { name: 'About', exact: true })).toHaveAttribute('aria-current', 'true');
    await expect(home).not.toHaveAttribute('aria-current', 'true');
  });

  test('phones get a 48px menu button instead of the pill', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Experience' })).toBeHidden();
    const btn = page.getByRole('button', { name: site.menu.open });
    await expect(btn).toBeVisible();
    expect(await btn.boundingBox()).toMatchObject({ width: 48, height: 48 });
  });

  test('menu sheet: Escape closes it and focus returns to the button', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const btn = page.getByRole('button', { name: site.menu.open });
    await btn.click();
    const sheet = page.getByRole('dialog', { name: site.menu.title });
    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole('link')).toHaveCount(site.nav.length);
    for (let i = 0; i < site.nav.length + 2; i++) await page.keyboard.press('Tab');
    expect(await sheet.evaluate((el) => el.contains(document.activeElement))).toBe(true); // focus stays inside
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(btn).toBeFocused();
  });

  test('choosing a section closes the sheet and lands below the menu button', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByRole('button', { name: site.menu.open }).click();
    await page.getByRole('dialog').getByRole('link', { name: 'About', exact: true }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page).toHaveURL(/#about$/);
    const btn = (await page.getByRole('button', { name: site.menu.open }).boundingBox())!;
    const eyebrow = (await page.locator('#about p').first().boundingBox())!;
    expect(eyebrow.y).toBeGreaterThanOrEqual(btn.y + btn.height);
  });

  test('desktop jumps land below the pill', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About', exact: true }).click();
    const pill = (await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Home', exact: true }).boundingBox())!;
    const eyebrow = (await page.locator('#about p').first().boundingBox())!;
    expect(eyebrow.y).toBeGreaterThanOrEqual(pill.y + pill.height);
  });
});

import { stack } from '../content/stack';

const cols = (page: Page, sel: string) =>
  page.locator(sel).evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);

test.describe('about', () => {
  test('shows heading, bio and highlight cards from content', async ({ page }) => {
    await page.goto('/');
    const about = page.locator('#about');
    await expect(about.getByRole('heading', { level: 2 })).toHaveText(profile.aboutHeading);
    await expect(about.getByText(profile.about[0])).toBeVisible();
    for (const h of profile.highlights) {
      await expect(about.getByText(h.title, { exact: true })).toBeVisible();
      await expect(about.getByText(h.caption, { exact: true })).toBeVisible();
    }
    const accent = profile.highlights.find((h) => h.accent)!;
    await expect(about.getByText(accent.title, { exact: true })).toHaveCSS('color', 'rgb(242, 164, 92)');
  });

  test('has one tile per stack item, in content order', async ({ page }) => {
    await page.goto('/');
    const tiles = page.getByRole('list', { name: site.about.stackLabel }).getByRole('listitem');
    await expect(tiles).toHaveText(stack.map((s) => s.name));
  });

  test('stack grid has 3, 6 and 7 columns on phone, tablet and desktop', async ({ page }) => {
    const sel = 'ul[aria-label="Tech stack"]';
    for (const [w, n] of [[390, 3], [768, 6], [1440, 7]] as const) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto('/');
      expect(await cols(page, sel), `${w}px`).toBe(n);
    }
  });

  test('photo swaps on hover, keyboard focus and tap', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const swap = page.getByRole('button', { name: site.about.swapLabel });
    const second = page.getByRole('img', { name: site.about.swapPhoto.alt });
    await expect(second).toHaveCSS('opacity', '0');
    await swap.hover();
    await expect(second).toHaveCSS('opacity', '1');
    await page.mouse.move(0, 0);
    await expect(second).toHaveCSS('opacity', '0');
    await page.getByRole('link', { name: site.hero.secondaryCta, exact: true }).focus();
    await page.keyboard.press('Tab');
    await expect(swap).toBeFocused();
    await expect(second).toHaveCSS('opacity', '1');
    await swap.click();
    await expect(swap).toHaveAttribute('aria-pressed', 'true');
  });

  test('tiles lift on hover, and stay still with reduced motion', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    // Tailwind 4 moves elements with the `translate` property, not `transform`, so measure position instead.
    const tile = page.getByRole('list', { name: site.about.stackLabel }).getByRole('listitem').first();
    // Page-relative y: hovering scrolls the tile into view, so viewport-relative boxes move.
    const docY = () => tile.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    await tile.scrollIntoViewIfNeeded();
    const restY = await docY();
    await tile.hover();
    await expect(tile).toHaveCSS('border-color', 'rgb(242, 164, 92)');
    await expect.poll(docY).toBeCloseTo(restY - 2, 0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.mouse.move(0, 0);
    await tile.hover();
    await expect.poll(docY).toBeCloseTo(restY, 0);
  });
});

import { experience, education } from '../content/experience';
import { formatRange } from '../src/lib/format';

test.describe('timeline', () => {
  test('lists experience then education with formatted dates and places', async ({ page }) => {
    await page.goto('/');
    const items = page.locator('#experience ol > li');
    const entries = [...experience.map((e) => ({ name: e.company, ...e })), ...education.map((e) => ({ name: e.school, ...e }))];
    await expect(items).toHaveCount(entries.length);
    for (const [i, e] of entries.entries()) {
      await expect(items.nth(i).getByRole('heading', { level: 3 })).toHaveText(e.name);
      await expect(items.nth(i)).toContainText(formatRange(e.start, e.end));
      await expect(items.nth(i)).toContainText(e.location);
    }
  });

  test('Deloitte card shows role · unit, every highlight and every tool chip', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('#experience ol > li').first();
    const d = experience[0];
    await expect(card).toContainText(`${d.role} · ${d.unit}`);
    await expect(card.getByRole('listitem')).toHaveText([...d.highlights, ...d.tools]);
  });

  test('IIUM card shows its description', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#experience')).toContainText(education[0].description!);
  });

  test('dates sit in a 200px column on desktop and above the card on phones', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const date = page.locator('#experience ol > li > :first-child').first();
    const card = page.locator('#experience ol > li > article').first();
    expect((await card.boundingBox())!.x - (await date.boundingBox())!.x).toBeGreaterThanOrEqual(240);
    await page.setViewportSize({ width: 390, height: 844 });
    const d = (await date.boundingBox())!;
    expect(d.y + d.height).toBeLessThanOrEqual((await card.boundingBox())!.y);
  });
});

import { projects } from '../content/projects';

test.describe('projects', () => {
  const featured = projects.find((p) => p.featured)!;
  const others = projects.filter((p) => !p.featured);

  test('featured project comes first with pill, meta, chips and both buttons', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('#projects article');
    await expect(cards).toHaveCount(projects.length);
    const card = cards.first();
    await expect(card.getByRole('heading', { level: 3 })).toHaveText(featured.name);
    await expect(card).toContainText(featured.badge!);
    await expect(card).toContainText(featured.tagline);
    await expect(card).toContainText(`${featured.role} · ${featured.cardTeam} · ${featured.date}`);
    await expect(card).toContainText(featured.highlight!);
    await expect(card.getByRole('list').getByRole('listitem')).toHaveText(featured.stack);
    await expect(card.getByRole('link', { name: site.projects.caseStudy })).toHaveAttribute('href', `/projects/${featured.slug}`);
    await expect(card.getByRole('link', { name: site.projects.github })).toHaveAttribute('href', featured.links.repo!);
  });

  test('other projects follow in content order with at most four chips', async ({ page }) => {
    await page.goto('/');
    for (const [i, p] of others.entries()) {
      const card = page.locator('#projects article').nth(i + 1);
      await expect(card.getByRole('heading', { level: 3 })).toHaveText(p.name);
      await expect(card).toContainText(`${p.role} · ${p.date}`);
      await expect(card.getByRole('list').getByRole('listitem')).toHaveText(p.stack.slice(0, 4));
      await expect(card.getByRole('link', { name: site.projects.caseStudy })).toHaveAttribute('href', `/projects/${p.slug}`);
      await expect(card.getByRole('link', { name: site.projects.github })).toHaveCount(0);
    }
  });

  test('Pocket Doctor shows its first two phone screens', async ({ page }) => {
    await page.goto('/');
    const pd = projects.find((p) => p.slug === 'pocket-doctor')!;
    const card = page.locator('#projects article', { hasText: pd.name });
    const phones = pd.images.filter((i) => i.kind === 'phone').slice(0, 2);
    await expect(card.getByRole('img')).toHaveCount(2);
    for (const img of phones) await expect(card.getByRole('img', { name: img.alt })).toBeVisible();
  });

  test('featured screenshot is left of its text on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const card = page.locator('#projects article').first();
    const img = (await card.getByRole('img').boundingBox())!;
    const h3 = (await card.getByRole('heading').boundingBox())!;
    expect(img.x + img.width).toBeLessThanOrEqual(h3.x);
  });
});

import { achievements } from '../content/achievements';
import { formatDay } from '../src/lib/format';

test.describe('achievements', () => {
  const award = achievements.find((a) => a.kind === 'award')!;

  test('award card shows photo, date pill, title, event, description and actions', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('#achievements article').first();
    await expect(card.getByRole('img', { name: award.image!.alt })).toBeVisible();
    await expect(card).toContainText(`${site.achievements.awardLabel} · ${formatDay(award.date)}`);
    await expect(card.getByRole('heading', { level: 3 })).toHaveText(award.title);
    await expect(card).toContainText(`${award.event}, ${award.location}`);
    await expect(card).toContainText(award.description!);
    await expect(card.getByRole('link', { name: site.achievements.viewCertificate })).toHaveAttribute('href', award.file);
    await expect(card.getByRole('link', { name: site.achievements.seeProject })).toHaveAttribute('href', `/projects/${award.projectSlug}`);
  });

  test('one certificate card per achievement, each opening its PDF', async ({ page }) => {
    await page.goto('/');
    const certs = page.getByRole('list', { name: site.achievements.certificatesLabel }).getByRole('link');
    await expect(certs).toHaveCount(achievements.length);
    for (const [i, a] of achievements.entries()) {
      await expect(certs.nth(i)).toContainText(a.certificateTitle ?? a.title);
      await expect(certs.nth(i)).toHaveAttribute('href', a.file);
      await expect(certs.nth(i).getByRole('img', { name: a.preview.alt })).toBeVisible();
    }
  });

  test('award photo is left of its text on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const card = page.locator('#achievements article').first();
    const img = (await card.getByRole('img').boundingBox())!;
    const h3 = (await card.getByRole('heading').boundingBox())!;
    expect(img.x + img.width).toBeLessThanOrEqual(h3.x);
  });
});

test.describe('contact', () => {
  const f = site.contact.form;

  test('fields are labelled, required and limited like the Phase 5 schema', async ({ page }) => {
    await page.goto('/');
    const name = page.getByLabel(f.nameLabel);
    await expect(name).toHaveAttribute('placeholder', f.namePlaceholder);
    await expect(name).toHaveAttribute('autocomplete', 'name');
    await expect(name).toHaveAttribute('minlength', '2');
    await expect(name).toHaveAttribute('maxlength', '80');
    const email = page.getByLabel(f.emailLabel, { exact: true });
    await expect(email).toHaveAttribute('type', 'email');
    await expect(email).toHaveAttribute('autocomplete', 'email');
    const msg = page.getByLabel(f.messageLabel);
    await expect(msg).toHaveAttribute('minlength', '10');
    await expect(msg).toHaveAttribute('maxlength', '2000');
    for (const el of [name, email, msg]) await expect(el).toHaveAttribute('required', '');
  });

  test('submitting keeps the message out of the URL and offers a mailto link', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel(f.nameLabel).fill('Test Recruiter');
    await page.getByLabel(f.emailLabel, { exact: true }).fill('recruiter@example.com');
    await page.getByLabel(f.messageLabel).fill('We would like to talk about a role.');
    await page.getByRole('button', { name: f.submit }).click();
    await expect(page).not.toHaveURL(/\?/);
    const status = page.getByRole('status');
    await expect(status).toContainText(f.notReady);
    await expect(status.getByRole('link')).toHaveAttribute('href', `mailto:${profile.email}`);
  });

  test('link cards show label, value and the right href', async ({ page }) => {
    await page.goto('/');
    for (const l of site.contact.links) {
      const link = page.locator('#contact a', { hasText: l.value });
      await expect(link).toContainText(l.label);
      await expect(link).toHaveAttribute('href', l.href);
      if (l.download) await expect(link).toHaveAttribute('download', '');
    }
  });

  test('form is beside the link cards on desktop and above them on phones', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const form = page.locator('#contact form');
    const cards = page.locator('#contact a', { hasText: site.contact.links[0].value });
    expect((await cards.boundingBox())!.x).toBeGreaterThan((await form.boundingBox())!.x + (await form.boundingBox())!.width - 1);
    await page.setViewportSize({ width: 390, height: 844 });
    const fb = (await form.boundingBox())!;
    expect((await cards.boundingBox())!.y).toBeGreaterThanOrEqual(fb.y + fb.height);
  });

  test('footer shows copyright and location in muted text', async ({ page }) => {
    await page.goto('/');
    const footer = page.getByRole('contentinfo');
    await expect(footer).toContainText(site.footer.copyright);
    await expect(footer).toContainText(profile.location);
    await expect(footer).toHaveCSS('color', 'rgb(160, 168, 188)');
  });
});

test.describe('contact without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('submitting before the page is interactive never puts the message in the URL', async ({ page }) => {
    const f = site.contact.form;
    await page.goto('/');
    await page.getByLabel(f.nameLabel).fill('Test Recruiter');
    await page.getByLabel(f.emailLabel, { exact: true }).fill('recruiter@example.com');
    await page.getByLabel(f.messageLabel).fill('A private message about a role.');
    await page.getByLabel(f.messageLabel).press('Control+Enter');
    await page.getByLabel(f.nameLabel).press('Enter');
    await expect(page).not.toHaveURL(/\?/);
    await expect(page.getByRole('button', { name: f.submit })).toBeDisabled();
    await expect(page.locator('#contact').getByRole('link', { name: profile.email }).first()).toBeVisible();
  });
});

test.describe('menu sheet on rotation', () => {
  test('widening past 640px with the sheet open closes it and leaves the page usable', async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 960 });
    await page.goto('/');
    await page.getByRole('button', { name: site.menu.open }).click();
    await expect(page.getByRole('dialog', { name: site.menu.title })).toBeVisible();
    await page.setViewportSize({ width: 960, height: 600 });
    await expect(page.locator('dialog')).not.toHaveAttribute('open', '');
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Contact', exact: true }).click({ timeout: 3000 });
    await expect(page).toHaveURL(/#contact$/);
  });
});

// Breakpoints from docs/architecture.md: phone < 640, tablet 640–1023, laptop 1024+.
test.describe('architecture breakpoints', () => {
  const nav = (page: Page) => page.getByRole('navigation', { name: 'Main' });

  test('pill from 640px, menu button below it, and the pill clears the logo', async ({ page }) => {
    await page.setViewportSize({ width: 639, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('button', { name: site.menu.open })).toBeVisible();
    await page.setViewportSize({ width: 640, height: 900 });
    await expect(page.getByRole('button', { name: site.menu.open })).toBeHidden();
    const pillHome = nav(page).getByRole('link', { name: 'Home', exact: true });
    await expect(pillHome).toBeVisible();
    const logo = (await nav(page).getByRole('link', { name: /^MI\./ }).boundingBox())!;
    const pill = (await pillHome.boundingBox())!;
    expect(pill.x).toBeGreaterThan(logo.x + logo.width);
  });

  test('tablet hero puts the portrait right of the name', async ({ page }) => {
    for (const width of [640, 768]) {
      await page.setViewportSize({ width, height: 1024 });
      await page.goto('/');
      const portrait = (await box(page, '#home img[alt^="Muhammad Imran"]'));
      const h1 = await box(page, 'h1');
      expect(portrait.x, `${width}px`).toBeGreaterThanOrEqual(h1.x + h1.width - 1);
    }
  });

  test('tablet keeps About, the featured project and Contact stacked, with the timeline beside its dates', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    const photo = await box(page, '#about button[aria-pressed]');
    expect(photo.y + photo.height).toBeLessThanOrEqual((await box(page, '#about h2')).y);
    const featured = page.locator('#projects article').first();
    const shot = (await featured.getByRole('img').boundingBox())!;
    expect(shot.y + shot.height).toBeLessThanOrEqual((await featured.getByRole('heading').boundingBox())!.y);
    const form = await box(page, '#contact form');
    expect((await box(page, '#contact ul')).y).toBeGreaterThanOrEqual(form.y + form.height);
    const date = await box(page, '#experience ol > li > :first-child');
    const card = await box(page, '#experience ol > li > article');
    expect(card.x - date.x).toBeGreaterThanOrEqual(160);
  });

  test('laptop puts About, the featured project and Contact in two columns', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto('/');
    const photo = await box(page, '#about button[aria-pressed]');
    expect(photo.x + photo.width).toBeLessThanOrEqual((await box(page, '#about h2')).x);
    const featured = page.locator('#projects article').first();
    const shot = (await featured.getByRole('img').boundingBox())!;
    expect(shot.x + shot.width).toBeLessThanOrEqual((await featured.getByRole('heading').boundingBox())!.x);
    const form = await box(page, '#contact form');
    expect((await box(page, '#contact ul')).x).toBeGreaterThanOrEqual(form.x + form.width);
  });
});

test.describe('contact logos', () => {
  test('email, LinkedIn and GitHub cards show their logo before the label', async ({ page }) => {
    await page.goto('/');
    for (const l of site.contact.links.filter((x) => x.icon !== 'resume')) {
      const card = page.locator('#contact a', { hasText: l.value });
      const icon = card.locator(`[data-icon="${l.icon}"]`);
      await expect(icon).toBeVisible();
      const label = (await card.getByText(l.label, { exact: true }).boundingBox())!;
      expect((await icon.boundingBox())!.x).toBeLessThan(label.x);
      // Uses Imran's own logo file from public/logos/contact/, and it loaded.
      expect(l.logo, l.label).toBe(`/logos/contact/${l.icon}.webp`);
      const img = icon.locator('img');
      await expect(img).toHaveAttribute('src', new RegExp(encodeURIComponent(l.logo!)));
      await img.scrollIntoViewIfNeeded(); // lazy-loaded below the fold
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    }
  });
});
