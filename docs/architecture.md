# Portfolio website architecture

Approved 18 December 2026 · Muhammad Imran Muhammad Ali

## Overview

A single-page portfolio for Muhammad Imran Muhammad Ali, a Software Engineering graduate (IIUM, 2026), built to get recruiters from first click to “contact” in under a minute. It pairs a cinematic first screen with fast, scannable proof: Deloitte internship, the Chubb AI-Powered Hackathon 2026 1st Runner-Up award, and three projects.

**Audience:** recruiters and hiring managers for software engineer, full-stack and Java developer roles in Kuala Lumpur or remote, especially fintech, insurtech and consulting.

**Success criteria**

- A visitor can name his role, stack and top achievement within 10 seconds of landing.
- Every claim on the site matches the resume, LinkedIn and a certificate or repo.
- Lighthouse scores of 90+ for performance, accessibility and SEO on mobile.
- New projects or certificates are added by editing one data file, with no code changes.

**Decisions made**

| Decision | Choice |
| --- | --- |
| Domain | Free Vercel address, e.g. muhdimran.vercel.app |
| Theme | Deep slate navy with a warm amber accent, taken from the sunset photo; confirmed in mockups |
| Hero scene | Sunset mountain photo supplied by Imran (3000 × 1688 px), with a low haze layer for depth |
| Signature element or mascot | None, clean and professional |
| Public comment wall | Not included; a contact form instead |
| Language | English |

## Sitemap and page sections

The site is one scrolling home page with seven sections, plus one detail page per project at `/projects/[slug]`. A floating navigation bar links to Home, About, Experience, Projects, Achievements and Contact.

| # | Section | Content | Key interaction |
| --- | --- | --- | --- |
| 1 | Hero | Cut-out photo over a night KL skyline, name, title “Software Engineer”, one-line pitch | Parallax layers on scroll; title fades in |
| 2 | About | Short bio, graduation photo, “View CV” and “View projects” buttons, stack chips | Photo swaps to the Deloitte photo on hover |
| 3 | Experience | Deloitte internship card with logo, dates, 3 results | Expand for full bullets |
| 4 | Education | IIUM degree, CFS foundation | Timeline cards |
| 5 | Projects | Exposure Radar (featured), Claims Platform, Pocket Doctor | Card carousel; each opens its detail page |
| 6 | Achievements | Chubb 1st Runner-Up award, participation certificate, Deloitte training, team photo | Tabs: Awards, Certificates; click to view full certificate |
| 7 | Contact | Contact form, email, LinkedIn, GitHub | Form sends an email; success and error states |

**Project detail page** (`/projects/exposure-radar` and the others): problem, his role, stack, key features, results, screenshot gallery, links to repo and demo, then next and previous project.

## System architecture

The site has no database: content is versioned in GitHub, Vercel turns it into static pages on each push, and the only server code is the contact form.

```mermaid
flowchart LR
  dev["Imran (VS Code)<br/>Claude Code edits, pushes"] --> repo["GitHub repo<br/>content + images"]
  repo --> build["Vercel build<br/>Next.js static pages"]
  build --> cdn["Vercel CDN<br/>muhdimran.vercel.app"]
  cdn --> visitor["Recruiter<br/>browses, sends message"]
  visitor --> api["Contact API route<br/>validates, rate-limits"]
  api --> resend["Resend<br/>key in Vercel env"]
  resend --> inbox["Imran's inbox"]
```

The top row runs once per push; the bottom row runs on each visit. Only the contact API touches a secret (the Resend key), and it lives in Vercel’s environment settings.

## Tech stack

Next.js with TypeScript and Tailwind CSS, statically generated and hosted free on Vercel. It is the same React and TypeScript stack used at Deloitte, so the codebase itself is a work sample.

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js (App Router), static export where possible | Fast static pages, per-project routes, built-in image optimisation, first-class on Vercel |
| Language | TypeScript (strict) | Typed content model catches missing fields at build time |
| Styling | Tailwind CSS with design tokens in CSS variables | Consistent spacing and colour, small CSS output |
| Animation | Framer Motion for reveals; GSAP ScrollTrigger only if the parallax needs it | Smooth scroll effects that respect reduced-motion settings |
| Content | Typed data files in `content/` (TypeScript) | No database or CMS to maintain; edit and push to publish |
| Images | `next/image` with WebP/AVIF output | Large photos served small and lazy-loaded |
| Contact form | Next.js route handler + Resend email API + honeypot and rate limit | Messages land in his inbox; no form service branding |
| Analytics | Vercel Web Analytics (free tier) | Page views without cookies or a consent banner |
| Quality | ESLint, Prettier, Playwright smoke test, Lighthouse CI | Mirrors the code-quality practice on his resume |
| Hosting | Vercel Hobby plan, GitHub integration | Free, HTTPS, preview link per pull request |

Versions are pinned when the repo is created; the build uses the current stable release of each package at that time.

## Content model

All text on the site comes from six typed files in `content/`. Pages never hard-code a name, date or claim, so the resume, LinkedIn and site stay in step.

```ts
// content/types.ts
export type Profile = {
  name: string;              // "Muhammad Imran Muhammad Ali"
  title: string;             // "Software Engineer"
  headline: string;          // one-line pitch for the hero
  bio: string[];             // About paragraphs
  location: string;          // "Kuala Lumpur, Malaysia"
  email: string;
  links: { linkedin: string; github: string; cv: string };
  stack: string[];           // chips: Java, Spring Boot, React, Angular...
};

export type Experience = {
  company: string; role: string; logo: string;
  start: string; end: string;   // "2026-03", "2026-09"
  location: string; highlights: string[];
};

export type Education = {
  school: string; award: string; start: string; end: string; logo: string;
};

export type Project = {
  slug: string;              // URL: /projects/exposure-radar
  name: string; tagline: string; featured: boolean;
  date: string;              // "2026-12"
  role: string;              // what HE built, e.g. "Frontend developer"
  team?: string;             // "Team of 4", "FYP with Muhammad Afiq Hamizan"
  problem: string; features: string[]; results: string[];
  stack: string[];
  images: { src: string; alt: string }[];
  links: { repo?: string; demo?: string; video?: string };
};

export type Achievement = {
  kind: "award" | "certificate";
  title: string;             // "1st Runner-Up"
  event: string;             // "Chubb AI-Powered Hackathon 2026"
  issuer: string; date: string;   // "2026-12-15"
  file: string;              // PDF or image of the certificate
  image?: string;            // event photo
};
```

Files: `profile.ts`, `experience.ts`, `education.ts`, `projects.ts`, `achievements.ts`, `gallery.ts`. Adding a project means adding one object to `projects.ts` and its images to `public/projects/<slug>/`.

## Repository and component structure

One Next.js repo, `muhdimran-portfolio`, with content, components and pages kept apart so content edits never touch layout code.

```text
muhdimran-portfolio/
├── CLAUDE.md                  # build instructions for Claude Code
├── docs/
│   └── architecture.md        # this document, exported
├── content/                   # all text and data (see Content model)
├── public/
│   ├── hero/                  # cut-out photo, skyline layers
│   ├── about/                 # graduation + Deloitte photos
│   ├── projects/<slug>/       # screenshots per project
│   ├── achievements/          # certificates (PDF) + event photos
│   ├── logos/                 # IIUM, Deloitte, Chubb
│   └── cv/Muhammad_Imran_Resume.pdf
├── src/
│   ├── app/
│   │   ├── layout.tsx         # fonts, metadata, nav, footer
│   │   ├── page.tsx           # home: all sections in order
│   │   ├── projects/[slug]/page.tsx
│   │   ├── api/contact/route.ts
│   │   ├── sitemap.ts, robots.ts, opengraph-image.tsx
│   ├── components/
│   │   ├── sections/          # Hero, About, Experience, Education,
│   │   │                      # Projects, Achievements, Contact
│   │   ├── ui/                # Button, Card, Chip, Tabs, Modal, Timeline
│   │   └── motion/            # Parallax, Reveal (reduced-motion aware)
│   └── lib/                   # formatDate, validation (zod), email
├── tests/smoke.spec.ts        # Playwright: pages load, form validates
└── .env.example               # RESEND_API_KEY, CONTACT_TO_EMAIL
```

Each section component takes its data as props from `content/`, so sections can be reordered or removed in `page.tsx` alone.

## Design system

Deep slate navy, one warm amber accent drawn from the sunset hero photo, generous spacing and restrained motion: cinematic on the first screen, calm and scannable after it. The palette below is the starting point and is confirmed in the mockups.

| Token | Starting value | Use |
| --- | --- | --- |
| `--bg` | #0B0F1A (deep slate navy) | Page background; the hero photo’s dark base fades into it |
| `--surface` | #141A29 | Cards, nav bar |
| `--border` | #252E44 | Card and input borders |
| `--text` | #ECEEF4 | Body text |
| `--text-muted` | #A0A8BC | Dates, captions |
| `--accent` | #F2A45C (warm amber, from the lit peaks) | Buttons, links, active nav, featured project; dark text on accent buttons |
| `--glow` | #F7C59F at 10–20% opacity | Haze layer, soft highlights behind headings |
| Project accents | Each project’s own colour (Exposure Radar violet, Claims blue) | Only inside that project’s card and detail page |

**Typography:** Hanken Grotesk for everything, a free Google Font close to Aperçu (Aperçu itself is a paid licence; if bought later, it swaps in through next/font/local). Headings ExtraBold 800 with tight tracking (−0.03em); the second line of the hero name Light 300; body Regular 400, 16–18 px, line height 1.6. Labels in sentence case, not uppercase with wide letter-spacing.

**Hero scene:** his sunset mountain photo as the backdrop, darkened toward the bottom so text stays readable and blending into \`--bg\`. A low, slow-drifting haze layer sits in front of the photo and the cut-out portrait above both, so the three move at different speeds on scroll and the scene gains depth. The sky is bright, so the nav bar gets a dark translucent backing and the name sits over the dark mountains, not the sky. No copyrighted characters.

**Motion rules**

- Parallax and reveals only on the hero and first view of each section; nothing animates on every scroll.
- Durations 200–600 ms; no motion over 1 s outside the hero.
- `prefers-reduced-motion` turns parallax off and replaces reveals with a fade.

**Accessibility:** text contrast at least 4.5:1 (WCAG AA), visible keyboard focus, alt text on every image, form labels and error messages read by screen readers.

## Responsive design

The site is built mobile-first and must work from a 320 px phone to a 2560 px monitor, in portrait and landscape, with no horizontal scrolling at any width.

| Breakpoint | Widths | Hero | Navigation | Sections |
| --- | --- | --- | --- | --- |
| Small phone | 320–389 px | Portrait cut-out centred, name below it; parallax off | Logo + menu button opening a full-screen sheet | One column; project cards swipe |
| Phone | 390–639 px | Same, larger type | Same | One column; timelines stack |
| Tablet | 640–1023 px | Portrait right, name and pitch left | Floating pill bar, icons + labels | Two-column grids |
| Laptop | 1024–1439 px | Full parallax: mountains, haze, portrait | Floating pill bar | Two to three columns |
| Desktop and wide | 1440 px and up | Same; content capped at 1200 px, mountains fill the full width | Same | Three columns, centred |

**Rules for every screen**

- Hero height uses `100svh`, so mobile browser bars never cut off the name or buttons.
- The mountain photo uses `object-fit: cover` with a focal point set per breakpoint, so the lit peaks stay visible on tall phones and wide monitors.
- Images are served at the right size for each screen through `next/image` `sizes`; phones never download the desktop file.
- Type scales smoothly with `clamp()`; body text never drops below 16 px.
- Tap targets are at least 44 × 44 px; hover effects (the photo swap) also work on tap and keyboard focus.
- Landscape phones (height under 500 px) get a shorter hero with parallax off.
- Certificate PDFs open in a viewer that fits the screen, with a download link on phones.

**Testing:** Playwright takes screenshots at 360, 390, 768, 1024, 1440 and 1920 px wide on every pull request; a manual check is done on a real Android phone and iPhone before launch.

## Asset inventory

Eleven files are in hand; nine go on the site, one supplies content only, and one cannot be used. Originals go into the repo at full resolution, because chat uploads are downscaled.

| Asset | Repo path | Used in | Notes |
| --- | --- | --- | --- |
| Sunset mountain photo | `public/hero/mountains-sunset.avif` | Hero background | 3000 × 1688 px AVIF, 197 KB: sharp enough for a 2560 px screen. Source and licence still to confirm; credit the photographer in the footer if the licence asks |
| Standing photo, palm trees | `public/hero/portrait-cutout.png` | Hero | Background removed; full-resolution original (1800 × 2700 px) received |
| Graduation photo with scroll | `public/about/graduation.jpg` | About, Education |  |
| Deloitte office photo | `public/about/deloitte.jpg` | About hover swap, Experience card |  |
| Exposure Radar screenshot | `public/projects/exposure-radar/map.png` | Featured project card, detail page | Shows 4.7 ms per query over 5,000 policies |
| APAC Claims Workbench screenshot | `public/projects/apac-claims/report-incident.png` | Project card, detail page |  |
| Pocket Doctor app screens | `public/projects/pocket-doctor/*.png` | Project card, phone-frame gallery | Login, home, chatbot, medicine timer, sign-up, taken from the final report |
| Chubb team photo | `public/achievements/chubb-team.jpg` | Achievements | Needs consent from the three teammates |
| 1st Runner-Up certificate | `public/achievements/chubb-1st-runner-up.pdf` | Achievements | Official name and date source |
| Participation certificate | `public/achievements/chubb-participation.pdf` | Achievements |  |
| Final\_Report.docx | Not published | Pocket Doctor text | Content source only |
| Spider-Man photo | Not used |  | Marvel character; the hover effect uses his own photos instead |

**Still needed:** logos (IIUM, Deloitte, Chubb), resume PDF. The Pocket Doctor repo (github.com/jackyrew/Pocket-Doctor) stays private until after launch, so its project page ships without a repo link.

**Never published:** signatures, matric numbers, the project log book and supervisor approval pages from the report, and phone numbers. Email appears only as a mailto link and in the contact form, not as plain text.

## Contact form flow

The form is checked twice with one shared schema, in the browser for fast feedback and on the server because the browser can be bypassed.

```mermaid
flowchart LR
  submit["Visitor submits<br/>name, email, message"] --> browser["Browser check<br/>zod schema"]
  browser -- invalid --> errors["Field errors under inputs"]
  browser --> api["API route checks<br/>schema, honeypot, rate limit"]
  api -- spam or too many --> blocked["Blocked: try again later"]
  api --> send["Resend sends to inbox"]
  send -- sent --> ok["Thank-you message, form resets"]
  send -- fails --> fallback["Error + direct email link"]
```

If Resend itself fails, the visitor sees an error with a direct email link, so a message is never silently lost.

## Performance, SEO and accessibility

The cinematic hero must not cost speed: the targets below are checked by Lighthouse CI on every pull request, on a mobile profile.

| Area | Target | How |
| --- | --- | --- |
| Largest Contentful Paint | Under 2.5 s | Hero layers as AVIF/WebP, sized per screen, cut-out photo preloaded |
| Layout shift (CLS) | Under 0.1 | Fixed image dimensions; fonts via `next/font` |
| JavaScript | Under 150 KB on the home page | Animation code loaded only where used |
| Lighthouse | 90+ in performance, accessibility, best practices, SEO | Lighthouse CI on pull requests |
| SEO | Name and role searchable | Page title “Muhammad Imran Muhammad Ali — Software Engineer”, meta description, Person structured data, sitemap.xml |
| Sharing | Rich preview on LinkedIn and WhatsApp | Open Graph image with photo, name and title |
| Accessibility | WCAG 2.1 AA | Contrast, keyboard navigation, focus styles, alt text, reduced motion |

## Security and quality thresholds

The site has one entry point that accepts input (the contact form) and one secret (the Resend key), so most risk sits there; the rest is headers, dependencies and keeping personal data out of public files.

**Security controls**

| Area | Control | Threshold or rule |
| --- | --- | --- |
| Secrets | Resend key only in Vercel environment variables; `.env*` in `.gitignore`; GitHub secret scanning on | Zero secrets in the repo or its history |
| Contact form input | Same zod schema in browser and server; HTML in messages escaped before emailing | Name 2–80 chars, valid email, message 10–2,000 chars, request body under 10 KB |
| Spam and abuse | Hidden honeypot field; rate limit per IP address | 5 messages per IP per hour; over the limit returns 429 “try again later” |
| Email safety | Visitor’s address set as reply-to only, never as sender; fixed recipient from env | Nobody can use the form to email anyone else |
| Security headers | Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors ‘none’ | Grade A on securityheaders.com and Mozilla Observatory |
| Transport | HTTPS only (Vercel default), HSTS | No HTTP pages |
| Dependencies | Dependabot weekly; `npm audit` in CI | Zero high or critical vulnerabilities before merge |
| Repo | Branch protection on `main`; changes through pull requests with passing checks | No direct pushes to `main` |
| Personal data | Photos stripped of EXIF metadata (GPS, device); no phone number, matric number or signature on the site | Checked before each image is committed |
| Privacy | Cookie-free analytics; no third-party trackers | No cookie banner needed |

**Quality gates (every pull request must pass)**

| Check | Must pass |
| --- | --- |
| TypeScript | Strict mode, zero errors |
| ESLint | Zero errors |
| Playwright smoke test | All pages load at 6 screen widths; form shows errors and success |
| Accessibility (axe) | Zero critical or serious issues |
| Lighthouse (mobile) | 90+ in all four scores |
| Core Web Vitals | LCP under 2.5 s, CLS under 0.1, INP under 200 ms |
| Weight | Home page JavaScript under 150 KB; hero image under 300 KB on phones |

## Deployment and workflow

Every push to `main` publishes the live site; every pull request gets its own preview link first.

1. Create a public GitHub repo `muhdimran-portfolio` under github.com/Muhdimran3.
2. Sign in to Vercel with GitHub (Hobby plan, free) and import the repo; framework is detected as Next.js.
3. Set the project name so the address is `muhdimran.vercel.app` (or the nearest free name).
4. Add environment variables in Vercel: `RESEND_API_KEY` and `CONTACT_TO_EMAIL`. Keys never go in the repo.
5. Work on a branch, open a pull request, check the preview link and Lighthouse result, then merge to `main`.
6. After launch, put the link on the resume header, LinkedIn Featured and contact info, and the GitHub profile README.

**Updating content later:** edit the matching file in `content/`, add images to `public/`, push. No other step.

## Content corrections and open items

The site uses the verified wording below. The resume and LinkedIn headline currently say “2nd Place, Chubb APAC Engineering Hackathon” and should be updated to match before launch.

| Item | Verified wording | Source |
| --- | --- | --- |
| Hackathon award | 1st Runner-Up, Chubb AI-Powered Hackathon 2026, Team 5, 15 December 2026, Kuala Lumpur | Achievement certificate |
| Exposure Radar role | Frontend developer: Angular dashboard and Leaflet map, in a team of 4 | Stated by Imran; certificate lists the team |
| Exposure Radar speed | Under 5 ms per scenario over 5,000 policies | Screenshot shows 4.7 ms; the resume’s 0.5 ms figure is dropped |
| Pocket Doctor features | AI symptom checker (OpenAI language model), medicine timer with reminders, Firebase Auth and Realtime Database, profile and settings | Final year project report |
| Pocket Doctor scope | Teleconsultation and medicine queuing were not built | Report states teleconsultation was out of scope for the timeline |
| Pocket Doctor team | Lead developer on a final year project with Muhammad Afiq Hamizan, supervised by Assoc. Prof. Ts. Dr. Normi Sham | Report title page |

**Open items**

- [x] Source and licence of the sunset mountain photo
- [x] Teammates’ consent for the Chubb team photo
- [x] Pocket Doctor repo link
- [x] Full-resolution original of the standing photo
- [x] Pocket Doctor role title: Lead Developer

**After launch (deferred)**

- [ ] Make the Pocket Doctor repo public (owner jackyrew, with Afiq’s agreement) and add the link
- [ ] Deloitte AI agents training certificate
- [ ] Food Delivery project, once screenshots exist

## Build plan and Claude Code handoff

Design is approved in Claude first; Claude Code then builds in the repo from `CLAUDE.md`, one phase per pull request.

1. **Approve this architecture** (comments on this document).
2. **Mock up** the hero, About and a project card in Claude; approve the palette and hero scene.
3. **Starter package** from Claude: `CLAUDE.md`, `docs/architecture.md`, filled `content/` files, folder structure, prepared images (zip).
4. **Phase 1 — Foundation:** Next.js, TypeScript, Tailwind, tokens, layout, navigation, deploy an empty site to Vercel.
5. **Phase 2 — Sections:** Hero (static first), About, Experience, Education, Projects, Achievements, Contact.
6. **Phase 3 — Project pages:** `/projects/[slug]` with galleries.
7. **Phase 4 — Motion:** parallax hero, reveals, hover swap, reduced-motion fallback.
8. **Phase 5 — Contact and polish:** route handler, Resend, validation, SEO, Open Graph image, Lighthouse fixes.
9. **Launch:** link from resume, LinkedIn and GitHub.

**What `CLAUDE.md` tells Claude Code**

- Read `docs/architecture.md` before any change; this document wins over guesses.
- Never hard-code content; read it from `content/`.
- Use only the wording in Content corrections for awards, roles and figures.
- Never publish the items listed under Never published.
- Keep Lighthouse 90+ and WCAG AA; respect reduced motion.
- One phase per branch and pull request; run lint, type check and the smoke test before each commit.
