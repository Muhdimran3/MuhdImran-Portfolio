import type { Project } from './types';

// Facts here are verified against the certificates, repos and the final year report.
// Do not add numbers, features or links that are not listed here.
export const projects: Project[] = [
  {
    slug: 'exposure-radar',
    name: 'Exposure Radar',
    tagline:
      'Catastrophe-exposure platform that simulates typhoons and floods to show insurers which policies, customers and insured value are at risk.',
    summary:
      'A catastrophe-exposure platform that shows insurers, before a typhoon or flood lands, which policies it would hit and how much insured value is at risk.',
    featured: true,
    badge: '1st Runner-Up · Chubb AI-Powered Hackathon 2026',
    date: 'Dec 2026',
    role: 'Frontend developer',
    team: 'Team 5, 4 members',
    stack: ['Angular 21', 'Leaflet', 'Rust (Axum)'],
    problem: [
      'When a storm forms, an insurer needs to know fast which customers sit in its path, how much money is exposed, and which cities break their risk limits. That answer usually lives across spreadsheets and takes too long.',
      'The challenge brief (Problem C: Catastrophe View) asked for a tool that turns a storm or flood scenario into a clear picture of exposure, in seconds.',
    ],
    workHeading: 'Frontend work',
    work: [
      { title: 'Storm simulator', body: 'pick a typhoon (circle or forecast track) or a flood zone, then drag the radius slider and watch the numbers update live.' },
      { title: 'Interactive map', body: 'Leaflet map with policies coloured by severity band, dot size by insured value, and the forecast track over 48 hours.' },
      { title: 'Exposure dashboard', body: 'policies affected, money at risk, breakdowns by city, country and product, and the top 10 policies.' },
      { title: 'Warn-first list', body: 'the customers to contact first, with CSV export, plus alerts when a city passes its exposure limit.' },
      { title: 'Live feeds', body: 'hazard data from GDACS, USGS, data.gov.my and RainViewer shown alongside the simulation.' },
    ],
    results: [
      { value: '5,000', label: 'home, shop and car policies modelled' },
      { value: '18', label: 'cities across Malaysia, Singapore, southern Thailand and Sumatra' },
      { value: '< 5 ms', label: 'to score a full scenario' },
      { value: '2nd', label: 'place overall, named 1st Runner-Up by Chubb' },
    ],
    images: [
      {
        src: '/projects/exposure-radar/dashboard.webp',
        alt: 'Exposure Radar dashboard: a typhoon over George Town, 1,104 policies affected and RM 750.1M at risk',
        caption: 'A typhoon over George Town with a 100 km radius: 1,104 policies affected, RM 750.1M at risk, and one city over its exposure limit.',
        kind: 'screen',
        width: 1600,
        height: 789,
      },
    ],
    cardTeam: 'team of 4',
    highlight: '5,000 policies across 18 APAC cities, under 5 ms per scenario',
    links: { repo: 'https://github.com/Muizz67/exposure-radar' },
    repoNote: 'Team repository on GitHub, with setup steps in the README.', // from the approved mockup
  },
  {
    slug: 'apac-claims',
    name: 'APAC Claims Platform',
    tagline: 'Event-driven claims management for claimants, officers and managers, from submission to decision.',
    summary:
      'A claims management platform where claimants and claims staff share one app, built as an event-driven modular monolith that can later split into services.',
    featured: false,
    date: 'Nov 2026',
    role: 'Full-stack developer',
    team: 'Individual project', // TODO: confirm with Imran
    stack: ['Spring Boot', 'Angular', 'PostgreSQL', 'Kafka', 'Docker'],
    problem: [
      'Claims move between claimants, officers and managers, and every step needs an audit trail. A single app has to serve all three roles without mixing up what each one may do.',
    ],
    workHeading: 'What was built',
    work: [
      { title: 'Role-based app', body: 'claimant, officer and manager views in one Angular app, with roles resolved by the backend.' },
      { title: 'Claim lifecycle API', body: 'REST commands and queries to submit, assign, transition, decide and list claims, documented with Swagger/OpenAPI.' },
      { title: 'Event-driven design', body: 'a modular monolith (claim, workload, exposure, timeline) that shares only event contracts over Kafka.' },
      { title: 'Quality and tooling', body: 'Flyway migrations, Testcontainers integration tests, typed frontend clients from OpenAPI, and the full stack on Docker Compose.' },
    ],
    results: [
      { value: '3', label: 'user roles in one app' },
      { value: '4', label: 'modules sharing only event contracts' },
    ],
    images: [
      { src: '/projects/apac-claims/report-incident.webp', alt: 'APAC Claims Workbench: report an incident screen', kind: 'screen', width: 1600, height: 792 },
    ],
    links: { repo: 'https://github.com/Muhdimran3/APAC-Claim-Platform' },
  },
  {
    slug: 'pocket-doctor',
    name: 'Pocket Doctor',
    tagline: 'AI symptom checker and medicine reminders for Android and iOS, built as a final year project.',
    summary:
      'A cross-platform mobile app that gives users an early, safe read on their symptoms through an AI chat, and reminds them to take their medicine.',
    featured: false,
    badge: 'Final year project · IIUM',
    date: 'Mar 2025 – Jan 2026',
    role: 'Lead developer',
    team: 'Final year project, team of 2',
    stack: ['Flutter', 'Firebase', 'OpenAI API'],
    problem: [
      'People search the internet for their symptoms and get unreliable or exaggerated answers. Pocket Doctor gives a calm first read and always points users to a doctor for a diagnosis.',
    ],
    workHeading: 'What was built',
    work: [
      { title: 'AI symptom checker', body: 'a chat interface that sends symptoms to an OpenAI language model, asks follow-up questions and flags when to see a doctor.' },
      { title: 'Medicine timer', body: 'reminders with start time and interval, stored in Firebase Realtime Database.' },
      { title: 'Notifications', body: 'local reminder notifications that users can switch on or off in settings.' },
      { title: 'Accounts', body: 'sign-up and login with Firebase Authentication, plus profile and settings screens.' },
    ],
    results: [
      { value: '2', label: 'platforms from one Flutter codebase' },
    ],
    images: [
      // Phones already in their frames, on transparent backgrounds.
      { src: '/projects/pocket-doctor/home.webp', alt: "Pocket Doctor home screen with Check symptoms and today's reminder", kind: 'phone', width: 560, height: 1104 },
      { src: '/projects/pocket-doctor/chat.webp', alt: 'Pocket Doctor AI symptom-checker chat with a diagnosis summary', kind: 'phone', width: 560, height: 1104 },
      { src: '/projects/pocket-doctor/medicine-timer.webp', alt: 'Pocket Doctor form for adding a medicine timer', kind: 'phone', width: 560, height: 1104 },
      { src: '/projects/pocket-doctor/timer-list.webp', alt: 'Pocket Doctor medicine timer list with overdue, today and taken reminders', kind: 'phone', width: 560, height: 1106 },
      { src: '/projects/pocket-doctor/notification.webp', alt: 'Pocket Doctor medicine reminder notification on an Android lock screen', kind: 'phone', width: 560, height: 1104 },
    ],
    links: {}, // repo is private until after launch; no link
  },
];
