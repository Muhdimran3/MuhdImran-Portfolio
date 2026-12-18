import { profile } from '@content/profile';
import { site } from '@content/site';
import { stack } from '@content/stack';
import { experience, education } from '@content/experience';
import { projects } from '@content/projects';
import { About } from '@/components/sections/About';
import { Hero } from '@/components/sections/Hero';
import { Projects } from '@/components/sections/Projects';
import { Timeline } from '@/components/sections/Timeline';

export default function Home() {
  return (
    <main>
      <Hero profile={profile} copy={site.hero} />
      <About profile={profile} stack={stack} copy={site.about} />
      <Timeline experience={experience} education={education} copy={site.timeline} />
      <Projects projects={projects} copy={site.projects} />
    </main>
  );
}
