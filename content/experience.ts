import type { Experience, Education } from './types';

export const experience: Experience[] = [
  {
    company: 'Deloitte Malaysia',
    role: 'Software Development Intern',
    unit: 'Innovation & Cloud Development Centre',
    logo: '/logos/orgs/deloitte.webp',
    start: '2026-03',
    end: '2026-09',
    location: 'Kuala Lumpur',
    highlights: [
      'Refactored legacy JavaServer Pages into modular, type-safe React and TypeScript components, speeding up client migration.',
      'Integrated Spring Boot and Node.js REST APIs into React state, removing data-mapping bugs through network analysis.',
      'Resolved high-priority full-stack issues in Azure DevOps over 24 weeks of Agile sprints, and demoed new flows in client walkthroughs.',
    ],
    tools: ['React', 'TypeScript', 'Spring Boot', 'Node.js', 'Azure DevOps'],
  },
];

// Newest first.
export const education: Education[] = [
  {
    school: 'International Islamic University Malaysia',
    award: 'Bachelor of Computer Science (Honours)',
    logo: '/logos/orgs/iium.webp',
    start: '2022-10',
    end: '2026-10',
    location: 'Kuala Lumpur',
    description:
      'Specialisation in Software Engineering. Coursework in data structures and algorithms, object-oriented programming, web technologies and software engineering principles. Final year project: Pocket Doctor.',
  },
  {
    school: 'Centre for Foundation Studies, IIUM',
    award: 'Foundation in ICT and Engineering',
    logo: '/logos/orgs/cfs.webp',
    start: '2021-09',
    end: '2022-07',
    location: 'Pahang',
  },
  {
    school: 'MRSM Batu Pahat',
    award: 'Maktab Rendah Sains MARA · Pure Science stream',
    logo: '/logos/orgs/mrsm.webp',
    start: '2016-06',
    end: '2021-03',
    location: 'Batu Pahat, Johor',
  },
];
