import type { Achievement } from './types';

export const achievements: Achievement[] = [
  {
    kind: 'award',
    title: '1st Runner-Up',
    event: 'Chubb AI-Powered Hackathon 2026',
    issuer: 'Chubb Business Services Malaysia and Training.Com Asia',
    date: '2026-12-15',
    location: 'Kuala Lumpur',
    description:
      'Team 5 built Exposure Radar, a catastrophe-exposure platform that shows insurers which policies a typhoon or flood would hit. Frontend: Angular dashboard and Leaflet map.',
    image: '/achievements/chubb-team.webp',
    preview: '/achievements/chubb-1st-runner-up.webp',
    file: '/achievements/chubb-1st-runner-up.pdf',
    projectSlug: 'exposure-radar',
  },
  {
    kind: 'certificate',
    title: 'Certificate of Participation',
    event: 'Chubb AI-Powered Hackathon 2026',
    issuer: 'Chubb Business Services Malaysia and Training.Com Asia',
    date: '2026-12-15',
    preview: '/achievements/chubb-participation.webp',
    file: '/achievements/chubb-participation.pdf',
  },
];
