# Phase 3 — Project Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Static case-study pages at `/projects/[slug]` for exposure-radar, apac-claims and pocket-doctor, matching the approved project-page design, reachable from the home page's "Case study" buttons.

**Architecture:** One App Router route, `src/app/projects/[slug]/page.tsx`, prerendered for every slug from `content/projects.ts` via `generateStaticParams`, with `generateMetadata` per project. Pure helpers (lookup, neighbours, metadata) live in `src/lib/projects.ts`; the page is composed from small section components in `src/components/project/`. The page reuses the root layout's nav and footer, the design tokens, and the live topographic background through a shared `TopoArea` wrapper extracted from the home page.

**Tech Stack:** Next.js 16.5.3 (App Router, `cacheComponents: true`), React 19.3.1, Tailwind 4.3.3, TypeScript 5.9.3, Playwright 1.66.1 + @axe-core/playwright 4.14.1.

**Spec:**
- The request (verbatim, binding): "Phase 3 from CLAUDE.md: project pages at /projects/[slug] for exposure-radar, apac-claims and pocket-doctor, built with generateStaticParams from content/projects.ts. Layout follows docs/design-reference/exposure-radar.mockup.html: hero with title, role, dates and stack; overview; my contribution; key features; screenshots gallery; tech stack; links. Pocket Doctor uses a phone-screen gallery and no repo link. Reuse the home page's nav, footer, tokens and TopoBackground (with the same top fade), and keep "Case study" links on the home page cards working. Add per-page metadata (title, description, Open Graph image from the project's first screenshot), a "Back to projects" link, and next/previous project links. Static pages only, no new dependencies. Update the Playwright smoke tests to cover all three pages at the 6 widths and run axe on them. Branch: phase-3-project-pages. Open a PR into main when done; don't merge."
- `docs/design.md` § "Project page (`/projects/[slug]`)" — the approved layout.
- `docs/design-reference/exposure-radar.mockup.html` — exact values (spacing, sizes, colours).
- `CLAUDE.md` (ground rules, Phase 3) and `docs/architecture.md` (breakpoints 640 / 1024, "then next and previous project").

## Global Constraints

- Branch `phase-3-project-pages` from `main` (00e46f1 or later). Open a PR into `main`; do not merge.
- "Static pages only, no new dependencies."
- "Content lives only in `content/*.ts`. Components import it; never hard-code names, dates, numbers or claims." UI labels go in `content/site.ts`.
- "Use only facts already in `content/`. Do not invent metrics, features, links or testimonials."
- "Pocket Doctor uses a phone-screen gallery and no repo link."
- "Images … Use `next/image` with explicit sizes."
- "Font: Hanken Grotesk via `next/font/google`. No other font families."
- "Accessibility: WCAG 2.1 AA — 4.5:1 text contrast, visible focus, alt text, labelled form fields, 44px tap targets, `prefers-reduced-motion` respected."
- "Responsive: mobile-first, 320 px to 2560 px, no horizontal scroll; check at 360, 390, 768, 1024, 1440, 1920." (the "6 widths")
- Breakpoints are Tailwind `sm` (640px) and `lg` (1024px), per docs/architecture.md (Phase 2 ruling; the mockup's 960px container query maps to `lg`).
- Before each commit: `npm run lint`, `npm run typecheck`, `npm run test:smoke`.
- With `cacheComponents: true`, `dynamicParams` is not available (node_modules/next/dist/docs/app/api-reference/functions/generate-static-params.md): unknown slugs render on request, so the page must call `notFound()` for them.

## Decisions (where the request, design.md and content differ)

| Request says | Page does | Why |
|---|---|---|
| "overview" | Summary under the title, then "The problem" section (`project.problem`) | design.md layout; content has `summary` + `problem` |
| "my contribution", "key features" | One section headed `project.workHeading` ("Frontend work" / "What was built") listing `project.work` | content has one list; inventing a second would break "use only facts in content" |
| "tech stack" | The "Stack" meta card in the hero (design.md's four meta cards) | avoids repeating the stack twice; design.md is the approved design |
| "screenshots gallery" | Exposure Radar and APAC: main screenshot with caption under the hero (design.md); Pocket Doctor: all 5 phone screens as a grid in the same place | design.md |
| "Back to projects" (mockup: "All projects") | "Back to projects", links to `/#projects` | the request is newer |
| next/previous (mockup: one "Next: …" button in the code panel) | A "More projects" nav after the panel with Previous / Next cards; no wrap-around (first has no Previous, last has no Next) | covers all three pages, including Pocket Doctor, which has no code panel |
| — | Results section (`project.results`) kept | design.md |
| Mockup's case-study bar (back link + logo) | The site's global nav (logo + pill) from the root layout; back link at the top of the hero | "Reuse the home page's nav" |
| Mockup "See the code" body text | `project.repoNote` (optional); only Exposure Radar has one: "Team repository on GitHub, with setup steps in the README." (copied from the approved mockup) | no invented copy for APAC |

## Review Focus

1. Unknown slug (`/projects/does-not-exist`): a 404 status and the site's dark "Page not found" page, not a 500 or a blank page. Test: Task 2.
2. Optional fields missing: APAC has no badge and no caption, Pocket Doctor has no repo. The page must show no empty pill, no empty `<figcaption>`, no code panel and no github.com link. Tests: Tasks 2, 3, 5.
3. First and last project: Exposure Radar has no "Previous", Pocket Doctor has no "Next"; no link may point to the current page. Test: Task 5.
4. Landing directly on a project page: the nav pill marks "Projects" (not "Home"), and its links still reach home sections (`/#about`). Test: Task 6.
5. Shared link previews: `og:image` must be an absolute `https://muhdimran.vercel.app/...` URL with width and height, and `og:url` must be the project's own address. Test: Task 2.

---

## File Structure

- Create `src/lib/projects.ts` — `getProject`, `projectNeighbours`, `projectMetadata` (pure; imports content by relative path so Playwright can import it).
- Create `src/components/TopoArea.tsx` — `[data-topo]` wrapper + `TopoLayer`, extracted from `src/app/page.tsx`.
- Create `src/app/projects/[slug]/page.tsx` — route: `generateStaticParams`, `generateMetadata`, page composition.
- Create `src/components/project/ProjectHero.tsx`, `ProjectMedia.tsx`, `ProjectSections.tsx`, `ProjectFooter.tsx`.
- Modify `content/types.ts`, `content/site.ts`, `content/projects.ts`, `src/app/page.tsx`, `src/components/ui/ButtonLink.tsx`, `src/components/nav/NavPill.tsx`.
- Tests: create `tests/projects.spec.ts`; modify `tests/content.spec.ts`, `tests/page.spec.ts`, `tests/smoke.spec.ts`.

---

### Task 1: Content, copy and helpers

**Files:**
- Modify: `content/types.ts`, `content/site.ts`, `content/projects.ts`
- Create: `src/lib/projects.ts`
- Test: `tests/content.spec.ts`

**Interfaces:**
- Produces:
  - `Project.repoNote?: string` (types.ts).
  - `SiteCopy.projectPage: { back: string; meta: { role: string; team: string; date: string; stack: string }; screenshots: string; problem: string; results: string; code: { heading: string; button: string }; more: string; previous: string; next: string }`.
  - `site.projectPage` values: `back: 'Back to projects'`, meta `'Role' | 'Team' | 'Date' | 'Stack'`, `screenshots: 'Screenshots'`, `problem: 'The problem'`, `results: 'Results'`, `code: { heading: 'See the code', button: 'View on GitHub' }`, `more: 'More projects'`, `previous: 'Previous project'`, `next: 'Next project'`.
  - `getProject(slug: string): Project | undefined`
  - `projectNeighbours(slug: string): { previous?: Project; next?: Project }`, in `projects` array order, no wrap-around.
  - `projectMetadata(project: Project): Metadata` (type from `next`): `title: \`${project.name} — ${profile.fullName}\``, `description: project.summary`, `openGraph: { type: 'article', url: \`/projects/${slug}\`, siteName: profile.fullName, title, description, images: [{ url: images[0].src, width, height, alt }] }`, `twitter: { card: 'summary_large_image' }`. `openGraph` replaces the layout's, so it must repeat `siteName`.

- [ ] **Step 1: Write the failing tests** in `tests/content.spec.ts`:

```ts
import { getProject, projectNeighbours, projectMetadata } from '../src/lib/projects';

test('project helpers: lookup, neighbours in order without wrap-around, metadata from the first screenshot', () => {
  expect(getProject('apac-claims')?.name).toBe('APAC Claims Platform');
  expect(getProject('nope')).toBeUndefined();
  expect(projectNeighbours('exposure-radar')).toEqual({ previous: undefined, next: projects[1] });
  expect(projectNeighbours('apac-claims')).toEqual({ previous: projects[0], next: projects[2] });
  expect(projectNeighbours('pocket-doctor')).toEqual({ previous: projects[1], next: undefined });
  for (const p of projects) {
    const m = projectMetadata(p);
    expect(m.title).toBe(`${p.name} — ${profile.fullName}`);
    expect(m.description).toBe(p.summary);
    expect(m.openGraph).toMatchObject({ type: 'article', url: `/projects/${p.slug}`, siteName: profile.fullName,
      images: [{ url: p.images[0].src, width: p.images[0].width, height: p.images[0].height, alt: p.images[0].alt }] });
  }
});

test('project page copy and repo notes', () => {
  expect(site.projectPage.back).toBe('Back to projects');
  expect(projects.map((p) => p.repoNote)).toEqual(['Team repository on GitHub, with setup steps in the README.', undefined, undefined]);
  expect(projects.find((p) => p.slug === 'pocket-doctor')!.links.repo).toBeUndefined();
});
```

- [ ] **Step 2: Run to verify it fails**
Run: `npx playwright test tests/content.spec.ts -g "project"`
Expected: FAIL (cannot resolve `../src/lib/projects`; `site.projectPage` undefined).

- [ ] **Step 3: Implement** the type and copy changes above, `repoNote` on exposure-radar only, and `src/lib/projects.ts`. Import content with relative paths (`../../content/projects`, `../../content/profile`) and `Metadata` as a type-only import from `next`.

- [ ] **Step 4: Run to verify it passes**
Run: `npx playwright test tests/content.spec.ts`
Expected: PASS (all content tests).

- [ ] **Step 5: Commit**
```bash
git add content/ src/lib/projects.ts tests/content.spec.ts
git commit -m "Add project page copy, repo note and project helpers"
```

### Task 2: Route, metadata, 404 and hero (with the topo background)

**Files:**
- Create: `src/app/projects/[slug]/page.tsx`, `src/components/project/ProjectHero.tsx`, `src/components/TopoArea.tsx`
- Modify: `src/app/page.tsx` (use `TopoArea`)
- Test: `tests/projects.spec.ts` (new)

**Interfaces:**
- Consumes: Task 1 helpers and `site.projectPage`.
- Produces:
  - `TopoArea({ children }: { children: ReactNode })`: `<div data-topo className="relative [--x:-999px] [--y:-999px] [&>section]:relative [&>section]:z-[1]"><TopoLayer />{children}</div>`, the exact markup `src/app/page.tsx` has now. Children must be `<section>` elements.
  - `ProjectHero({ project, copy }: { project: Project; copy: SiteCopy['projectPage'] })`.
  - Page: `generateStaticParams()` returns `projects.map(({ slug }) => ({ slug }))`. `generateMetadata({ params }: PageProps<'/projects/[slug]'>)` returns `projectMetadata` (or `{}` when the slug is unknown). The default export awaits `params`, calls `notFound()` for unknown slugs, and renders `<main><TopoArea>…sections…</TopoArea></main>`.
- Hero markup and values (mockup): `<section aria-labelledby="project-title">` with top padding that clears the fixed nav (`pt-[clamp(112px,12vw,160px)]`), then:
  - the back link (`/#projects`, left-arrow icon `M19 12H5M11 6l-6 6 6 6`, text-soft, min-h-11, 600);
  - `Pill` with the badge (only if present);
  - `<h1 id="project-title">` at `clamp(44px,7vw,88px)`, 800, line-height 1, tracking -0.035em;
  - summary at `clamp(18px,2vw,22px)`, text-soft, max-w-[760px];
  - a `<dl>` of four meta cards (2 columns, 4 at `lg`; padding 16px 18px, radius 16px, surface, border): label `<dt>` 13px text-muted, value `<dd>` 600. Values: role, team, date, and stack joined with `' · '`.

- [ ] **Step 1: Write the failing tests** (`tests/projects.spec.ts`). The file starts with `import fs from 'node:fs'`, `import { test, expect } from '@playwright/test'`, `import { projects } from '../content/projects'` and `import { profile } from '../content/profile'`. Later tasks append to it.

```ts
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
```

- [ ] **Step 2: Run to verify it fails**
Run: `npx playwright test tests/projects.spec.ts`
Expected: FAIL (404 on the project routes; no title or meta tags).

- [ ] **Step 3: Implement** `TopoArea` (and switch `src/app/page.tsx` to it), `ProjectHero` and the route. If the prerender path in the "prerendered" test differs in this Next version, find the generated file under `.next/server/app/projects/` and update the path; ledger the change as a Ruling.

- [ ] **Step 4: Run to verify it passes**
Run: `npx playwright test tests/projects.spec.ts tests/design.spec.ts`
Expected: PASS. The home topo tests in design.spec.ts stay green after the `TopoArea` extraction.

- [ ] **Step 5: Commit**
```bash
git add src/app/projects src/components/project/ProjectHero.tsx src/components/TopoArea.tsx src/app/page.tsx tests/projects.spec.ts
git commit -m "Add static project pages with metadata, hero and topo background"
```

### Task 3: Screenshot and phone gallery

**Files:**
- Create: `src/components/project/ProjectMedia.tsx`
- Modify: `src/app/projects/[slug]/page.tsx`
- Test: `tests/projects.spec.ts`

**Interfaces:**
- Produces: `ProjectMedia({ project, label }: { project: Project; label: string })`, rendered as the second section: `<section aria-label={copy.screenshots}>`.
  - **`screen` projects** (first image `kind: 'screen'`): one `<figure>` with a rounded 20px border frame and `next/image` (`preload`, `sizes="(min-width: 1312px) 1200px, 92vw"`, full width, auto height). A `<figcaption>` (14px, text-muted) only when `caption` is set.
  - **`phone` projects:** `<ul>` of every phone image on a `bg-surface-2` panel, radius 20px; 2 columns, 3 at `sm`, 5 at `lg`. Each `<li>` holds a `next/image` at its intrinsic ratio (`sizes="(min-width: 1024px) 220px, (min-width: 640px) 30vw, 45vw"`); only the first gets `preload`.

- [ ] **Step 1: Write the failing tests:**

```ts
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

test('Pocket Doctor: every phone screen in a gallery, loaded at phone proportions', async ({ page }) => {
  const p = projects.find((x) => x.slug === 'pocket-doctor')!;
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/projects/pocket-doctor');
  const items = page.getByRole('region', { name: 'Screenshots' }).getByRole('listitem');
  await expect(items).toHaveCount(p.images.length);
  for (const [i, img] of p.images.entries()) {
    const el = items.nth(i).getByRole('img', { name: img.alt });
    await el.scrollIntoViewIfNeeded();
    await expect.poll(() => el.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0)).toBe(true);
    const b = (await el.boundingBox())!;
    expect(b.height / b.width).toBeCloseTo(img.height / img.width, 1);
  }
  const first = (await items.nth(0).boundingBox())!, last = (await items.nth(4).boundingBox())!;
  expect(Math.abs(first.y - last.y)).toBeLessThan(2); // one row of 5 on desktop
});
```

- [ ] **Step 2: Run to verify it fails**
Run: `npx playwright test tests/projects.spec.ts -g "screen|Pocket Doctor"`
Expected: FAIL (no Screenshots region).

- [ ] **Step 3: Implement** `ProjectMedia` and render it after the hero.

- [ ] **Step 4: Run to verify it passes** (same command). Expected: PASS.

- [ ] **Step 5: Commit**
```bash
git add src/components/project/ProjectMedia.tsx src/app/projects tests/projects.spec.ts
git commit -m "Add project screenshot and phone-screen gallery"
```

### Task 4: The problem, work and results sections

**Files:**
- Create: `src/components/project/ProjectSections.tsx`
- Modify: `src/app/projects/[slug]/page.tsx`
- Test: `tests/projects.spec.ts`

**Interfaces:**
- Produces: `ProjectSections({ project, copy }: { project: Project; copy: SiteCopy['projectPage'] })`, rendering three `<section>`s. Each is `aria-labelledby` its `<h2>` (ids `problem-heading`, `work-heading`, `results-heading`).
  - The h2s use the mockup's style: `clamp(28px,3vw,38px)`, 800, tracking -0.03em, line-height 1.1.
  - **The problem:** a two-column grid at `lg` (`grid-cols-[4fr_8fr] gap-16`) holding the h2 and the `problem` paragraphs (text-soft, gap 16px).
  - **Work** (heading `project.workHeading`): the same two columns. A `<ul>` with disc bullets, pl-[22px], gap 12px; each item is `<strong className="text-text">{title}:</strong> {body}`.
  - **Results:** the h2, then stat cards in 1 column, 2 at `sm`, 4 at `lg` (padding 22px, radius 18px). Value 34px, 800, accent; label 15px, text-muted.
  - Section padding follows the mockup: `pt-[clamp(56px,6vw,88px)]` (problem: `clamp(64px,8vw,112px)`) and side padding `var(--section-px)`; content `max-w-content mx-auto`.

- [ ] **Step 1: Write the failing tests:**

```ts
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
  const h = (await region.locator('h2').boundingBox())!, t = (await region.locator('p').first().boundingBox())!;
  expect(t.x).toBeGreaterThan(h.x + h.width);
  await page.setViewportSize({ width: 390, height: 844 });
  const h2 = (await region.locator('h2').boundingBox())!;
  expect((await region.locator('p').first().boundingBox())!.y).toBeGreaterThan(h2.y + h2.height - 1);
});
```

- [ ] **Step 2: Run to verify it fails**
Run: `npx playwright test tests/projects.spec.ts -g "design order|beside their headings"`
Expected: FAIL (no h2s).

- [ ] **Step 3: Implement** `ProjectSections` and render it after the media section.

- [ ] **Step 4: Run to verify it passes** (same command). Expected: PASS.

- [ ] **Step 5: Commit**
```bash
git add src/components/project/ProjectSections.tsx src/app/projects tests/projects.spec.ts
git commit -m "Add problem, work and results sections to project pages"
```

### Task 5: Code panel and previous/next projects

**Files:**
- Create: `src/components/project/ProjectFooter.tsx`
- Modify: `src/components/ui/ButtonLink.tsx`, `src/app/projects/[slug]/page.tsx`
- Test: `tests/projects.spec.ts`

**Interfaces:**
- Consumes: `projectNeighbours` (Task 1).
- Produces:
  - `ButtonLink` gains `external?: boolean`, which renders a plain `<a target="_blank" rel="noopener noreferrer">`. Existing callers are unchanged.
  - `ProjectFooter({ project, previous, next, copy })`:
    - **Code panel** (only when `project.links.repo` is set): `<section aria-labelledby="code-heading">` holding a panel (radius 24px, surface, border, padding `clamp(20px,3vw,36px)`, flex-wrap space-between). It contains an `<h2 id="code-heading">` "See the code" (22px, 800), `project.repoNote` (text-muted, if set), and a primary `ButtonLink external` "View on GitHub".
    - **More projects:** `<section aria-label="More projects">` containing `<nav aria-label="More projects">` and a `<ul>` of up to two link cards to `/projects/<slug>`. Each card shows a small 13px text-muted label ("Previous project" / "Next project") above the project name (600). Cards are min-h-11 with border, surface and radius 16px; the Next card is right-aligned on `sm`+. The bottom padding of this last section is `clamp(64px,8vw,112px)`.

- [ ] **Step 1: Write the failing tests:**

```ts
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
    'exposure-radar': [null, 'apac-claims'], 'apac-claims': ['exposure-radar', 'pocket-doctor'], 'pocket-doctor': ['apac-claims', null],
  };
  for (const [slug, [prev, next]] of Object.entries(expected)) {
    await page.goto(`/projects/${slug}`);
    const nav = page.getByRole('navigation', { name: 'More projects' });
    const name = (s: string) => projects.find((p) => p.slug === s)!.name;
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
```

- [ ] **Step 2: Run to verify it fails**
Run: `npx playwright test tests/projects.spec.ts -g "code panel|previous and next"`
Expected: FAIL (no panel, no nav).

- [ ] **Step 3: Implement** `ButtonLink.external`, `ProjectFooter`, and render it last inside `TopoArea`.

- [ ] **Step 4: Run to verify it passes** (same command). Expected: PASS.

- [ ] **Step 5: Commit**
```bash
git add src/components/project/ProjectFooter.tsx src/components/ui/ButtonLink.tsx src/app/projects tests/projects.spec.ts
git commit -m "Add code panel and previous/next project links"
```

### Task 6: Nav on project pages and the home "Case study" links

**Files:**
- Modify: `src/components/nav/NavPill.tsx`, `tests/page.spec.ts`
- Test: `tests/projects.spec.ts`

**Interfaces:**
- Produces: `NavPill` marks `projects` active whenever `usePathname()` starts with `/projects/`, and otherwise uses the scroll-spy result. `useActiveSection` stays an unconditional call.

- [ ] **Step 1: Write the failing tests**
  - `tests/projects.spec.ts`:

```ts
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

test('every home "Case study" button opens its project page', async ({ page }) => {
  for (const p of projects) {
    await page.goto('/');
    await page.locator('#projects').getByRole('link', { name: 'Case study' }).and(page.locator(`[href="/projects/${p.slug}"]`)).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(p.name);
  }
});

test('"Back to projects" returns to the home projects section', async ({ page }) => {
  await page.goto('/projects/pocket-doctor');
  await page.getByRole('link', { name: 'Back to projects' }).click();
  await expect(page).toHaveURL(/\/#projects$/);
  await expect(page.locator('#projects')).toBeInViewport();
});
```

  - `tests/page.spec.ts`: rename the link test to "every same-site link resolves" and delete the `!path.startsWith('/projects/')` exception.

- [ ] **Step 2: Run to verify it fails**
Run: `npx playwright test tests/projects.spec.ts tests/page.spec.ts -g "nav on a project|same-site link"`
Expected: FAIL. The nav test fails because "Home" is marked current. The link test passes already, since Task 2 added the routes: record that in the ledger as expected, not as RED.

- [ ] **Step 3: Implement** the `usePathname` override in `NavPill`.

- [ ] **Step 4: Run to verify it passes**
Run: `npx playwright test tests/projects.spec.ts tests/page.spec.ts`
Expected: PASS.

- [ ] **Step 5: Commit**
```bash
git add src/components/nav/NavPill.tsx tests/projects.spec.ts tests/page.spec.ts
git commit -m "Mark Projects in the nav on project pages; check case-study links"
```

### Task 7: Smoke tests at the 6 widths, axe, and the 320/2560 ends

**Files:**
- Modify: `tests/smoke.spec.ts`

**Interfaces:**
- Consumes: all pages from Tasks 2–5.

- [ ] **Step 1: Write the tests** in `tests/smoke.spec.ts` (add `import { projects } from '../content/projects'`):

```ts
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
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      });
    }
    for (const width of [390, 768, 1440]) {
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
```

- [ ] **Step 2: Run them**
Run: `npx playwright test tests/smoke.spec.ts -g "project pages"`
Expected: PASS. These tests cover work that Tasks 2–5 already built, so any failure is a real layout or accessibility bug. Fix it in the owning component, then rerun.

- [ ] **Step 3: Commit**
```bash
git add tests/smoke.spec.ts
git commit -m "Smoke-test project pages at all widths with axe and tap-target checks"
```

## Final checks (after Task 7)

- Run `npm run lint`, `npm run typecheck` and `npm run test:smoke`. Expected: exit 0 with all tests passing.
- Run `npx next build`. The route list should show `● /projects/[slug]` with exposure-radar, apac-claims and pocket-doctor prerendered.
- Visual check against `docs/design-reference/screenshots/desktop-exposure-radar.png`: screenshot `/projects/exposure-radar` at 1440×900 (full page), and Pocket Doctor at 390 and 1440. Compare spacing, sizes and colours; fix any difference over ~4px or in colour.
- Push `phase-3-project-pages` and open a PR into `main`. Its description lists the Decisions table, the checks, and any deferred minors. Do not merge.
