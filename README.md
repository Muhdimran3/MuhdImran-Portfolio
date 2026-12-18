# muhdimran-portfolio

Personal portfolio of **Muhammad Imran Muhammad Ali**, software engineer in Kuala Lumpur.

Built with Next.js, TypeScript and Tailwind CSS. Hosted on Vercel.

## Editing content

All text lives in `content/`. To add a project or certificate, edit the matching file, add its images under `public/`, and push. Vercel redeploys automatically.

## Local development

```bash
npm install
npx playwright install chromium   # once, for npm run test:smoke
cp .env.example .env.local   # fill in your own keys; never commit this file
npm run dev
```

## Docs

- `docs/architecture.md` — architecture and build plan
- `docs/design.md` — design spec
- `CLAUDE.md` — instructions for Claude Code
