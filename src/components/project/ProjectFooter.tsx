import Link from 'next/link';
import type { Project, SiteCopy } from '@content/types';
import { ButtonLink } from '@/components/ui/ButtonLink';

type Props = {
  project: Project;
  previous?: Project;
  next?: Project;
  copy: SiteCopy['projectPage'];
};

const card =
  'flex min-h-11 flex-col gap-1 rounded-[16px] border border-border bg-surface px-5 py-4 transition-colors hover:border-border-strong';

// "See the code" panel (only when the project has a public repo), then links to the
// neighbouring projects in content order. No wrap-around: first has no Previous, last no Next.
export function ProjectFooter({ project, previous, next, copy }: Props) {
  return (
    <>
      {project.links.repo && (
        <section aria-labelledby="code-heading" className="px-[var(--section-px)] pt-[clamp(64px,8vw,112px)]">
          <div className="mx-auto flex max-w-content flex-col gap-5 rounded-[24px] border border-border bg-surface p-[clamp(20px,3vw,36px)] sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="code-heading" className="text-[22px] font-extrabold tracking-[-0.02em]">
                {copy.code.heading}
              </h2>
              {project.repoNote && <p className="mt-2 text-muted">{project.repoNote}</p>}
            </div>
            <ButtonLink href={project.links.repo} variant="primary" icon="arrow" external>
              {copy.code.button}
            </ButtonLink>
          </div>
        </section>
      )}
      <section aria-label={copy.more} className="px-[var(--section-px)] pt-[clamp(40px,5vw,64px)] pb-[clamp(64px,8vw,112px)]">
        <nav aria-label={copy.more} className="mx-auto max-w-content">
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {previous && (
              <li className="sm:col-start-1">
                <Link href={`/projects/${previous.slug}`} className={card}>
                  <span className="text-[13px] font-semibold text-muted"><span aria-hidden="true">← </span>{copy.previous}</span>
                  <span className="text-[18px] font-bold">{previous.name}</span>
                </Link>
              </li>
            )}
            {next && (
              <li className="sm:col-start-2">
                <Link href={`/projects/${next.slug}`} className={`${card} sm:items-end sm:text-right`}>
                  <span className="text-[13px] font-semibold text-muted">{copy.next}<span aria-hidden="true"> →</span></span>
                  <span className="text-[18px] font-bold">{next.name}</span>
                </Link>
              </li>
            )}
          </ul>
        </nav>
      </section>
    </>
  );
}
