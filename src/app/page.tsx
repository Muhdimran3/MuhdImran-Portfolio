import { profile } from '@content/profile';
import { site } from '@content/site';
import { Hero } from '@/components/sections/Hero';

export default function Home() {
  return (
    <main>
      <Hero profile={profile} copy={site.hero} />
    </main>
  );
}
