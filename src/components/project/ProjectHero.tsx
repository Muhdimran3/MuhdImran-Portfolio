import Link from 'next/link';
import type { Project, SiteCopy } from '@content/types';
import { Pill } from '@/components/ui/Pill';

type Props = { project: Project; copy: SiteCopy['projectPage'] };

// Top of a case study (exposure-radar.mockup.html <header>): back link, award pill,
// title, summary and the four meta cards. Top padding clears the fixed nav.
export function ProjectHero({ project, copy }: Props) {
  const meta = [
    [copy.meta.role, project.role],
    [copy.meta.team, project.team],
    [copy.meta.date, project.date],
    [copy.meta.stack, project.stack.join(' · ')],
  ];
  return (
    <section
      aria-labelledby="project-title"
      className="px-[var(--section-px)] pt-[clamp(112px,12vw,160px)] pb-10"
    >
      <div className="mx-auto flex max-w-content flex-col gap-5">
        <Link
          href="/#projects"
          className="inline-flex min-h-11 items-center gap-2 self-start font-semibold text-text-soft"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
          {copy.back}
        </Link>
        {project.badge && <Pill className="text-[13px]">{project.badge}</Pill>}
        <h1
          id="project-title"
          className="text-[clamp(44px,7vw,88px)] leading-none font-extrabold tracking-[-0.035em] [overflow-wrap:anywhere]"
        >
          {project.name}
        </h1>
        <p className="max-w-[760px] text-[clamp(18px,2vw,22px)] leading-normal text-text-soft">{project.summary}</p>
        <dl className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {meta.map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-border bg-surface px-[18px] py-4">
              <dt className="text-[13px] text-text-muted">{label}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
