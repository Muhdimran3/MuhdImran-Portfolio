import { profile } from '@content/profile';
import { site } from '@content/site';
import { stack } from '@content/stack';
import { About } from '@/components/sections/About';
import { Hero } from '@/components/sections/Hero';

export default function Home() {
  return (
    <main>
      <Hero profile={profile} copy={site.hero} />
      <About profile={profile} stack={stack} copy={site.about} />
    </main>
  );
}
