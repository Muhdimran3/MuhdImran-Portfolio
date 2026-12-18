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
