import { profile } from '@content/profile';
import { site } from '@content/site';
import { Hero } from '@/components/sections/Hero';
import { Section } from '@/components/ui/Section';
import { SectionHeader } from '@/components/ui/SectionHeader';

export default function Home() {
  return (
    <main>
      <Hero profile={profile} copy={site.hero} />
      {/* Temporary until Task 5 builds About */}
      <Section id="about" labelledBy="about-h">
        <SectionHeader eyebrow={site.about.eyebrow} heading={profile.aboutHeading} headingId="about-h" />
      </Section>
    </main>
  );
}
