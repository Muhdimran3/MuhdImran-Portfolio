# Phase 1 — Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the starter package (`content/`, `public/`, `docs/`) into a deployable Next.js site with the design tokens, Hanken Grotesk, root metadata from `content/profile.ts`, and a Playwright smoke test — pushed to `main`, ready for Imran to import into Vercel.

**Architecture:** Scaffold with `create-next-app` in a temp folder and move its files in, keeping the starter package as it is. Tokens live as CSS variables in `src/app/globals.css` and are mapped into Tailwind v4 through `@theme inline`. The root layout reads all text from `content/profile.ts` through a new `@content/*` path alias. A single `tests/smoke.spec.ts` runs against a production build at several widths.

**Tech Stack:** Next.js 16 (App Router, Turbopack), TypeScript strict, Tailwind CSS 4, `next/font/google`, Playwright + `@axe-core/playwright`, ESLint (flat config from create-next-app). Use the current stable versions (as of 2026-12-18: next 16.5.3, tailwindcss 4.3.5, @playwright/test 1.66.1), pinned exactly.

**Spec:** `CLAUDE.md` (Phase 1 section and Ground rules), `docs/architecture.md`, `docs/design.md`, `docs/design-reference/`.

## Global Constraints

- Never overwrite or delete `content/`, `public/`, `docs/`, `CLAUDE.md`, `README.md`, `.env.example`.
- "Content lives only in `content/*.ts`. Components import it; never hard-code names, dates, numbers or claims."
- Font: "Hanken Grotesk via `next/font/google`. No other font families." Weights 300, 400, 500, 600, 800.
- Secrets: "`RESEND_API_KEY` and `CONTACT_TO_EMAIL` only in Vercel env vars and a local `.env.local` (git-ignored). Never commit them."
- Never publish phone numbers, matric numbers, report signatures, or any `.env` value. Email only as a `mailto:` link.
- Accessibility: WCAG 2.1 AA, meaning 4.5:1 text contrast, visible focus, alt text, and respect for `prefers-reduced-motion`. Body text never below 16 px.
- Responsive: "320 px to 2560 px, no horizontal scroll; check at 360, 390, 768, 1024, 1440, 1920."
- Before each commit: `npm run lint`, `npm run typecheck`, `npm run test:smoke` (from Task 2 on, when the smoke test exists).
- Versions pinned exactly (`.npmrc` `save-exact=true`, no `^`/`~` in `package.json`).
- Production URL: `https://muhdimran.vercel.app`. Vercel project name `muhdimran`.
- The labels and copy you add use sentence case.
- **Out of scope for Phase 1:** nav, sections, motion, contact API, security headers, sitemap/robots, Prettier, Lighthouse CI. Nav belongs to Phase 2 in `CLAUDE.md`, even though the architecture's build plan lists it under Phase 1.

## Review Focus

1. **OS set to light mode.** The create-next-app `globals.css` flips to a light background under `prefers-color-scheme: light`. The site must stay `#0B0F1A`. This is tested in Task 3.
2. **The narrowest and widest screens (320 px and 2560 px).** The spec's six check widths skip both ends of the supported range, so the smoke test adds them. This is tested in Task 2.
3. **Link previews on LinkedIn and WhatsApp.** `og:image` must be an absolute `https://muhdimran.vercel.app/...` URL (it needs `metadataBase`), and the image file must actually be served. This is tested in Task 4.
4. **An unknown URL.** It must return a real 404 that still uses the dark theme, not a white default page. This is tested in Task 3.
5. **A fresh clone with no `.next/` folder and no `next-env.d.ts`.** `npm run typecheck` must still pass because the script generates the types first. This is checked in Tasks 1 and 5.

---

### Task 1: Repository, scaffold and scripts

**Files:**
- Move: `../.git` → `./.git` (the app folder becomes the repo root)
- Create (from scaffold): `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `next-env.d.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `src/app/favicon.ico`
- Create: `.npmrc`
- Modify: `.gitignore` (from scaffold)

**Interfaces:**
- Produces: path aliases `@/*` → `./src/*` and `@content/*` → `./content/*`; npm scripts `dev`, `build`, `start`, `lint`, `typecheck`.

- [ ] **Step 1: Make the app folder the repo root on `main`**

The parent `Portfolio/.git` has no commits and only one child folder. Run these from `muhdimran-portfolio/`:
```bash
mv ../.git ./.git
git symbolic-ref HEAD refs/heads/main
git remote -v   # expect origin https://github.com/Muhdimran3/MuhdImran-Portfolio.git
git status      # expect content/, docs/, public/, CLAUDE.md, README.md, .env.example as untracked, not "muhdimran-portfolio/"
```

- [ ] **Step 2: Scaffold into `tmp-app`**

```bash
npx create-next-app@latest tmp-app --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --skip-install --disable-git --yes
ls -A tmp-app
```

- [ ] **Step 3: Move the scaffold in without overwriting anything protected**

Copy every top-level entry of `tmp-app/` into the repo root except `README.md`, `CLAUDE.md`, `AGENTS.md` and `public/`. The default SVGs are not used. Then run `rm -rf tmp-app`. Afterwards `git status` must show no changes to `content/`, `public/`, `docs/`, `CLAUDE.md` or `README.md`, and `CLAUDE.md` must still begin with `# CLAUDE.md — muhdimran-portfolio`.

- [ ] **Step 4: Configure package, aliases, pinning and ignores**

- `package.json`: set `"name": "muhdimran-portfolio"`, remove every `^` and `~`, and add the script `"typecheck": "next typegen && tsc --noEmit"`. Generating types first keeps a fresh clone passing.
- `.npmrc`: `save-exact=true`.
- `tsconfig.json`: keep `"strict": true` and add `"@content/*": ["./content/*"]` to `paths`.
- `.gitignore`: the env block must be exactly `.env*` followed by `!.env.example`. Also add `/test-results/`, `/playwright-report/`, `/blob-report/` and `/playwright/.cache/`.
- `eslint.config.mjs`: add `test-results/**` and `playwright-report/**` to the existing `globalIgnores`.

- [ ] **Step 5: Install and verify**

```bash
npm install
npm run lint && npm run typecheck && npm run build
rm -rf .next next-env.d.ts && npm run typecheck      # fresh-clone check (Review Focus 5)
git check-ignore -q .env.local && echo "env.local ignored"      # expect: env.local ignored
git check-ignore -q .env.example || echo "env.example tracked"  # expect: env.example tracked
```
Expected: all commands exit 0 and both echo lines print. `typecheck` must also cover `content/*.ts`, because `tsconfig` includes `**/*.ts`.

- [ ] **Step 6: Commit (initial commit, starter package and scaffold)**

Before committing, confirm that `git status --porcelain` lists no `node_modules`, `.next`, `tmp-app` or `.env.local` paths.
```bash
git add -A
git commit -m "Scaffold Next.js app around the starter package"
```

---

### Task 2: Playwright smoke harness and content-driven placeholder page

**Files:**
- Create: `playwright.config.ts`, `tests/smoke.spec.ts`
- Modify: `package.json` (devDependencies `@playwright/test`, `@axe-core/playwright`; script `test:smoke`), `src/app/page.tsx`

**Interfaces:**
- Consumes: `profile` from `content/profile.ts` (`profile.fullName`, `profile.title`).
- Produces: `npm run test:smoke`. Later tasks add `test.describe` blocks to `tests/smoke.spec.ts` and import `profile` from `'../content/profile'`.

- [ ] **Step 1: Install Playwright**

```bash
npm install -D @playwright/test @axe-core/playwright
npx playwright install chromium
```
Add the script `"test:smoke": "playwright test"`.

`playwright.config.ts` values:
- `testDir: './tests'`
- a single `chromium` project using `devices['Desktop Chrome']`
- `use.baseURL: 'http://localhost:3100'`
- `webServer: { command: 'npm run build && npm run start -- --port 3100', url: 'http://localhost:3100', reuseExistingServer: !process.env.CI, timeout: 240_000 }`
- `forbidOnly: !!process.env.CI`
- `retries: process.env.CI ? 1 : 0`

Port 3100 keeps the test from reusing a running `npm run dev`.

- [ ] **Step 2: Write the failing test**

```ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { profile } from '../content/profile';

// Spec widths plus the 320 and 2560 ends of the supported range (Review Focus 2)
const WIDTHS = [320, 360, 390, 768, 1024, 1440, 1920, 2560];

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
```

- [ ] **Step 3: Run it and confirm it fails**

Run: `npm run test:smoke`
Expected: the width tests FAIL. The h1 shows the create-next-app text, not `Muhammad Imran Muhammad Ali`.

- [ ] **Step 4: Replace `src/app/page.tsx`**

Write the default export `Home()`. It renders `<main>` containing an `<h1>{profile.fullName}</h1>` and a `<p>{profile.title}</p>`, with `profile` imported from `@content/profile`. Add no other copy. This is a placeholder until Phase 2 builds the hero.

- [ ] **Step 5: Run and confirm it passes**

Run: `npm run test:smoke`
Expected: all 9 tests PASS.

- [ ] **Step 6: Commit**

```bash
npm run lint && npm run typecheck
git add -A && git commit -m "Add Playwright smoke test and content-driven placeholder page"
```

---

### Task 3: Design tokens, Tailwind theme and Hanken Grotesk

**Files:**
- Modify: `src/app/globals.css` (replace the scaffold's contents entirely), `src/app/layout.tsx` (font and body classes), `src/app/page.tsx` (token classes), `tests/smoke.spec.ts`

**Interfaces:**
- Produces: the CSS variables listed below. These Tailwind utilities are used from Phase 2 on:
  - colours `bg`, `surface`, `surface-2`, `border`, `input-border`, `text`, `text-soft`, `text-muted`, `placeholder`, `accent`, `on-accent`, `accent-tint`, `accent-tint-border` (so `bg-surface`, `text-text-muted`, `border-border`, …)
  - radii `rounded-pill` (999px), `rounded-card` (24px), `rounded-image` (14px), `rounded-plate` (12px)
  - `max-w-content` (1200px)
  - text sizes `text-hero` (clamp(46px, 7.2vw, 96px); line-height 0.98; letter-spacing −0.035em), `text-h2` (clamp(30px, 3.6vw, 46px); 1.1; −0.03em), `text-eyebrow` (15px)
  - `font-sans` = Hanken Grotesk
  - CSS variables `--section-py: clamp(64px, 8cqw, 120px)` and `--section-px: clamp(20px, 6cqw, 112px)`

- [ ] **Step 1: Write the failing tests** (append to `tests/smoke.spec.ts`)

```ts
const TOKENS: Record<string, string> = {
  '--bg': '#0B0F1A', '--surface': '#141A29', '--surface-2': '#1C2438', '--border': '#252E44',
  '--input-border': '#2E3854', '--text': '#ECEEF4', '--text-soft': '#C9CEDB', '--text-muted': '#A0A8BC',
  '--placeholder': '#7D869C', '--accent': '#F2A45C', '--on-accent': '#1A1206',
  '--accent-tint': 'rgba(242,164,92,0.14)', '--accent-tint-border': 'rgba(242,164,92,0.4)',
};
const norm = (s: string) => s.replace(/\s/g, '').toLowerCase();

test.describe('design system', () => {
  test('defines every token from docs/design.md', async ({ page }) => {
    await page.goto('/');
    for (const [name, value] of Object.entries(TOKENS)) {
      const actual = await page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n), name);
      expect(norm(actual), name).toBe(norm(value));
    }
  });

  test('body uses the tokens and Hanken Grotesk', async ({ page }) => {
    await page.goto('/');
    const body = page.locator('body');
    await expect(body).toHaveCSS('background-color', 'rgb(11, 15, 26)');
    await expect(body).toHaveCSS('color', 'rgb(236, 238, 244)');
    expect(await body.evaluate((el) => getComputedStyle(el).fontFamily)).toContain('Hanken Grotesk');
    await expect(page.locator('main p')).toHaveCSS('color', 'rgb(160, 168, 188)'); // Tailwind text-text-muted
  });

  test('stays dark when the OS prefers a light scheme', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 15, 26)');
  });

  test('body text is at least 16px on a 320px phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    const size = await page.locator('main p').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(size).toBeGreaterThanOrEqual(16);
  });

  test('keyboard focus shows an accent outline', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      const a = document.createElement('a'); a.href = '#x'; a.textContent = 'focus probe';
      document.body.prepend(a);
    });
    await page.keyboard.press('Tab');
    const focused = page.locator('a', { hasText: 'focus probe' });
    await expect(focused).toBeFocused();
    await expect(focused).toHaveCSS('outline-style', 'solid');
    await expect(focused).toHaveCSS('outline-color', 'rgb(242, 164, 92)');
  });

  test('unknown routes return a themed 404', async ({ page }) => {
    const res = await page.goto('/does-not-exist');
    expect(res?.status()).toBe(404);
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 15, 26)');
  });
});
```

- [ ] **Step 2: Run them and confirm they fail**

Run: `npx playwright test -g "design system"`
Expected: FAIL on the token values, the body colours and the font.

- [ ] **Step 3: Rewrite `src/app/globals.css`**

Structure:
- `@import "tailwindcss";`
- `:root` holding the 13 colour tokens (exact values from `TOKENS`), `--section-py` and `--section-px`, plus `color-scheme: dark`.
- `@theme inline` mapping `--color-<name>: var(--<name>)` for each colour token, `--font-sans: var(--font-hanken-grotesk)`, the four `--radius-*` values, `--container-content: 1200px`, and the three `--text-*` sizes with their `--line-height` / `--letter-spacing` modifiers.
- A base layer with `body { background: var(--bg); color: var(--text); font-size: 1rem; line-height: 1.6 }`, `:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px }` and `::placeholder { color: var(--placeholder) }`.
- No `prefers-color-scheme` block and no Geist variables.

- [ ] **Step 4: Load the font in `src/app/layout.tsx`**

Replace the Geist fonts with `Hanken_Grotesk` from `next/font/google`, using `{ subsets: ['latin'], weight: ['300', '400', '500', '600', '800'], variable: '--font-hanken-grotesk', display: 'swap' }`. Put `hanken.variable` on `<html>` and `font-sans antialiased` on `<body>`. In `page.tsx`, give the `h1` the classes `font-extrabold tracking-[-0.03em]` and the `p` the class `text-text-muted`.

- [ ] **Step 5: Run the whole smoke suite and confirm it passes**

Run: `npm run test:smoke`
Expected: all tests PASS, including the Task 2 axe check against the new dark palette.

- [ ] **Step 6: Commit**

```bash
npm run lint && npm run typecheck
git add -A && git commit -m "Add design tokens, Tailwind theme and Hanken Grotesk"
```

---

### Task 4: Root metadata from `content/profile.ts`

**Files:**
- Create: `src/lib/site.ts`
- Modify: `src/app/layout.tsx`, `tests/smoke.spec.ts`

**Interfaces:**
- Consumes: `profile.seo.title`, `profile.seo.description` and `profile.fullName`.
- Produces: `export const SITE_URL = 'https://muhdimran.vercel.app'` in `src/lib/site.ts`. Phase 5 uses it for the sitemap, robots and structured data.

- [ ] **Step 1: Write the failing test** (append)

```ts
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
    expect(await meta('meta[property="og:image"]')).toBe('https://muhdimran.vercel.app/about/profile-square.jpg');
    expect(await meta('meta[property="og:image:width"]')).toBe('1080');
    expect(await meta('meta[property="og:image:height"]')).toBe('1080');
    expect(await meta('meta[property="og:image:alt"]')).toBe(profile.fullName);
    expect(await meta('meta[name="twitter:card"]')).toBe('summary');
    const img = await request.get('/about/profile-square.jpg');
    expect(img.status()).toBe(200);
    expect(img.headers()['content-type']).toBe('image/jpeg');
  });
});
```

- [ ] **Step 2: Run it and confirm it fails**

Run: `npx playwright test -g "metadata"`
Expected: FAIL on the title. The scaffold's title is "Create Next App".

- [ ] **Step 3: Export `metadata: Metadata` and `viewport: Viewport` from `src/app/layout.tsx`**

- `metadataBase: new URL(SITE_URL)`
- `title` and `description` from `profile.seo`
- `openGraph`: `type: 'website'`, `url: '/'`, `siteName: profile.fullName`, the same title and description, and `images: [{ url: '/about/profile-square.jpg', width: 1080, height: 1080, alt: profile.fullName }]`
- `twitter: { card: 'summary' }`
- `viewport = { themeColor: '#0B0F1A', colorScheme: 'dark' }`

Keep `<html lang="en">`.

- [ ] **Step 4: Run the whole smoke suite and confirm it passes**

Run: `npm run test:smoke`
Expected: all tests PASS.

- [ ] **Step 5: Commit**

```bash
npm run lint && npm run typecheck
git add -A && git commit -m "Set root metadata and Open Graph from profile content"
```

---

### Task 5: Final gate, push to `main`, Vercel handoff

**Files:** none changed.

- [ ] **Step 1: Run the full gate from a clean state**

```bash
rm -rf .next next-env.d.ts test-results
npm run lint && npm run typecheck && npm run test:smoke
```
Expected: lint and typecheck report zero errors, and every smoke test passes.

- [ ] **Step 2: Audit what is tracked**

```bash
git ls-files | grep -E '(^|/)\.env' # expect exactly: .env.example
git ls-files | grep -E '^(tmp-app|node_modules|\.next)/' # expect no output
git grep -nE '(\+?60|0)1[0-9][- ]?[0-9]{3,4}[- ]?[0-9]{4}' -- src content # expect no output (no phone numbers)
```

- [ ] **Step 3: Push** (outward-facing: confirm with Imran before running)

```bash
git push -u origin main
```

- [ ] **Step 4: Hand off the Vercel import to Imran**

Imran does these steps in Vercel:
1. Import `Muhdimran3/MuhdImran-Portfolio`. Leave the framework as Next.js and the root directory as the repo root.
2. Name the project `muhdimran`.
3. Leave the environment variables empty for now. `RESEND_API_KEY` and `CONTACT_TO_EMAIL` are needed in Phase 5.
4. Confirm that `https://muhdimran.vercel.app` shows the placeholder page and that a link preview pulls the profile photo.

After that, turn on branch protection for `main`. Phases 2–5 go through pull requests.
