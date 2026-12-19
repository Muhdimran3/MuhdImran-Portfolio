import Image from 'next/image';
import Link from 'next/link';
import type { Project, SiteCopy } from '@content/types';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Chip } from '@/components/ui/Chip';
import { Pill } from '@/components/ui/Pill';
import { Section } from '@/components/ui/Section';
import { SectionHeader } from '@/components/ui/SectionHeader';

type Props = { projects: Project[]; copy: SiteCopy['projects'] };

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((s) => (
        <Chip key={s}>{s}</Chip>
      ))}
    </ul>
  );
}

function Featured({ project, copy }: { project: Project; copy: Props['copy'] }) {
  const shot = project.images[0];
  const meta = [project.role, project.cardTeam, project.date].filter(Boolean).join(' · ');
  return (
    <article data-reveal className="grid gap-10 rounded-card border border-border bg-surface p-[clamp(16px,2vw,28px)] lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-12">
      <div className="overflow-hidden rounded-image border border-border bg-bg">
        <Image
          src={shot.src}
          alt={shot.alt}
          width={shot.width}
          height={shot.height}
          sizes="(min-width: 1024px) 680px, 100vw"
          className="block h-auto w-full"
        />
      </div>
      <div className="flex flex-col gap-[18px] px-2 py-1">
        {project.badge && <Pill>{project.badge}</Pill>}
        <h3 className="text-[clamp(26px,2.6vw,36px)] leading-[1.1] font-extrabold tracking-[-0.025em]">
          {project.name}
        </h3>
        <p className="text-text-soft">{project.tagline}</p>
        <p className="text-sm text-text-muted">
          {meta}
          {project.highlight && (
            <>
              <br />
              {project.highlight}
            </>
          )}
        </p>
        <Chips items={project.stack} />
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={`/projects/${project.slug}`} variant="primary">
            {copy.caseStudy}
          </ButtonLink>
          {project.links.repo && (
            <ButtonLink href={project.links.repo} variant="outline">
              {copy.github}
            </ButtonLink>
          )}
        </div>
      </div>
    </article>
  );
}

function Media({ project }: { project: Project }) {
  const first = project.images[0];
  if (first?.kind === 'phone') {
    const phones = project.images.filter((i) => i.kind === 'phone').slice(0, 2);
    return (
      <div className="flex aspect-video items-center justify-center gap-4 overflow-hidden rounded-image bg-surface-2 pt-4">
        {phones.map((img) => (
          <Image
            key={img.src}
            src={img.src}
            alt={img.alt}
            width={img.width}
            height={img.height}
            sizes="160px"
            className="h-full w-auto object-contain object-top"
          />
        ))}
      </div>
    );
  }
  return (
    <div className="relative aspect-video overflow-hidden rounded-image border border-border bg-[#E4E6EB]">
      <Image
        src={first.src}
        alt={first.alt}
        fill
        sizes="(min-width: 640px) 50vw, 100vw"
        className="object-cover object-[30%_0%]"
      />
    </div>
  );
}

function Card({ project, copy }: { project: Project; copy: Props['copy'] }) {
  return (
    <article data-reveal className="flex flex-col gap-4 rounded-card border border-border bg-surface p-[clamp(16px,2vw,24px)]">
      <Media project={project} />
      <h3 className="text-[26px] font-extrabold tracking-[-0.02em]">{project.name}</h3>
      <p className="text-text-soft">{project.tagline}</p>
      <p className="text-sm text-text-muted">{`${project.role} · ${project.date}`}</p>
      <Chips items={project.stack.slice(0, 4)} />
      <Link
        href={`/projects/${project.slug}`}
        className="mt-auto inline-flex min-h-11 items-center gap-2 self-start font-semibold text-accent"
      >
        {copy.caseStudy}
        <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}

// Layout from home-page.mockup.html lines 249–308.
export function Projects({ projects, copy }: Props) {
  const featured = projects.filter((p) => p.featured);
  const others = projects.filter((p) => !p.featured);
  return (
    <Section id="projects" labelledBy="projects-heading" className="pb-[clamp(72px,8vw,128px)]">
      <div className="flex flex-col gap-10">
        <SectionHeader eyebrow={copy.eyebrow} heading={copy.heading} headingId="projects-heading" />
        {featured.map((p) => (
          <Featured key={p.slug} project={p} copy={copy} />
        ))}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {others.map((p) => (
            <Card key={p.slug} project={p} copy={copy} />
          ))}
        </div>
      </div>
    </Section>
  );
}
