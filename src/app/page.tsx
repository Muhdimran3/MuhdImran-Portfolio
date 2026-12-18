import { profile } from '@content/profile';

// Placeholder until Phase 2 builds the hero and sections.
export default function Home() {
  return (
    <main>
      <h1 className="font-extrabold tracking-[-0.03em]">{profile.fullName}</h1>
      <p className="text-text-muted">{profile.title}</p>
    </main>
  );
}
