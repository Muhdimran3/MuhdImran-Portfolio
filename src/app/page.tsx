import { profile } from '@content/profile';

// Placeholder until Phase 2 builds the hero and sections.
export default function Home() {
  return (
    <main>
      <h1>{profile.fullName}</h1>
      <p>{profile.title}</p>
    </main>
  );
}
