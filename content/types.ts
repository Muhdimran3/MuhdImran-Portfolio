// Content model for the portfolio. Pages read ALL text from /content; never hard-code it in components.

export type Link = { label: string; href: string };

export type Profile = {
  name: string;            // first line of the hero name (ExtraBold)
  nameSecondLine: string;  // second line of the hero name (Light 300)
  fullName: string;        // for SEO, footer, structured data
  title: string;
  location: string;
  eyebrow: string;         // small accent line above the name
  headline: string;        // hero pitch, one or two sentences
  aboutHeading: string;
  about: string[];         // About paragraphs
  highlights: { title: string; caption: string; accent?: boolean }[];
  email: string;
  links: { linkedin: string; github: string; cv: string };
  openTo: string;          // Contact section pitch
  seo: { title: string; description: string };
};

export type Experience = {
  company: string;
  role: string;
  unit?: string;
  logo: string;            // path under /public
  start: string;           // "2026-03"
  end: string;             // "2026-09"
  location: string;
  highlights: string[];
  tools: string[];
};

export type Education = {
  school: string;
  award: string;
  logo: string;
  start: string;
  end: string;
  location: string;
  description?: string;
};

export type StackItem = { name: string; logo: string };

export type Project = {
  slug: string;            // URL: /projects/<slug>
  name: string;
  tagline: string;         // one line on cards
  summary: string;         // detail-page intro
  featured: boolean;
  badge?: string;          // e.g. award pill
  date: string;            // display text, e.g. "Dec 2026"
  role: string;            // what Imran built
  team: string;
  stack: string[];
  problem: string[];
  work: { title: string; body: string }[];   // "Frontend work" / "What I built" bullets
  workHeading: string;
  results: { value: string; label: string }[];
  images: { src: string; alt: string; caption?: string; kind: 'screen' | 'phone' }[];
  links: { repo?: string; demo?: string; video?: string };
};

export type Achievement = {
  kind: 'award' | 'certificate';
  title: string;
  event: string;
  issuer: string;
  date: string;            // ISO date
  location?: string;
  description?: string;
  image?: string;          // event photo
  preview: string;         // certificate image preview
  file: string;            // certificate PDF
  projectSlug?: string;
};
