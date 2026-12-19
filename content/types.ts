// Content model for the portfolio. Pages read ALL text from /content; never hard-code it in components.

export type Link = { label: string; href: string };

export type Img = { src: string; alt: string; width: number; height: number };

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
  contactLinks: ContactLink[]; // rows of the Contact "Find me" card, in order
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
  images: (Img & { caption?: string; kind: 'screen' | 'phone' })[];
  cardTeam?: string;       // short team note on the featured card, e.g. "team of 4"
  highlight?: string;      // second meta line on the featured card
  links: { repo?: string; demo?: string; video?: string };
  repoNote?: string;       // line under "See the code" on the project page
};

export type Achievement = {
  kind: 'award' | 'certificate';
  title: string;
  event: string;
  issuer: string;
  date: string;            // ISO date
  location?: string;
  description?: string;
  image?: Img;             // event photo
  preview: Img;            // certificate image preview
  certificateTitle?: string; // certificate card title when it differs from `title`
  file: string;            // certificate PDF
  projectSlug?: string;
};

export type NavItem = { id: string; label: string };

export type ContactLink = {
  title: string;             // 16px 600, e.g. "Let’s connect"
  subtitle: string;          // 14px muted, e.g. "on LinkedIn · in/imran-mdali"
  href: string;
  icon: 'email' | 'linkedin' | 'github' | 'resume';
  /** Logo image from public/logos/contact/; rows without one use a built-in icon. */
  logo?: string;
  external?: boolean;        // opens in a new tab (target="_blank" rel="noopener noreferrer")
  download?: boolean;
};

// UI copy from the approved mockup: section headings, labels, alt text.
export type SiteCopy = {
  logo: { text: string; homeLabel: string };
  nav: NavItem[];
  menu: { open: string; close: string; title: string };
  hero: { background: Img; portrait: Img; primaryCta: string; secondaryCta: string };
  about: { eyebrow: string; photo: Img; swapPhoto: Img; swapLabel: string; stackLabel: string };
  timeline: { eyebrow: string; heading: string };
  projects: { eyebrow: string; heading: string; caseStudy: string; github: string };
  achievements: {
    eyebrow: string;
    heading: string;
    awardLabel: string;
    viewCertificate: string;
    seeProject: string;
    view: string;
    certificatesLabel: string;
  };
  contact: {
    eyebrow: string;
    heading: string;
    form: {
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      messageLabel: string;
      messagePlaceholder: string;
      submit: string;
      notReady: string;
    };
    findMe: { heading: string; photo: Img };
  };
  projectPage: {
    back: string;
    meta: { role: string; team: string; date: string; stack: string };
    screenshots: string;
    problem: string;
    results: string;
    code: { heading: string; button: string };
    more: string;
    previous: string;
    next: string;
  };
  footer: { copyright: string };
};
