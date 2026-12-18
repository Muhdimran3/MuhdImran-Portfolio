# Phase 2 — Home Page Sections Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Phase 1 placeholder with the full static home page: Hero, Nav, About, Experience and education, Projects, Achievements, Contact form UI (no sending) and Footer. It should match `docs/design.md` and the approved mockup, with all text coming from `content/`.

**Architecture:** Each section is a server component under `src/components/sections/` that takes its data as props. `src/app/page.tsx` imports from `content/` and passes the data down. Interactive parts are small client components: the nav's scroll-spy and phone menu sheet, the About photo swap, and the contact form's not-yet-sending notice. UI copy that isn't in `content/` yet, such as section headings, button labels and alt text, moves into a new typed `content/site.ts`, so components never hard-code text.

**Tech Stack:** Next.js 16.5 App Router (Turbopack, `cacheComponents` on), React 19, Tailwind CSS 4 (tokens from Phase 1 in `src/app/globals.css`), `next/image`, Playwright + `@axe-core/playwright`.

**Spec:** `CLAUDE.md` (Phase 2 and Ground rules), `docs/design.md`, `docs/design-reference/home-page.mockup.html`, `docs/design-reference/screenshots/{desktop-home-1,desktop-home-2,phone-1,phone-2,phone-3}.png`, `docs/architecture.md`.

## Global Constraints

- **Content lives only in `content/*.ts`.** "Components import it; never hard-code names, dates, numbers or claims." UI labels and headings live in `content/site.ts`, not in components.
- **Imports inside `content/`:** files there import each other with relative paths (`./profile`), never `@content/*`. Playwright tests import them directly.
- "Use only facts already in `content/`." New copy comes only from the approved mockup (`home-page.mockup.html`). The one exception is the contact form's not-yet-sending notice, written in Task 9.
- Never publish phone numbers, matric numbers, signatures or `.env` values. "Email only as a `mailto:` link and through the contact form."
- Images: `next/image` with explicit `width`/`height`, or with `fill` plus `sizes`. SVG logos (`kafka.svg`) use `unoptimized`.
- Font: Hanken Grotesk only (Phase 1 `font-sans`). Weights 300/400/500/600/800.
- WCAG 2.1 AA: "4.5:1 text contrast, visible focus, alt text, labelled form fields, 44px tap targets, `prefers-reduced-motion` respected."
- Responsive: "320 px to 2560 px, no horizontal scroll; check at 360, 390, 768, 1024, 1440, 1920." The layout switches at the mockup's two container widths, **640 px** (Tailwind `sm`) and **960 px** (new breakpoint `desk`).
- Labels are in sentence case; there are no uppercase eyebrows.
- Motion in Phase 2 is limited to the mockup's hover transitions (tile lift 0.2 s, photo crossfade 0.45 s). Parallax and reveals belong to Phase 4.
- Branch `phase-2-sections`, pull request into `main`. Before each commit run `npm run lint`, `npm run typecheck` and `npm run test:smoke`.
- Hash links are written as `/#<id>` so they also work from `/projects/[slug]` in Phase 3. They use plain `<a>`; route links use `next/link`.

## Review Focus

1. **Broken file paths.** The CV link (`profile.links.cv` points to a file that doesn't exist), image paths and certificate PDFs must all resolve. Tested in Task 2 (on disk) and Task 10 (served).
2. **Submitting the contact form before Phase 5.** The message must not end up in the URL (a plain `<form>` would do GET `?name=…`), and the visitor must get a direct email link. Tested in Task 9.
3. **Phone tap targets under 44 px.** The nav pill links (10 px padding plus 14 px text), the logo and the "View →" links are at risk. Tested in Task 10.
4. **In-page jumps hidden under the fixed nav.** After choosing a section, its heading must sit below the pill or menu button. Tested in Task 4.
5. **Keyboard-only use of the phone menu.** Escape closes the menu, focus returns to the menu button, and the page behind can't be tabbed into while the menu is open. Tested in Task 4.

---

### Task 1: Phase 1 follow-ups

**Files:**
- Modify: `playwright.config.ts`, `package.json`, `README.md`, `src/app/layout.tsx`, `tests/smoke.spec.ts`

**Interfaces:** none produced.

- [ ] **Step 1: Create the branch**

```bash
git switch -c phase-2-sections
```

- [ ] **Step 2: Strengthen the 404 test** (in `tests/smoke.spec.ts`, inside `unknown routes return a themed 404`)

Before `page.goto`, add `await page.emulateMedia({ colorScheme: 'light' });`. After the background assertion, add:
```ts
const { violations } = await new AxeBuilder({ page }).analyze();
expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
```

- [ ] **Step 3: Apply the deferred minors**

- `playwright.config.ts`: `reuseExistingServer: false`.
- `package.json`: `"engines": { "node": ">=22.12" }`.
- `README.md` Local development: after `npm install`, add `npx playwright install chromium   # once, for npm run test:smoke`.
- `src/app/layout.tsx`: put the comment `// keep in sync with --bg in globals.css` beside `themeColor`.

- [ ] **Step 4: Verify and commit**

Run: `npm run lint && npm run typecheck && npm run test:smoke`
Expected: exit 0, and all 16 tests pass.
```bash
git add -A && git commit -m "Apply Phase 1 review follow-ups"
```

---

### Task 2: Content for the home page (site copy, image sizes, date formatting)

**Files:**
- Create: `content/site.ts`, `src/lib/format.ts`, `tests/content.spec.ts`
- Modify: `content/types.ts`, `content/projects.ts`, `content/achievements.ts`, `content/profile.ts`

**Interfaces:**
- Produces, in `content/types.ts`:
  - `type Img = { src: string; alt: string; width: number; height: number }`
  - `Project.images` becomes `(Img & { caption?: string; kind: 'screen' | 'phone' })[]`
  - new optional `Project.cardTeam?: string` and `Project.highlight?: string`
  - `Achievement.image?: Img`
  - `Achievement.preview: Img` (was `string`)
  - new optional `Achievement.certificateTitle?: string`
  - `type NavItem = { id: string; label: string }`
  - `type ContactLink = { label: string; value: string; href: string; download?: boolean }`
  - `type SiteCopy` with exactly the keys used in Step 3
- Produces `export const site: SiteCopy` from `content/site.ts`.
- Produces, in `src/lib/format.ts`:
  - `formatMonth(ym: string): string` (`'2026-03'` → `'Mar 2026'`)
  - `formatRange(start: string, end: string): string` (→ `'Mar 2026 – Sep 2026'`, with an en dash and spaces)
  - `formatDay(iso: string): string` (`'2026-12-15'` → `'15 December 2026'`)
  - Each throws `Error` on malformed input.

- [ ] **Step 1: Write the failing tests** (`tests/content.spec.ts`)

```ts
import { test, expect } from '@playwright/test';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { profile } from '../content/profile';
import { stack } from '../content/stack';
import { experience, education } from '../content/experience';
import { projects } from '../content/projects';
import { achievements } from '../content/achievements';
import { site } from '../content/site';
import { formatMonth, formatRange, formatDay } from '../src/lib/format';

const inPublic = (p: string) => existsSync(path.join(process.cwd(), 'public', p));

test.describe('content', () => {
  test('every file path in content exists in public/', () => {
    const paths = [
      profile.links.cv,
      ...stack.map((s) => s.logo),
      ...experience.map((e) => e.logo),
      ...education.map((e) => e.logo),
      ...projects.flatMap((p) => p.images.map((i) => i.src)),
      ...achievements.flatMap((a) => [a.file, a.preview.src, ...(a.image ? [a.image.src] : [])]),
      site.hero.background.src, site.hero.portrait.src, site.about.photo.src, site.about.swapPhoto.src,
    ];
    for (const p of paths) expect(inPublic(p), p).toBe(true);
  });

  test('every content image has alt text and a size', () => {
    const imgs = [
      site.hero.portrait, site.about.photo, site.about.swapPhoto,
      ...projects.flatMap((p) => p.images),
      ...achievements.flatMap((a) => [a.preview, ...(a.image ? [a.image] : [])]),
    ];
    for (const i of imgs) {
      expect(i.alt.length, i.src).toBeGreaterThan(0);
      expect(i.width * i.height, i.src).toBeGreaterThan(0);
    }
  });

  test('nav lists the six sections in page order', () => {
    expect(site.nav.map((n) => n.id)).toEqual(['home', 'about', 'experience', 'projects', 'achievements', 'contact']);
  });

  test('formats dates without timezone drift', () => {
    expect(formatMonth('2026-03')).toBe('Mar 2026');
    expect(formatMonth('2016-06')).toBe('Jun 2016');
    expect(formatRange('2026-03', '2026-09')).toBe('Mar 2026 – Sep 2026');
    expect(formatDay('2026-12-15')).toBe('15 December 2026');
    expect(formatDay('2026-01-01')).toBe('1 January 2026');
    expect(() => formatMonth('March 2026')).toThrow();
    expect(() => formatMonth('2026-13')).toThrow();
    expect(() => formatDay('2026-12')).toThrow();
  });
});
```

- [ ] **Step 2: Run them and confirm they fail**

Run: `npx playwright test tests/content.spec.ts`
Expected: FAIL, because `content/site.ts` and `src/lib/format.ts` don't exist.

- [ ] **Step 3: Write the content**

`content/site.ts` imports `profile` from `./profile` and fills `SiteCopy` with this mockup copy:

| Key | Value |
| --- | --- |
| `logo` | `{ text: 'MI', homeLabel: 'Back to top' }`. The accent `.` is drawn by the component. The label is not "Home", which would clash with the pill's Home link. |
| `nav` | `home` Home, `about` About, `experience` Experience, `projects` Projects, `achievements` Achievements, `contact` Contact |
| `menu` | `{ open: 'Open menu', close: 'Close menu', title: 'Menu' }` |
| `hero.background` | `{ src: '/hero/mountains-sunset.webp', alt: '', width: 2400, height: 1350 }` (decorative) |
| `hero.portrait` | `/hero/portrait-cutout.webp`, 726×1821, alt `Muhammad Imran in a navy double-breasted suit, holding his graduation robe` |
| `hero.primaryCta` / `secondaryCta` | `View projects` / `Download CV` |
| `about.eyebrow` | `About` |
| `about.photo` | `/about/graduation.webp`, 1000×1500, alt `Muhammad Imran at IIUM holding his degree scroll` |
| `about.swapPhoto` | `/about/deloitte-office.webp`, 1000×1333, alt `Muhammad Imran at the Deloitte office in Kuala Lumpur` |
| `about.swapLabel` | `Show photo at the Deloitte office` |
| `about.stackLabel` | `Tech stack` |
| `timeline` | eyebrow `Experience and education`, heading `From enterprise sprints to the lecture hall.` |
| `projects` | eyebrow `Selected projects`, heading `Insurance, health and enterprise systems.`, `caseStudy: 'Case study'`, `github: 'GitHub'` |
| `achievements` | eyebrow `Achievements`, heading `Recognised by the people who would use it.`, `awardLabel: 'Award'`, `viewCertificate: 'View certificate'`, `seeProject: 'See the project'`, `view: 'View'`, `certificatesLabel: 'Certificates'` |
| `contact` | eyebrow `Contact`, heading `Hiring for a software engineer? Let’s talk.` (curly apostrophe) |
| `contact.form` | `nameLabel: 'Name'`, `namePlaceholder: 'Your name'`, `emailLabel: 'Email'`, `emailPlaceholder: 'you@company.com'`, `messageLabel: 'Message'`, `messagePlaceholder: 'Tell me about the role or project'`, `submit: 'Send message'`, `notReady: 'Sending from this form isn’t switched on yet. Please email me directly:'` |
| `contact.links` | `[{ label: 'Email', value: profile.email, href: 'mailto:' + profile.email }, { label: 'LinkedIn', value: 'in/imran-mdali', href: profile.links.linkedin }, { label: 'GitHub', value: 'Muhdimran3', href: profile.links.github }, { label: 'Resume', value: 'Download CV (PDF)', href: profile.links.cv, download: true }]` |
| `footer.copyright` | `` `© 2026 ${profile.fullName}` `` (static year; `new Date()` breaks prerendering under `cacheComponents`) |

Also change these content files:
- `content/profile.ts`: set `links.cv` to `'/cv/Muhammad_Imran_Resume_Junior_Software_Engineer.pdf'`, the file that exists, and remove the TODO. **Imran must confirm this file before merge**; it's an open item in `CLAUDE.md`.
- `content/projects.ts`:
  - Add `width`/`height` to every image: dashboard 1600×789, report-incident 1600×792, home 432×841, chat 432×841, medicine-timer 440×844, login 434×845, sign-up 430×837.
  - On exposure-radar add `cardTeam: 'team of 4'` and `highlight: '5,000 policies across 18 APAC cities, under 5 ms per scenario'` (mockup's featured meta line).
- `content/achievements.ts`:
  - Award entry: `image: { src: '/achievements/chubb-team.webp', alt: 'Team 5 holding their prizes in front of the Chubb banner', width: 1400, height: 1050 }`, `preview: { src: '/achievements/chubb-1st-runner-up.webp', alt: 'Certificate of Achievement, 1st Runner-Up, Team 5', width: 848, height: 1200 }` and `certificateTitle: 'Certificate of Achievement'`.
  - Participation entry: `preview: { src: '/achievements/chubb-participation.webp', alt: 'Certificate of Participation, Chubb AI-Powered Hackathon 2026', width: 1200, height: 848 }`.

- [ ] **Step 4: Implement `src/lib/format.ts`**

Parse with a regular expression and look up month names in an array (`'Jan'…'Dec'` and `'January'…'December'`). Don't use `Date`, so the server's timezone can't shift a day.

- [ ] **Step 5: Run and verify**

Run: `npx playwright test tests/content.spec.ts && npm run typecheck`
Expected: 4 tests pass and typecheck exits 0.

- [ ] **Step 6: Commit**

```bash
npm run lint && git add -A && git commit -m "Add site copy, image sizes and date formatting to content"
```

---

### Task 3: Page shell, shared UI and the static Hero

**Files:**
- Create: `src/components/ui/ButtonLink.tsx`, `src/components/ui/Section.tsx`, `src/components/ui/SectionHeader.tsx`, `src/components/sections/Hero.tsx`, `tests/home.spec.ts`
- Modify: `src/app/page.tsx`, `src/app/globals.css`, `tests/smoke.spec.ts`

**Interfaces:**
- Consumes: `site`, `profile`, `Img` (Task 2).
- Produces:
  - `ButtonLink(props: { href: string; variant: 'primary' | 'outline'; children: ReactNode; download?: boolean; icon?: 'arrow' })`. It uses `next/link` when `href` starts with `/` and has no `#`, and a plain `<a>` otherwise.
  - `Section(props: { id: string; labelledBy: string; children: ReactNode; className?: string })` renders `<section id aria-labelledby>` with `scroll-mt-24`, horizontal padding `var(--section-px)` and an inner `max-w-content mx-auto` wrapper.
  - `SectionHeader(props: { eyebrow: string; heading: string; headingId: string })` renders an eyebrow `<p>` (`text-eyebrow font-semibold text-accent`) above an `<h2 id={headingId}>` (`text-h2 font-extrabold`).
  - `Hero(props: { profile: Profile; copy: SiteCopy['hero'] })` renders `<section id="home">`.
  - `src/app/page.tsx` renders `<main>` containing the sections in order. Later tasks each add one section.
  - `globals.css` `@theme` gains `--breakpoint-desk: 60rem` (960 px), which provides the `desk:` variant.

- [ ] **Step 1: Write the failing tests** (`tests/home.spec.ts`)

```ts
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
```

Phase 1 tests that targeted the placeholder `main p` must now target the hero pitch. Edit these in `tests/smoke.spec.ts`:
- In `body uses the tokens and Hanken Grotesk`, replace the `main p` line with `await expect(page.getByText(profile.headline)).toHaveCSS('color', 'rgb(201, 206, 219)'); // text-soft`.
- In `body text is at least 16px on a 320px phone`, use the locator `page.getByText(profile.headline)`.

- [ ] **Step 2: Run them and confirm they fail**

Run: `npx playwright test -g "hero|design system"`
Expected: the hero tests FAIL because there is no `#home`.

- [ ] **Step 3: Build the hero to match the mockup**

Mockup lines 4–47 are the source. These values must be exact:
- Section `relative overflow-hidden min-h-svh flex flex-col`.
- Background: `<Image fill sizes="100vw" preload>`, `object-cover`, `object-position: 50% 30%`. Next 16 renamed `priority` to `preload`; check `node_modules/next/dist/docs/` if it isn't accepted.
- Bottom gradient: `linear-gradient(180deg, rgba(11,15,26,0.55) 0%, rgba(11,15,26,0) 20%, rgba(11,15,26,0.1) 45%, rgba(11,15,26,0.88) 80%, #0B0F1A 100%)`.
- Desktop-only left shade: `linear-gradient(90deg, rgba(11,15,26,0.85) 0%, rgba(11,15,26,0.55) 38%, rgba(11,15,26,0) 62%)`.
- Inner layout on phones: a centred column with gap 28px and padding `96px 20px 56px`. On `desk:`, use `flex-row-reverse items-end justify-between`, padding `0 clamp(40px,6vw,112px)` and `min-h-[740px]`.
- Portrait: `h-[400px] desk:h-[720px] w-auto`, mask `linear-gradient(180deg,#000 78%,transparent 100%)`, `sizes="(min-width: 960px) 288px, 160px"`.
- Text block: gap 20px, max-width 640px (`desk:` 760px, left-aligned, `pb-[104px]`).
  - Eyebrow: 15px, weight 600, accent.
  - h1: `text-hero font-extrabold`. Line 1 `profile.name`, then `{' '}`, then line 2 `profile.nameSecondLine` in a `block` span, weight 300, `#B9C0D0`, letter-spacing −0.025em. The space keeps the h1's text equal to `profile.fullName`.
  - Pitch: `clamp(16px,1.6vw,19px)`, text-soft, max-width 540px.
- Buttons: wrap, gap 12px.
  - `ButtonLink` base classes: `min-h-12 px-[22px] rounded-pill text-[15px] font-semibold gap-2`.
  - primary: `bg-accent text-on-accent`, with an aria-hidden arrow SVG using the mockup's path `M5 12h14M13 6l6 6-6 6`.
  - outline: `border-[rgba(236,238,244,0.35)] bg-[rgba(11,15,26,0.4)] text-text`.

`page.tsx` reads `<main><Hero profile={profile} copy={site.hero} /></main>`.

- [ ] **Step 4: Run and verify**

Run: `npm run test:smoke`
Expected: all tests pass. That includes the Phase 1 width, axe, token and metadata tests.

- [ ] **Step 5: Commit**

```bash
npm run lint && npm run typecheck && git add -A && git commit -m "Add page shell, shared UI and static hero"
```

---

### Task 4: Navigation (desktop pill, scroll-spy, phone menu sheet)

**Files:**
- Create: `src/components/nav/Nav.tsx`, `src/components/nav/MobileMenu.tsx` (client), `src/components/nav/useActiveSection.ts` (client)
- Modify: `src/app/layout.tsx` (render `<Nav />` before `{children}`), `tests/home.spec.ts`

**Interfaces:**
- Consumes: `site.nav`, `site.logo`, `site.menu` (Task 2).
- Produces:
  - `Nav(props: { items: NavItem[]; logo: SiteCopy['logo']; menu: SiteCopy['menu'] })`.
  - `useActiveSection(ids: string[]): string`, which returns the id of the section in view and defaults to `ids[0]`.

The layout follows the mockup at the top of the page and stays usable while scrolling. The `MI.` logo is `absolute` at the top left, so it scrolls away with the hero. The pill (`desk:` and up) and the menu button (below `desk`) are `fixed` at the top right with `top: 20px` and `right: clamp(20px,4vw,56px)`. All of it sits inside `<nav aria-label="Main">`.

- [ ] **Step 1: Write the failing tests** (append to `tests/home.spec.ts`)

```ts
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
```

These tests need a `#about` section to exist. Add a temporary `<Section id="about" labelledBy="about-h"><SectionHeader eyebrow={site.about.eyebrow} heading={profile.aboutHeading} headingId="about-h" /></Section>` to `page.tsx`. Task 5 replaces it.

- [ ] **Step 2: Run them and confirm they fail**

Run: `npx playwright test -g "nav"`
Expected: FAIL, because there is no navigation landmark.

- [ ] **Step 3: Implement**

- **Logo:** `<a href="/#home" aria-label={logo.homeLabel}>`, showing `MI` plus `<span class="text-accent">.</span>`. It's 800 weight, 22px, letter-spacing −0.02em, `min-h-11 min-w-11 inline-flex items-center`, positioned `absolute top-5 left-[clamp(20px,4vw,56px)] z-50`.
- **Pill:** a `<ul>` in a client component that uses `useActiveSection`. It is `hidden desk:flex`, gap 4px, padding 6px, `rounded-pill`, `bg-[rgba(11,15,26,0.62)]`, `border-[rgba(236,238,244,0.12)]`, `backdrop-blur-md`, 14px, weight 500. Each link has `min-h-11 px-[18px] rounded-pill inline-flex items-center`. The active link gets `aria-current="true" bg-accent text-on-accent`.
- **`useActiveSection`:** an `IntersectionObserver` on each `document.getElementById(id)` with `rootMargin: '-40% 0px -55% 0px'`. Return the last id that intersected, starting from `ids[0]`.
- **`MobileMenu`** (`desk:hidden`):
  - The button (`aria-label={menu.open}`, `aria-haspopup="dialog"`) is 48×48, `rounded-pill`, with the same translucent background and a `rgba(236,238,244,0.14)` border. It holds the mockup's hamburger SVG (path `M4 7h16M4 12h16M4 17h16`).
  - It opens a native `<dialog aria-label={menu.title}>` with `showModal()`. That gives Escape, a focus trap and an inert page behind it.
  - The dialog is full-screen (`m-0 h-dvh w-screen max-w-none max-h-none bg-bg p-5`). It has a 48px close button (`aria-label={menu.close}`) at the top right and the links as a column: 28px, weight 800, `min-h-14`.
  - Each link's `onClick` calls `dialog.close()` and lets the anchor navigate.
- **Every `Section`:** `scroll-mt-24`, set in Task 3. Raise it if the landing tests fail.

- [ ] **Step 4: Run and verify**

Run: `npm run test:smoke`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
npm run lint && npm run typecheck && git add -A && git commit -m "Add navigation pill, scroll-spy and phone menu sheet"
```

---

### Task 5: About (photo swap, highlights, stack tiles)

**Files:**
- Create: `src/components/sections/About.tsx`, `src/components/sections/PhotoSwap.tsx` (client), `src/components/ui/LogoPlate.tsx`
- Modify: `src/app/page.tsx` (replace the temporary about section), `tests/home.spec.ts`

**Interfaces:**
- Consumes: `profile`, `stack`, `site.about`, `Section`, `SectionHeader`.
- Produces:
  - `About(props: { profile: Profile; stack: StackItem[]; copy: SiteCopy['about'] })`.
  - `LogoPlate(props: { src: string; size: 52; inset?: number })`: a white `rounded-plate` box holding an `alt=""` image. Use `inset` for the image size; leave it out to fill the plate. `.svg` images are `unoptimized`.

- [ ] **Step 1: Write the failing tests** (append)

```ts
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
    await page.getByRole('link', { name: site.hero.secondaryCta }).focus();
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
    const restY = (await tile.boundingBox())!.y;
    await tile.hover();
    await expect(tile).toHaveCSS('border-color', 'rgb(242, 164, 92)');
    await expect.poll(async () => (await tile.boundingBox())!.y).toBeCloseTo(restY - 2, 0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.mouse.move(0, 0);
    await tile.hover();
    await expect.poll(async () => (await tile.boundingBox())!.y).toBeCloseTo(restY, 0);
  });
});
```

- [ ] **Step 2: Run them and confirm they fail**

Run: `npx playwright test -g "about"`
Expected: FAIL, because there are no highlight cards or tiles.

- [ ] **Step 3: Implement to match mockup lines 48–157**

- **Grid:** one column with gap 40px. On `desk:`, `grid-cols-[5fr_7fr] gap-[72px] items-center`. The section's vertical padding is `var(--section-py)`.
- **`PhotoSwap`:** a `<button type="button" aria-pressed aria-label={copy.swapLabel}>` with a 4:5 aspect ratio, `rounded-[20px] overflow-hidden bg-surface border border-border`. It holds two `<Image fill sizes="(min-width: 960px) 460px, 100vw">` with `object-cover`, positioned at `50% 30%` (photo) and `50% 40%` (swap photo).
  - The swap image has `opacity-0 transition-opacity duration-[450ms]`.
  - It shows when the button matches `hover:` (Tailwind 4 applies this only under `(hover:hover)`, so a tap doesn't leave it stuck), when it matches `focus-visible:`, or when `aria-pressed="true"`.
  - A click toggles `aria-pressed`.
- **Text column:** gap 24px. `SectionHeader` (eyebrow and h2), then a text-soft `<p>` for each paragraph in `profile.about`.
- **Highlights:** a `grid gap-6 sm:grid-cols-3` of cards (padding 20px, `rounded-2xl`, `bg-surface border-border`). Each card has a title (22px, 800, −0.02em, accent when `accent`) and a caption (14px, text-muted).
- **Stack:** the label `<p>` (13px, 600, text-muted). Then `<ul aria-label={copy.stackLabel}>` as `grid grid-cols-3 sm:grid-cols-6 desk:grid-cols-7 gap-[10px]`.
  - Each `<li>` is a flex column with gap 10px, padding `16px 6px 12px`, `rounded-2xl bg-surface border border-border`, `transition-[transform,border-color] duration-200`, and `hover:-translate-y-0.5 hover:border-accent motion-reduce:transition-none motion-reduce:hover:translate-y-0`.
  - It holds `LogoPlate size 52 inset 40` and the name (13px, 500, centred, line-height 1.3).

- [ ] **Step 4: Run and verify**

Run: `npm run test:smoke`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
npm run lint && npm run typecheck && git add -A && git commit -m "Add About section with photo swap and stack tiles"
```

---

### Task 6: Experience and education timeline

**Files:**
- Create: `src/components/sections/Timeline.tsx`, `src/components/ui/Chip.tsx`
- Modify: `src/app/page.tsx`, `tests/home.spec.ts`

**Interfaces:**
- Consumes: `experience`, `education`, `formatRange`, `LogoPlate`, `Section`, `SectionHeader`.
- Produces:
  - `Timeline(props: { experience: Experience[]; education: Education[]; copy: SiteCopy['timeline'] })`, rendering `<Section id="experience">`.
  - `Chip(props: { children: ReactNode })`.

- [ ] **Step 1: Write the failing tests** (append)

```ts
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
```

- [ ] **Step 2: Run them and confirm they fail**

Run: `npx playwright test -g "timeline"`
Expected: FAIL.

- [ ] **Step 3: Implement to match mockup lines 158–248**

- The section has bottom padding `clamp(72px,8vw,128px)` and no top padding. `SectionHeader` (gap 12px), then `<ol>` (flex column, gap 20px).
- Each `<li>`: `grid gap-3 desk:grid-cols-[200px_minmax(0,1fr)] desk:gap-10`.
  - Its first child is the date block (`pt-1.5`, gap 4px): `formatRange` (15px, 600, text) and the location (14px, text-muted).
  - Its second child is the `<article>` card: gap 16px, padding `clamp(18px,2.2vw,28px)`, `rounded-[20px] bg-surface border-border`.
- Card header: flex, gap 16px. `LogoPlate size 52` (logo fills the plate, `alt=""` because the name sits next to it), then the `h3` (22px, 800, −0.02em, line-height 1.2).
  - Subtitle (15px, text-soft): for experience, `role · unit` (just `role` when there's no unit); for education, `award`.
- Experience cards add a `<ul>` of highlights (`list-disc pl-5`, gap 8px, text-soft), then the tool `Chip`s.
- `Chip`: `<li>` inside a `<ul class="flex flex-wrap gap-2">`, with `px-3 py-[5px] rounded-pill text-[13px] border border-border text-text-soft`.
- Education cards add `description` as a text-soft `<p>` when it's present.

- [ ] **Step 4: Run and verify**

Run: `npm run test:smoke`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
npm run lint && npm run typecheck && git add -A && git commit -m "Add experience and education timeline"
```

---

### Task 7: Selected projects

**Files:**
- Create: `src/components/sections/Projects.tsx`, `src/components/ui/Pill.tsx`
- Modify: `src/app/page.tsx`, `tests/home.spec.ts`

**Interfaces:**
- Consumes: `projects`, `Chip`, `ButtonLink`, `Section`, `SectionHeader`.
- Produces:
  - `Projects(props: { projects: Project[]; copy: SiteCopy['projects'] })`.
  - `Pill(props: { children: ReactNode })`, the award pill: `px-3 py-1.5 rounded-pill text-xs font-semibold bg-accent-tint text-accent border border-accent-tint-border self-start`.
  - Case-study hrefs `/projects/<slug>`. Phase 3 builds these pages; until then they return 404.

- [ ] **Step 1: Write the failing tests** (append)

```ts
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
```

- [ ] **Step 2: Run them and confirm they fail**

Run: `npx playwright test -g "projects"`
Expected: FAIL.

- [ ] **Step 3: Implement to match mockup lines 249–308**

- **Featured `<article>`:** `grid gap-10 desk:grid-cols-[7fr_5fr] desk:gap-12 desk:items-center`, padding `clamp(16px,2vw,28px)`, `rounded-card bg-surface border-border`.
  - Screenshot: `rounded-image overflow-hidden border-border bg-bg`, `<Image>` with its content `width`/`height`, `w-full h-auto`, `sizes="(min-width: 960px) 680px, 100vw"`.
  - Text column (gap 18px, padding `4px 8px`):
    - `Pill` with the badge.
    - h3 at `clamp(26px,2.6vw,36px)`, 800, −0.025em.
    - Tagline in text-soft.
    - Meta `<p>` (14px, text-muted): `[role, cardTeam, date].filter(Boolean).join(' · ')`, then `<br>` and the highlight.
    - Chips for the full stack.
    - Buttons: primary "Case study" (`next/link`) and outline "GitHub" (only when `links.repo` exists).
- **Other cards:** `grid gap-6 sm:grid-cols-2` of `<article>` (flex column, gap 16px, padding `clamp(16px,2vw,24px)`, `rounded-card`).
  - Media is a 16:9 box with `rounded-image`. It depends on the first image's `kind`:
    - `screen`: `bg-[#E4E6EB] border-border`, with a `fill` image (`object-cover`, position `30% 0%`, `sizes="(min-width: 640px) 50vw, 100vw"`).
    - `phone`: `bg-surface-2 flex justify-center items-center gap-4 pt-4`, with the first two phone images at `h-full w-auto object-contain object-top` and their content sizes.
  - Then the h3 (26px, 800, −0.02em), tagline, meta `role · date` and chips (`stack.slice(0, 4)`).
  - Last comes the "Case study" link: `mt-auto min-h-11 inline-flex items-center gap-2 font-semibold text-accent`, with an aria-hidden `→`.

- [ ] **Step 4: Run and verify**

Run: `npm run test:smoke`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
npm run lint && npm run typecheck && git add -A && git commit -m "Add selected projects section"
```

---

### Task 8: Achievements

**Files:**
- Create: `src/components/sections/Achievements.tsx`
- Modify: `src/app/page.tsx`, `tests/home.spec.ts`

**Interfaces:**
- Consumes: `achievements`, `formatDay`, `Pill`, `ButtonLink`, `Section`, `SectionHeader`.
- Produces: `Achievements(props: { achievements: Achievement[]; copy: SiteCopy['achievements'] })`. Certificate links point straight at the PDF; Phase 5 swaps in the viewer.

- [ ] **Step 1: Write the failing tests** (append)

```ts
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
```

- [ ] **Step 2: Run them and confirm they fail**

Run: `npx playwright test -g "achievements"`
Expected: FAIL.

- [ ] **Step 3: Implement to match mockup lines 309–349**

- **Award `<article>`** (one per `kind === 'award'`): `grid gap-7 desk:grid-cols-[6fr_5fr] desk:gap-10`, padding `clamp(16px,2vw,28px)`, `rounded-[20px] bg-surface border border-[rgba(242,164,92,0.35)]`.
  - Photo: a 4:3 `rounded-image` box with a `fill` image (`object-cover`, `sizes="(min-width: 960px) 640px, 100vw"`).
  - Text (gap 16px, centred vertically):
    - `Pill` with `awardLabel · formatDay(date)` at 13px.
    - h3 at `clamp(30px,3.4vw,44px)`, 800, −0.03em, line-height 1.05.
    - `<p>` (18px, 600, text): `` `${event}, ${location}` ``.
    - Description in text-soft.
    - Buttons: primary "View certificate" linking to `file`, and outline "See the project" linking to `/projects/${projectSlug}` (only when `projectSlug` is set).
- **Certificates:** `<ul aria-label={copy.certificatesLabel} class="grid gap-4 sm:grid-cols-2">`. Each `<li>` holds one `<a href={file}>` card: flex, gap 16px, padding 16px, `rounded-[20px] bg-surface border-border`, items centred.
  - Preview: `<Image>` with its content size, drawn at 84×118 for portrait previews (height > width) and 118×84 for landscape, `object-cover rounded-lg bg-white`.
  - Text column (gap 4px):
    - Title `certificateTitle ?? title` (17px, 800).
    - Subtitle (14px, text-muted): `` `${title} · ${event}` `` for an award, `event` for a certificate.
    - `View →` (14px, 600, accent, arrow aria-hidden).

- [ ] **Step 4: Run and verify**

Run: `npm run test:smoke`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
npm run lint && npm run typecheck && git add -A && git commit -m "Add achievements section"
```

---

### Task 9: Contact form UI and footer

**Files:**
- Create: `src/components/sections/Contact.tsx`, `src/components/sections/ContactForm.tsx` (client), `src/components/Footer.tsx`
- Modify: `src/app/page.tsx`, `src/app/layout.tsx` (render `<Footer />` after `{children}`), `tests/home.spec.ts`

**Interfaces:**
- Consumes: `profile.openTo`, `profile.email`, `profile.location`, `site.contact`, `site.footer`.
- Produces:
  - `Contact(props: { pitch: string; email: string; copy: SiteCopy['contact'] })`.
  - `ContactForm(props: { email: string; copy: SiteCopy['contact']['form'] })`. Phase 5 replaces its submit handler with the API call.
  - `Footer(props: { copyright: string; location: string })`.

- [ ] **Step 1: Write the failing tests** (append)

```ts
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
```

- [ ] **Step 2: Run them and confirm they fail**

Run: `npx playwright test -g "contact"`
Expected: FAIL.

- [ ] **Step 3: Implement to match mockup lines 350–428**

- **Section:** bottom padding `clamp(48px,6vw,80px)`. The header block is capped at 720px, with eyebrow, h2 and a text-soft `<p>` for `pitch`. Below it, a grid with `gap-7 desk:grid-cols-[7fr_5fr] desk:gap-8 desk:items-start`.
- **`ContactForm`:** a `<form noValidate={false}>`, flex column, gap 18px, padding `clamp(20px,2.4vw,32px)`, `rounded-[20px] bg-surface border-border`.
  - Three fields, each a label (14px, 600, text-soft) above a control with `min-h-12 px-4 py-3 rounded-plate bg-bg border border-input-border text-base`. The textarea has `rows={5}` and `resize-y`.
  - Ids: `contact-name`, `contact-email` and `contact-message`, with `name` attributes `name`, `email` and `message`.
  - `onSubmit`: call `preventDefault()`, then set the state `notice` to true.
  - When `notice` is true, render `<p role="status">{copy.notReady} <a href={'mailto:' + email}>{email}</a></p>`, with the link in the accent colour. Keep the `role="status"` element in the DOM at all times (empty until submit) so screen readers announce the change.
  - Submit: a `button`-styled primary button reading `copy.submit`.
- **Link cards:** a flex column with gap 12px. Each `<a>` has `flex justify-between items-center gap-3 min-h-16 px-5 py-3.5 rounded-[20px] bg-surface border-border`.
  - It holds a label (13px, text-muted) above a value (16px, 600), then the accent ↗ SVG on the right (path `M7 17L17 7M9 7h8v8`, aria-hidden).
  - Set `download` when `download` is true.
- **`Footer`:** `<footer>`, padding `28px clamp(20px,6vw,112px)`, `border-t border-surface-2`, `flex flex-wrap justify-between gap-3`, 14px, text-muted.

- [ ] **Step 4: Run and verify**

Run: `npm run test:smoke`
Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
npm run lint && npm run typecheck && git add -A && git commit -m "Add contact form UI and footer"
```

---

### Task 10: Whole-page checks and visual comparison

**Files:**
- Create: `tests/page.spec.ts`
- Modify: whichever components the checks and the visual comparison show to be wrong

**Interfaces:** consumes the finished page.

- [ ] **Step 1: Write the tests** (`tests/page.spec.ts`)

```ts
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
```

- [ ] **Step 2: Run them, then fix until they pass**

Run: `npx playwright test tests/page.spec.ts`
Expected: all 4 pass. Any failure is a bug in the component that owns the element; fix it there. The likely ones are inline "View →" link heights and the logo's hit area.

- [ ] **Step 3: Compare against the approved screenshots**

Save full-page screenshots to the git-ignored `test-results/visual/` folder at 1440×900 and 390×844, using `page.screenshot({ fullPage: true })` in a throwaway script or a `--debug` run. Read them next to `docs/design-reference/screenshots/desktop-home-1.png`, `desktop-home-2.png`, `phone-1.png`, `phone-2.png` and `phone-3.png`. Then:
- List each difference.
- Fix every one that contradicts `docs/design.md` or the mockup's CSS values.
- Record the rest, such as photo crops and sub-pixel spacing, as notes for the PR description.

- [ ] **Step 4: Full gate**

Run: `rm -rf .next test-results && npm run lint && npm run typecheck && npm run test:smoke`
Expected: lint and typecheck report zero errors, and every test passes.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "Add whole-page link, image, tap-target and accessibility checks"
```

- [ ] **Step 6: Open the pull request** (outward-facing: confirm with Imran first)

```bash
git push -u origin phase-2-sections
gh pr create --base main --title "Phase 2: home page sections" --body "<summary, visual-comparison notes, open items>"
```

The PR body lists these open items:
- the CV file choice
- case-study links that return 404 until Phase 3
- the contact form's "not switched on yet" notice, which Phase 5 replaces
