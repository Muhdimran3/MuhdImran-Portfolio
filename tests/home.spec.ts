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
