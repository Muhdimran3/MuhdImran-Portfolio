import { profile } from '@content/profile';
import { site } from '@content/site';
import { stack } from '@content/stack';
import { experience, education } from '@content/experience';
import { projects } from '@content/projects';
import { achievements } from '@content/achievements';
import { About } from '@/components/sections/About';
import { Achievements } from '@/components/sections/Achievements';
import { Contact } from '@/components/sections/Contact';
import { Hero } from '@/components/sections/Hero';
import { Projects } from '@/components/sections/Projects';
import { Timeline } from '@/components/sections/Timeline';
import { TopoLayer } from '@/components/TopoLayer';

export default function Home() {
  return (
    <main>
      <Hero profile={profile} copy={site.hero} />
      {/* Live topographic background behind every section between the hero and the footer. */}
      <div data-topo className="relative [--x:-999px] [--y:-999px] [&>section]:relative [&>section]:z-[1]">
        <TopoLayer />
        <About profile={profile} stack={stack} copy={site.about} />
        <Timeline experience={experience} education={education} copy={site.timeline} />
        <Projects projects={projects} copy={site.projects} />
        <Achievements achievements={achievements} copy={site.achievements} />
        <Contact pitch={profile.openTo} email={profile.email} links={profile.contactLinks} copy={site.contact} />
      </div>
    </main>
  );
}
