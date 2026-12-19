import type { Profile } from './types';

const email = 'imran.aliani96@gmail.com';
const links = {
  linkedin: 'http://www.linkedin.com/in/imran-mdali', // http by Imran's choice (2026-12-18)
  github: 'https://github.com/Muhdimran3',
  cv: '/cv/Muhammad_Imran_Resume_Junior_Software_Engineer.pdf', // final resume, confirmed by Imran 2026-12-18
};

export const profile: Profile = {
  name: 'Muhammad Imran',
  nameSecondLine: 'Muhammad Ali',
  fullName: 'Muhammad Imran Muhammad Ali',
  title: 'Software Engineer',
  location: 'Kuala Lumpur, Malaysia',
  eyebrow: 'Software Engineer · Kuala Lumpur',
  headline:
    'Full-stack engineer building with Java Spring Boot, React and Angular. Former Deloitte intern and 1st Runner-Up at the Chubb AI-Powered Hackathon 2026.',
  aboutHeading: 'Software Engineering graduate who ships enterprise-grade web apps.',
  about: [
    "Bachelor of Computer Science (Software Engineering) from the International Islamic University Malaysia, 2026. At Deloitte's Innovation & Cloud Development Centre, modernised legacy JavaServer Pages into type-safe React and TypeScript, and integrated Spring Boot and Node.js REST APIs across 24 weeks of Agile sprints.",
  ],
  highlights: [
    { title: 'Deloitte', caption: 'Software Development Intern, Mar–Sep 2026' },
    { title: '1st Runner-Up', caption: 'Chubb AI-Powered Hackathon 2026', accent: true },
    { title: 'IIUM 2026', caption: 'BCS, Software Engineering' },
  ],
  email,
  links,
  contactLinks: [
    { title: 'Email', subtitle: email, href: `mailto:${email}`, icon: 'email', logo: '/logos/contact/email.webp' },
    { title: 'Let’s connect', subtitle: 'on LinkedIn · in/imran-mdali', href: links.linkedin, icon: 'linkedin', logo: '/logos/contact/linkedin.webp', external: true },
    { title: 'GitHub', subtitle: '@Muhdimran3', href: links.github, icon: 'github', logo: '/logos/contact/github.webp', external: true },
    { title: 'Resume', subtitle: 'Download CV (PDF)', href: links.cv, icon: 'resume', download: true },
  ],
  openTo:
    'Open to software engineer, full-stack and Java developer roles in Kuala Lumpur or remote, especially in fintech, insurtech and consulting.',
  seo: {
    title: 'Muhammad Imran Muhammad Ali — Software Engineer',
    description:
      'Software engineer in Kuala Lumpur building with Java Spring Boot, React and Angular. Ex-Deloitte intern, 1st Runner-Up at the Chubb AI-Powered Hackathon 2026.',
  },
};
