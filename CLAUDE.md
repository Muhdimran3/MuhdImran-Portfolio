# CLAUDE.md — muhdimran-portfolio

Personal portfolio of Muhammad Imran Muhammad Ali (software engineer, Kuala Lumpur). Next.js + TypeScript + Tailwind, hosted free on Vercel at `muhdimran.vercel.app`.

## Read first, every session

1. `docs/architecture.md` — approved architecture: sitemap, stack, content model, security and quality thresholds, build plan. It wins over guesses.
2. `docs/design.md` — approved visual design: tokens, type, every section.
3. `docs/design-reference/` — screenshots and mockup markup of the approved design. Match it.

## Ground rules

- **Content lives only in `content/*.ts`.** Components import it; never hard-code names, dates, numbers or claims.
- **Use only facts already in `content/`.** Do not invent metrics, features, links or testimonials. If something is missing, leave a `TODO` and tell Imran.
- **Never publish:** phone numbers, matric numbers, signatures from the final year report, or any `.env` value. Email only as a `mailto:` link and through the contact form.
- **Images** are already optimised and stripped of metadata in `public/`. Use `next/image` with explicit sizes. New photos must be re-saved without EXIF before committing.
- **Font:** Hanken Grotesk via `next/font/google`. No other font families.
- **Accessibility:** WCAG 2.1 AA — 4.5:1 text contrast, visible focus, alt text, labelled form fields, 44px tap targets, `prefers-reduced-motion` respected.
- **Responsive:** mobile-first, 320 px to 2560 px, no horizontal scroll; check at 360, 390, 768, 1024, 1440, 1920.
- **Secrets:** `RESEND_API_KEY` and `CONTACT_TO_EMAIL` only in Vercel env vars and a local `.env.local` (git-ignored). Never commit them.
- One phase per branch and pull request. Before each commit: `npm run lint`, `npm run typecheck`, `npm run test:smoke`.

## Build phases

### Phase 1 — Foundation
- This folder already holds `content/`, `public/` and `docs/`, so `create-next-app` will refuse to run here. Scaffold in a temporary folder (`npx create-next-app@latest tmp-app --ts --tailwind --eslint --app --src-dir --import-alias "@/*"`), then move its files into this repo without overwriting `content/`, `public/`, `docs/`, `CLAUDE.md` or `README.md`, and delete the temp folder.
- Add design tokens from `docs/design.md` as CSS variables + Tailwind theme; set up Hanken Grotesk.
- Root layout with metadata from `content/profile.ts` (title, description, Open Graph using `/about/profile-square.jpg`).
- Add scripts: `typecheck` (`tsc --noEmit`), `test:smoke` (Playwright).
- Ensure `.gitignore` covers `.env*` except `.env.example`.
- Commit, push to `main`. Imran then imports the repo in Vercel (project name `muhdimran`).

### Phase 2 — Home page sections
Hero (static first), Nav, About (photo swap + stats + stack tiles), Experience and education timeline, Projects, Achievements, Contact form UI (no sending yet), Footer — in the order and style of `docs/design.md`.

### Phase 3 — Project pages
`/projects/[slug]` with `generateStaticParams` from `content/projects.ts`; layout from `docs/design-reference/exposure-radar.mockup.html`. Pocket Doctor uses a phone-screen gallery and no repo link.

### Phase 4 — Motion
Parallax hero (background, haze, portrait at different speeds), fade-up reveals, photo crossfade. Framer Motion. Reduced-motion fallback.

### Phase 5 — Contact and polish
- `src/app/api/contact/route.ts`: zod validation (name 2–80 chars, valid email, message 10–2,000 chars, body < 10 KB), hidden honeypot, rate limit 5 per IP per hour (429 + "try again later"), Resend with fixed recipient from env and visitor as reply-to only, HTML escaped. On send failure show an error with a direct `mailto:` link.
- Security headers in `next.config` (CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors 'none').
- `sitemap.ts`, `robots.ts`, Person structured data, Open Graph image.
- Certificate viewer for the PDFs in `public/achievements/`.
- Lighthouse 90+ (mobile) in all four scores; LCP < 2.5 s, CLS < 0.1, INP < 200 ms; home-page JS < 150 KB.

## Open items (ask Imran, don't guess)
- `public/cv/Muhammad_Imran_Resume.pdf` — final resume PDF not added yet.
- APAC Claims Platform team size (`content/projects.ts` TODO).
- After launch: Pocket Doctor repo link (repo is private), Deloitte AI agents certificate, Food Delivery project.
