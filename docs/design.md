# Design spec (approved mockup)

Source of truth for the look. Screenshots are in `docs/design-reference/screenshots/`; the mockup markup with exact CSS values is in `docs/design-reference/*.mockup.html`. Match them closely; build real, accessible React components.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#0B0F1A` | Page background |
| `--surface` | `#141A29` | Cards, nav pill, inputs' container |
| `--surface-2` | `#1C2438` | Phone-screenshot backdrop, footer rule |
| `--border` | `#252E44` | Card and chip borders |
| `--input-border` | `#2E3854` | Form fields |
| `--text` | `#ECEEF4` | Headings, body on cards |
| `--text-soft` | `#C9CEDB` | Body paragraphs |
| `--text-muted` | `#A0A8BC` | Dates, captions, meta |
| `--placeholder` | `#7D869C` | Input placeholders |
| `--accent` | `#F2A45C` | Primary buttons, links, active nav, eyebrows, stat highlights |
| `--on-accent` | `#1A1206` | Text on accent buttons |
| `--accent-tint` | `rgba(242,164,92,0.14)` bg + `rgba(242,164,92,0.4)` border | Award pills |

Radii: 999px (buttons, chips, nav), 20–24px (cards), 14px (images in cards), 12px (logo plates, inputs). Card padding 16–28px; section padding `clamp(64px, 8cqw, 120px)` vertical, `clamp(20px, 6cqw, 112px)` horizontal; content max-width 1200px.

## Typography

- One family: **Hanken Grotesk** (Google Fonts via `next/font/google`), weights 300, 400, 500, 600, 800.
- Hero name: line 1 ExtraBold 800, line 2 Light 300 in `#B9C0D0`; `clamp(46px, 7.2vw, 96px)`, line-height 0.98, letter-spacing −0.035em.
- Section headings (h2): 800, `clamp(30px, 3.6vw, 46px)`, line-height 1.1, letter-spacing −0.03em.
- Card titles (h3): 800, 22–36px, letter-spacing −0.02em.
- Eyebrow labels: 15px, 600, accent colour, **sentence case** (never uppercase with wide tracking).
- Body 16–17px, 400, line-height 1.6.

## Sections (home page, in order)

1. **Hero** — full-bleed `/hero/mountains-sunset.webp`, `object-fit: cover`, gradient to `--bg` at the bottom, extra dark gradient on the left (desktop) so text over the bright sky passes contrast. Cut-out portrait `/hero/portrait-cutout.webp` right-aligned on desktop (about 720px tall, bottom fade via mask), centred above the text on phones (about 400px). Eyebrow, two-line name, pitch, buttons "View projects" (accent) and "Download CV" (outline).
2. **Nav** — desktop: floating pill (dark translucent + blur) with Home, About, Experience, Projects, Achievements, Contact; active item has accent background. Phone: logo "MI." + 48px menu button opening a full-screen sheet.
3. **About** — 4:5 photo card that crossfades graduation → Deloitte office on hover and keyboard focus (tap on touch). Heading, paragraph, three highlight cards, "Tech stack" logo tiles (13 tiles; logo on a 52px white plate, name below; 7 columns desktop, 6 tablet, 3 phone; hover lifts 2px with accent border).
4. **Experience and education** — timeline: date + place column (200px) beside cards on desktop, stacked on phones. Each card: 52px white logo plate, title, role; Deloitte card adds bullets and tool chips.
5. **Selected projects** — featured Exposure Radar card (screenshot left, text right on desktop) with award pill, meta line, chips, "Case study" + "GitHub". Then two cards: APAC Claims Platform, Pocket Doctor (two phone screens on a `--surface-2` panel). Pocket Doctor has no GitHub button.
6. **Achievements** — award card with team photo, "1st Runner-Up", event line, description, "View certificate" + "See the project"; then two certificate cards with previews, opening the PDF in a viewer.
7. **Contact** — heading, pitch, form (name, email, message, "Send message") beside link cards (Email, LinkedIn, GitHub, Resume) on desktop; stacked on phones.
8. **Footer** — copyright line and location.

## Project page (`/projects/[slug]`)

Back link "All projects" + logo; award pill; big title; summary; four meta cards (Role, Team, Date, Stack); main screenshot with caption; "The problem" and the work section as two columns (heading left 4fr, text right 8fr) on desktop; Results as 4 stat cards; closing "See the code" panel with GitHub + next project. Use `docs/design-reference/exposure-radar.mockup.html`. Pocket Doctor shows its phone screens as a gallery instead of one screenshot, and has no GitHub panel.

## Motion

- Hero: background, haze layer and portrait move at different speeds on scroll (parallax); name and pitch fade up on load.
- Sections fade/slide up 16px once when they first enter view. 200–600 ms, ease-out.
- `prefers-reduced-motion: reduce` → no parallax, no slides; simple opacity only.
