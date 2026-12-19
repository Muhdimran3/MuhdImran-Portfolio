import type { SiteCopy } from './types';
import { profile } from './profile';

// UI copy for the home page, taken from the approved mockup
// (docs/design-reference/home-page.mockup.html). Components never hard-code text.
export const site: SiteCopy = {
  logo: { text: 'MI', homeLabel: 'Back to top' },
  nav: [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'achievements', label: 'Achievements' },
    { id: 'contact', label: 'Contact' },
  ],
  menu: { open: 'Open menu', close: 'Close menu', title: 'Menu' },
  hero: {
    background: { src: '/hero/mountains-sunset.webp', alt: '', width: 2400, height: 1350 },
    portrait: {
      src: '/hero/portrait-cutout.webp',
      alt: 'Muhammad Imran smiling in a navy double-breasted suit, holding his graduation robe',
      width: 813,
      height: 1400,
    },
    primaryCta: 'View projects',
    secondaryCta: 'Download CV',
  },
  about: {
    eyebrow: 'About',
    photo: {
      src: '/about/graduation.webp',
      alt: 'Muhammad Imran at IIUM holding his degree scroll',
      width: 1000,
      height: 1500,
    },
    swapPhoto: {
      src: '/about/deloitte-office.webp',
      alt: 'Muhammad Imran at the Deloitte office in Kuala Lumpur',
      width: 1000,
      height: 1333,
    },
    swapLabel: 'Show photo at the Deloitte office',
    stackLabel: 'Tech stack',
  },
  timeline: {
    eyebrow: 'Experience and education',
    heading: 'From enterprise sprints to the lecture hall.',
  },
  projects: {
    eyebrow: 'Selected projects',
    heading: 'Insurance, health and enterprise systems.',
    caseStudy: 'Case study',
    github: 'GitHub',
  },
  achievements: {
    eyebrow: 'Achievements',
    heading: 'Recognised by the people who would use it.',
    awardLabel: 'Award',
    viewCertificate: 'View certificate',
    seeProject: 'See the project',
    view: 'View',
    certificatesLabel: 'Certificates',
  },
  contact: {
    eyebrow: 'Contact',
    heading: 'Hiring for a software engineer? Let’s talk.',
    form: {
      nameLabel: 'Name',
      namePlaceholder: 'Your name',
      emailLabel: 'Email',
      emailPlaceholder: 'you@company.com',
      messageLabel: 'Message',
      messagePlaceholder: 'Tell me about the role or project',
      submit: 'Send message',
      notReady: 'Sending from this form isn’t switched on yet. Please email me directly:',
    },
    findMe: {
      heading: 'Find me',
      photo: {
        src: '/contact/contact-photo.webp',
        alt: 'Muhammad Imran in a navy double-breasted suit, seated and looking ahead',
        width: 1200,
        height: 900,
      },
    },
  },
  projectPage: {
    back: 'Back to projects',
    meta: { role: 'Role', team: 'Team', date: 'Date', stack: 'Stack' },
    screenshots: 'Screenshots',
    problem: 'The problem',
    results: 'Results',
    code: { heading: 'See the code', button: 'View on GitHub' },
    more: 'More projects',
    previous: 'Previous project',
    next: 'Next project',
  },
  // Static year: `new Date()` breaks prerendering under cacheComponents.
  footer: { copyright: `© 2026 ${profile.fullName}` },
};
