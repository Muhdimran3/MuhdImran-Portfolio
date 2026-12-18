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
    image: {
      src: '/achievements/chubb-team.webp',
      alt: 'Team 5 holding their prizes in front of the Chubb banner',
      width: 1400,
      height: 1050,
    },
    preview: {
      src: '/achievements/chubb-1st-runner-up.webp',
      alt: 'Certificate of Achievement, 1st Runner-Up, Team 5',
      width: 848,
      height: 1200,
    },
    certificateTitle: 'Certificate of Achievement',
    file: '/achievements/chubb-1st-runner-up.pdf',
    projectSlug: 'exposure-radar',
  },
  {
    kind: 'certificate',
    title: 'Certificate of Participation',
    event: 'Chubb AI-Powered Hackathon 2026',
    issuer: 'Chubb Business Services Malaysia and Training.Com Asia',
    date: '2026-12-15',
    preview: {
      src: '/achievements/chubb-participation.webp',
      alt: 'Certificate of Participation, Chubb AI-Powered Hackathon 2026',
      width: 1200,
      height: 848,
    },
    file: '/achievements/chubb-participation.pdf',
  },
];
