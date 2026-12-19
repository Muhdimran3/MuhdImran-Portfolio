# Phase 4 — Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a subtle hero parallax, fade-up reveals for headings, cards and timeline entries, a CSS fade-up for the hero name and pitch, and a reduced-motion-safe About photo crossfade, without slowing the first load.

**Architecture:**
- Server components only mark what moves: `data-reveal` on headings, cards and timeline entries, and `data-parallax="<px>"` on the three hero layers.
- A tiny client `MotionLoader` on the home page imports `src/components/motion/motion.ts` on the first scroll, or at once if the page opened already scrolled. It never imports under reduced motion.
- That module uses Framer Motion's DOM functions:
  - `animate` from `framer-motion/dom/mini` (WAAPI-only)
  - `inView` and `scroll` from `framer-motion/dom`
- The module hides only elements still below the screen, reveals them once, then removes its inline styles. It drives the parallax from a scroll timeline.
- Nothing is hidden in the server HTML, so no-JS and reduced-motion visitors always see everything.

**Tech Stack:** Next 16.5.3 (App Router, Turbopack), React 19.3.1, Tailwind 4.3.3, TypeScript 5.9.3, Playwright 1.66.1 + @axe-core/playwright, **framer-motion 15.0.3** (new, pinned exactly).

**Spec:**
- `CLAUDE.md` (Phase 4 and Ground rules)
- `docs/design.md` § Motion
- `docs/architecture.md` § Motion rules, the responsive table and the performance budget
- the user's Phase 4 request: parallax max ~40px; reveals once, small offset, 0.4–0.6 s; everything off under reduced motion; CLS < 0.1; JS < 150 KB with Framer Motion lazy-loaded; INP < 200 ms; existing background, cursor peak, ripple and timeline hover unchanged

## Global Constraints

- Branch `phase-4-motion`, cut from `origin/main` (6251019, after the Phase 3 merge). Open a PR into `main`; do not merge.
- Before each commit: `npm run lint`, `npm run typecheck`, `npm run test:smoke`.
- The only new dependency is `framer-motion` at exactly `15.0.3`.
- Do not change these files: `TopoBackground.tsx`, `TopoLayer.tsx`, `TopoArea.tsx`, `topo/*`, the `.tl-*` rules in `globals.css`. Their existing tests must pass unchanged.
- `prefers-reduced-motion: reduce` turns off **everything**: no motion module, no reveals, no parallax, no hero text animation, and an instant photo swap. This follows the user's instruction, which overrides `design.md`'s "simple opacity only".
- Animate only `opacity` and `transform`. CLS must stay < 0.1, and the target is 0.
- **First-load JS** (the existing test in `tests/design.spec.ts`) stays < 150 KB compressed. Today it is 149.7 KB, so the loader stub must add almost nothing.
- **JS after scrolling** through the whole page (background and motion code loaded on demand) stays < 170 KB. Today it is 156.5 KB.
- INP < 200 ms with the CPU slowed 4×.
- Copy and facts stay in `content/`. This phase adds none.
- Responsive range is 320–2560 px, with no horizontal scroll. The check widths are 360, 390, 768, 1024, 1440 and 1920.

## Decisions

| Question | Decision | Why | Cost if wrong |
|---|---|---|---|
| How to use Framer Motion within the budget | Framer Motion's DOM functions (`animate` mini, `inView`, `scroll`), loaded on the first scroll. Not `motion` or `m` components | First load is 149.7/150 KB. `m` alone is 5.7 KB, `m` + `domAnimation` is 33.7 KB, but the DOM functions add about 8 KB, after first load | Later React-driven motion would need budget work |
| Budget measure | First load < 150 KB, as tested today, plus a new cap: < 170 KB after scrolling the whole page | The background already makes the scrolled total 156.5 KB. Phase 5 will need the budget looked at again anyway | The cap may need raising in Phase 5 |
| Reduced motion | Everything off, including the crossfade, which swaps instantly | The user's request overrides `design.md` § Motion and `architecture.md` "replace reveals with a fade" | None. Easy to soften later |
| What gets hidden before a reveal | Only elements entirely below the screen when motion starts. Nothing is hidden in server HTML | Landing on `/#projects`, no JS, and reduced motion all show content immediately | Content you scroll past before motion loads doesn't animate |
| Reveal values | 16 px up (`design.md`), 0.5 s ease-out, once. 60 ms stagger between siblings, capped at 240 ms. Starts when 15% of the element is visible | Fits the user's "small offset, 0.4–0.6 s" | Taste |
| Parallax layers and speeds | Mountains move down 40 px, the haze (the existing bottom gradient) 20 px, and the portrait up 20 px, across the hero's scroll | "Max ~40 px". No haze art exists, so the hero's own gradient is the haze | Taste. The numbers are attributes |
| Where parallax runs | Only at ≥ 390 px wide **and** ≥ 500 px tall, rechecked when the window changes | `architecture.md`: off on small phones (320–389 px) and landscape phones (height < 500 px) | None |
| Hero name and pitch | CSS-only fade-up on load: 0.5 s, pitch 80 ms after the name. No JS, so it never waits for hydration | `design.md` § Motion lists it. It isn't in the user's list, so it's flagged in the PR | Remove one class if unwanted |
| Scope | Home page only. Project pages are unchanged | The user's list names home sections. Project pages are mostly above-the-fold content | Small follow-up |
| About crossfade | Keep the CSS crossfade: 450 ms, now `ease-out`, instant under reduced motion | It is already smooth. Moving it into Framer Motion would add JS for nothing | None |
| Timeline entries | Reveal an inner wrapper inside each `li.tl-item`, not the `li` | Hover dimming sets `opacity` on `.tl-item`. A reveal there would fight it during the animation | None |

## Review Focus

1. **Arriving at a section link** (`/#projects`, or "Back to projects" from a project page): the cards on screen are visible straight away, never stuck invisible. Test: Task 2.
2. **Rotating a phone to landscape, or resizing below 390 px**, after the parallax has started: the hero layers return to no transform. Test: Task 3.
3. **Reveals and the timeline hover:** after the entries are revealed, hovering one still dims the others to 0.42, and no inline `opacity` or `transform` is left behind. Test: Task 2.
4. **Clicking during an animation**, with the CPU slowed 4×: buttons, links, the ripple and form fields respond in under 200 ms. Test: Task 5.
5. **Turning JavaScript off:** every heading and card is visible, with nothing stuck at opacity 0. Test: Task 2.

---

### Task 1: Framer Motion, the motion loader and the budget gate

**Files:**
- Modify: `package.json`, `package-lock.json` (add `framer-motion` `15.0.3`, exact)
- Create: `src/components/motion/MotionLoader.tsx`, `src/components/motion/motion.ts` (stub `startMotion` for now)
- Modify: `src/app/page.tsx` (render `<MotionLoader />` once, after `</TopoArea>` inside `<main>`)
- Test: `tests/motion.spec.ts` (new), `tests/helpers.ts` (new)

**Interfaces:**
- Produces:
  - `startMotion(): () => void` in `src/components/motion/motion.ts`. It starts every effect and returns a stop function that cancels them.
  - `MotionLoader` sets `document.documentElement.dataset.motion = 'on'` once `startMotion` has run.
  - The `settle(page)` and `motionOn(page)` test helpers in `tests/helpers.ts`. Tasks 2–5 use them. They live in a helpers file, not a spec: importing one spec file into another makes Playwright register its tests twice.

- [ ] **Step 1: Write the failing tests.** `tests/helpers.ts`:

```ts
import { expect, type Page } from '@playwright/test';

export const motionOn = (page: Page) => expect(page.locator('html')).toHaveAttribute('data-motion', 'on');
// Scrolls the whole page in 500px steps, then waits until no reveal is pending or running.
export const settle = async (page: Page) => {
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
  });
  await expect.poll(() => page.locator('[data-reveal][style*="opacity"], [data-reveal][style*="transform"]').count()).toBe(0);
};
```

`tests/motion.spec.ts`:

```ts
import { test, expect, type Page } from '@playwright/test';
import { profile } from '../content/profile';
import { motionOn, settle } from './helpers';

// Phase 4: motion loads on first scroll; everything off under reduced motion.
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
```

- [ ] **Step 2: Run to verify they fail**
Run: `npx playwright test tests/motion.spec.ts`
Expected: FAIL. `data-motion` is never set. The reduced-motion and 170 KB tests may already pass; ledger that as expected.

- [ ] **Step 3: Implement**
  - Run `npm install --save-exact framer-motion@15.0.3`.
  - **`MotionLoader`** (`'use client'`, renders `null`):
    - Inside `useEffect`, return early if `matchMedia('(prefers-reduced-motion: reduce)')` matches.
    - Otherwise define `go()`, which runs only once: it does `import('./motion')`, calls `startMotion()`, keeps the stop function, and sets `data-motion="on"`.
    - Call `go()` at once if `scrollY > 0`. Otherwise add it as a once/passive listener for `scroll`, `wheel`, `touchmove` and `keydown`.
    - The cleanup removes the listeners and calls stop.
  - **`motion.ts`:** for now `export function startMotion() { return () => {}; }`.

- [ ] **Step 4: Run to verify they pass, and check the first-load budget**
Run: `npx playwright test tests/motion.spec.ts tests/design.spec.ts -g "motion loading|150 KB"`
Expected: PASS, with the existing "under 150 KB" test still green.
- **If the 150 KB test fails:** move the loader's effect into `TopoLayer.tsx` instead. Guard it with `document.querySelector('[data-reveal],[data-parallax]')` so project pages never import the motion code. Delete `MotionLoader.tsx`, and ledger the ruling. This is the one permitted change to `TopoLayer.tsx`.

- [ ] **Step 5: Commit**
```bash
git add package.json package-lock.json src/components/motion src/app/page.tsx tests/motion.spec.ts tests/helpers.ts
git commit -m "Add Framer Motion, loaded on first scroll and never under reduced motion"
```

---

### Task 2: Fade-up reveals

**Files:**
- Modify:
  - `src/components/motion/motion.ts`
  - `src/components/ui/SectionHeader.tsx`
  - `src/components/sections/PhotoSwap.tsx` (root div)
  - `About.tsx` (each highlight card and the stack `ul`)
  - `Timeline.tsx` (inner wrapper)
  - `Projects.tsx` (featured `article` and each card `article`)
  - `Achievements.tsx` (feature `article` and each certificate `li`)
  - `ContactForm.tsx` (`form`)
  - `Contact.tsx` (the "Find me" card `div`)
- Test: `tests/motion.spec.ts`

**Interfaces:**
- Consumes: `startMotion` and `settle` from Task 1.
- Produces: `data-reveal` (an empty attribute) on every element above. `revealAll(): () => void`, called from `startMotion`.

- [ ] **Step 1: Write the failing tests** (a `'reveals'` describe in `tests/motion.spec.ts`, 1440×900):

```ts
test('every heading, card and timeline entry is marked for reveal', async ({ page }) => {
  await page.goto('/');
  // 5 headers, photo, 3 highlights, stack, 4 timeline entries, featured + 2 cards, award + certificates, form, Find me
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
  const timing = await header.evaluate((e) => {
    const a = e.getAnimations()[0];
    return a && { d: a.effect!.getTiming().duration, k: (a.effect as KeyframeEffect).getKeyframes().map((f) => f.transform) };
  });
  expect(timing?.d).toBe(500);
  expect(timing?.k).toEqual(['translateY(16px)', 'none']);
  await expect.poll(() => header.evaluate((e) => e.getAttribute('style') ?? '')).not.toMatch(/opacity|transform/);
  await expect(header).toHaveCSS('opacity', '1');
  // Once: leaving and coming back starts nothing.
  await page.evaluate(() => window.scrollTo(0, 0));
  await header.scrollIntoViewIfNeeded();
  expect(await header.evaluate((e) => e.getAnimations().length)).toBe(0);
});

test('siblings are staggered 60ms apart', async ({ page }) => {
  await page.goto('/');
  await page.mouse.wheel(0, 200);
  await motionOn(page);
  // The three highlight cards are siblings; find them through the first one's parent.
  const first = page.locator('#about [data-reveal]', { hasText: profile.highlights[0].title }).last();
  await first.scrollIntoViewIfNeeded();
  await expect.poll(() => first.evaluate((e) => e.getAnimations().length)).toBe(1);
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
```

If a highlight card is already on screen when motion starts at 1440×900, so it has no animation, run the stagger test at 1440×700 instead and ledger it.

- [ ] **Step 2: Run to verify they fail**
Run: `npx playwright test tests/motion.spec.ts -g "marked for reveal|below the screen|staggered|timeline hover"`
Expected: FAIL (no `data-reveal` yet). The no-JS, reduced-motion and `/#projects` tests can't fail yet: ledger that.

- [ ] **Step 3: Implement**
  - **Mark the elements:** add `data-reveal` to each element in the Files list.
  - **Timeline:** move the `li.tl-item` grid classes (`grid gap-3 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10`) onto a new `<div data-reveal>` that wraps the li's two children. The `li` keeps only `tl-item`.
  - **`revealAll()` in `motion.ts`:**
    - Take every `[data-reveal]` whose `getBoundingClientRect().top >= innerHeight`. Set its inline `opacity: 0` and `transform: translateY(16px)`. Elements already on or above the screen are left alone.
    - For each hidden element, call `inView(el, …, { amount: 0.15 })`. The callback stops its own observer, so it runs once, and calls `animate(el, { opacity: [0, 1], transform: ['translateY(16px)', 'none'] }, { duration: 0.5, ease: 'easeOut', delay })`.
    - `delay` = 0.06 × (index among `[data-reveal]` siblings in the same parent), capped at 0.24.
    - On `finished`, remove the inline `opacity` and `transform`.
    - The stop function cancels the observers and running animations, and clears the inline styles.
  - Call `revealAll` from `startMotion`.

- [ ] **Step 4: Run to verify they pass**
Run: `npx playwright test tests/motion.spec.ts tests/design.spec.ts tests/home.spec.ts`
Expected: PASS, including the existing timeline-node, date-column and hover tests unchanged. Run it 3 times. Any flaky existing test that measures after scrolling gets `await settle(page)` after its `goto`: ledger each one.

- [ ] **Step 5: Commit**
```bash
git add src tests/motion.spec.ts tests/design.spec.ts tests/home.spec.ts
git commit -m "Fade up headings, cards and timeline entries once as they enter view"
```

---

### Task 3: Hero parallax

**Files:**
- Modify: `src/components/sections/Hero.tsx`, `src/components/motion/motion.ts`
- Test: `tests/motion.spec.ts`

**Interfaces:**
- Produces:
  - `data-parallax="40"` on a new `absolute inset-0` wrapper around the mountain `Image`. The `Image` keeps `fill` and the wrapper is its positioned parent.
  - `data-parallax="20"` on the bottom-gradient (`shadeBottom`) div.
  - `data-parallax="-20"` on the portrait `Image`.
  - `parallax(): () => void`, called from `startMotion`.

- [ ] **Step 1: Write the failing tests** (a `'hero parallax'` describe):

```ts
const ty = (page: Page, v: string) =>
  page.locator(`#home [data-parallax="${v}"]`).evaluate((e) => new DOMMatrixReadOnly(getComputedStyle(e).transform).m42);

test('mountains 40px down, haze 20px down, portrait 20px up across the hero; nothing at the top', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.locator('#home [data-parallax]')).toHaveCount(3);
  await page.mouse.wheel(0, 10);
  await motionOn(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => ty(page, '40')).toBeCloseTo(0, 0);
  const h = await page.locator('#home').evaluate((e) => e.offsetHeight);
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
  await page.evaluate(() => window.scrollTo(0, 500));
  for (const v of ['40', '20', '-20']) expect(await ty(page, v)).toBe(0);
});
```

- [ ] **Step 2: Run to verify they fail**
Run: `npx playwright test tests/motion.spec.ts -g "parallax|hero layers"`
Expected: FAIL (no `data-parallax`). The "off" and reduced-motion tests fail at the `toHaveCount(3)` locator or pass vacuously: ledger which.

- [ ] **Step 3: Implement `parallax()`**
  - Under `matchMedia('(min-width: 390px) and (min-height: 500px)')`, for each `[data-parallax]`:
    - `scroll(animate(el, { transform: ['none', \`translateY(${v}px)\`] }, { ease: 'linear' }), { target: document.getElementById('home')!, offset: ['start start', 'end start'] })`
  - Listen for `change` on that media query: when it stops matching, cancel the animations so the transforms return to none. When it matches again, restart them.
  - The returned stop function removes everything.
  - The hero keeps `overflow-hidden`. The layers' edge gaps stay above the screen, because each shift is smaller than the scroll distance.

- [ ] **Step 4: Run to verify they pass**
Run: `npx playwright test tests/motion.spec.ts tests/home.spec.ts -g "parallax|hero|portrait"`
Expected: PASS, including the existing hero portrait and layout tests.

- [ ] **Step 5: Commit**
```bash
git add src/components/sections/Hero.tsx src/components/motion/motion.ts tests/motion.spec.ts
git commit -m "Add subtle hero parallax: mountains, haze and portrait at different speeds"
```

---

### Task 4: Hero text fade-up and the About crossfade

**Files:**
- Modify: `src/app/globals.css`, `src/components/sections/Hero.tsx`, `src/components/sections/PhotoSwap.tsx`
- Test: `tests/motion.spec.ts`

**Interfaces:**
- Produces: the `.hero-rise` class and the `hero-rise` keyframes in `globals.css`.

- [ ] **Step 1: Write the failing tests** (a `'hero text and photo swap'` describe):

```ts
test('name and pitch fade up on load in CSS: 0.5s, pitch 80ms later', async ({ page }) => {
  await page.goto('/');
  const name = page.locator('#hero-name');
  const pitch = page.locator('#home p').filter({ hasText: /./ }).nth(1); // eyebrow is nth(0)
  await expect(name).toHaveCSS('animation-name', 'hero-rise');
  await expect(name).toHaveCSS('animation-duration', '0.5s');
  await expect(pitch).toHaveCSS('animation-delay', '0.08s');
  await expect(name).toHaveCSS('opacity', '1'); // ends visible
});

test('reduced motion: no hero text animation and an instant photo swap', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#hero-name')).toHaveCSS('animation-name', 'none');
  const second = page.locator('#about img').nth(1);
  await expect(second).toHaveCSS('transition-duration', '0s');
});

test('photo crossfade: 450ms ease-out', async ({ page }) => {
  await page.goto('/');
  const second = page.locator('#about img').nth(1);
  await expect(second).toHaveCSS('transition-duration', '0.45s');
  await expect(second).toHaveCSS('transition-timing-function', 'ease-out');
});
```

- [ ] **Step 2: Run to verify they fail**
Run: `npx playwright test tests/motion.spec.ts -g "fade up on load|instant photo swap|crossfade"`
Expected: FAIL (no `hero-rise`; `transition-duration` is still 0.45s under reduced motion; the timing function is `ease`).

- [ ] **Step 3: Implement**
  - **`globals.css`:**
    - `@keyframes hero-rise { from { opacity: 0; transform: translateY(16px) } }`
    - Inside `@media (prefers-reduced-motion: no-preference)`: `.hero-rise { animation: hero-rise 0.5s ease-out both }`
  - **`Hero.tsx`:** add `hero-rise` to the `h1`, and add `hero-rise [animation-delay:80ms]` to the pitch `p`.
  - **`PhotoSwap.tsx`:** the swap image gets `ease-out motion-reduce:transition-none`.

- [ ] **Step 4: Run to verify they pass**
Run: `npx playwright test tests/motion.spec.ts tests/home.spec.ts`
Expected: PASS, including the existing "photo swaps on hover, keyboard focus and tap" test.

- [ ] **Step 5: Commit**
```bash
git add src/app/globals.css src/components/sections/Hero.tsx src/components/sections/PhotoSwap.tsx tests/motion.spec.ts
git commit -m "Fade up the hero name and pitch on load; ease the About crossfade, instant under reduced motion"
```

---

### Task 5: Layout shift, responsiveness and smoke tests with motion on

**Files:**
- Modify: `tests/motion.spec.ts`, `tests/smoke.spec.ts`

**Interfaces:**
- Consumes: `settle` and `motionOn` from `tests/helpers.ts` (Task 1).

- [ ] **Step 1: Write the tests**
  - **In `motion.spec.ts`:**
    - `'layout shift stays under 0.1 while scrolling through with motion'`:
      - `addInitScript` collects `layout-shift` entries (`buffered`, skipping `hadRecentInput`) into `window.__cls`
      - `goto('/')`, then `settle`
      - expect the sum `< 0.1`
    - `'clicks respond under 200ms during reveals with the CPU slowed 4×'`:
      - `cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })`
      - `addInitScript` observes `event` entries with an `interactionId` (`durationThreshold: 16`, `buffered`)
      - scroll to `#about` and, while its reveals are running, click the photo-swap button, a stack tile, the left margin (a ripple) and the contact name field
      - expect the longest duration `< 200`
  - **In `smoke.spec.ts`,** a `'home page with motion'` describe:
    - for each width in `[360, 390, 768, 1024, 1440, 1920]`: `goto('/')`, then `settle`, then expect no horizontal scroll and every `[data-reveal]` at opacity `1`
    - for widths 390 and 1440: after `settle`, axe finds zero serious or critical violations

- [ ] **Step 2: Run them**
Run: `npx playwright test tests/motion.spec.ts tests/smoke.spec.ts -g "layout shift|200ms|with motion"`
Expected: PASS. They cover what Tasks 1–4 built, so a failure is a real bug: fix it in its owning task's file.

- [ ] **Step 3: Commit**
```bash
git add tests
git commit -m "Smoke-test the home page with motion at 6 widths: no shift, quick clicks, axe clean"
```

---

## Final checks (after Task 5)

- Run `npm run lint`, `npm run typecheck` and `npm run test:smoke` 3 times. Expected: exit 0 each time.
- Run Lighthouse mobile on `/` (`next start`, as in Phase 3). Expected:
  - performance ≥ 90; accessibility, best practices and SEO 100
  - CLS < 0.1
  - record LCP against the 3.3 s from before
- Watch it by eye at 1440 and 390: scroll slowly through the page, then repeat with reduced motion emulated. Motion should be subtle, with nothing flashing or jumping.
- Push `phase-4-motion` and open a PR into `main`. The description lists:
  - the Decisions table
  - the first-load and after-scroll JS numbers
  - Lighthouse
  - the hero text fade, which wasn't in the request
  - deferred minors

  Do not merge.
