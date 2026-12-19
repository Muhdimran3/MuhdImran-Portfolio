import type { ReactNode } from 'react';
import type { Project, SiteCopy } from '@content/types';

type Props = { project: Project; copy: SiteCopy['projectPage'] };

const h2 = 'text-[clamp(28px,3vw,38px)] leading-[1.1] font-extrabold tracking-[-0.03em]';

// Heading left (4fr), text right (8fr) on laptops; stacked below 1024px.
function Columns({ id, heading, top, children }: { id: string; heading: string; top: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={`px-[var(--section-px)] ${top}`}>
      <div className="mx-auto grid max-w-content grid-cols-1 gap-5 lg:grid-cols-[4fr_8fr] lg:gap-16">
        <h2 id={id} className={h2}>
          {heading}
        </h2>
        {children}
      </div>
    </section>
  );
}

// "The problem", the work list and Results (exposure-radar.mockup.html).
export function ProjectSections({ project, copy }: Props) {
  return (
    <>
      <Columns id="problem-heading" heading={copy.problem} top="pt-[clamp(64px,8vw,112px)]">
        <div className="flex flex-col gap-4 text-text-soft">
          {project.problem.map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>
      </Columns>
      <Columns id="work-heading" heading={project.workHeading} top="pt-[clamp(56px,6vw,88px)]">
        <ul className="flex list-disc flex-col gap-3 pl-[22px] text-text-soft">
          {project.work.map((w) => (
            <li key={w.title}>
              <strong className="text-text">{w.title}:</strong> {w.body}
            </li>
          ))}
        </ul>
      </Columns>
      <section aria-labelledby="results-heading" className="px-[var(--section-px)] pt-[clamp(56px,6vw,88px)]">
        <div className="mx-auto flex max-w-content flex-col gap-6">
          <h2 id="results-heading" className={h2}>
            {copy.results}
          </h2>
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {project.results.map((r) => (
              <li key={r.label} className="rounded-[18px] border border-border bg-surface p-[22px]">
                <p className="text-[34px] font-extrabold tracking-[-0.03em] text-accent">{r.value}</p>
                <p className="text-[15px] text-text-muted">{r.label}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
