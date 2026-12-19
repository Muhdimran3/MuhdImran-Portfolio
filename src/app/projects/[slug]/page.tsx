import { notFound } from 'next/navigation';
import { projects } from '@content/projects';
import { site } from '@content/site';
import { TopoArea } from '@/components/TopoArea';
import { ProjectHero } from '@/components/project/ProjectHero';
import { ProjectMedia } from '@/components/project/ProjectMedia';
import { ProjectSections } from '@/components/project/ProjectSections';
import { ProjectFooter } from '@/components/project/ProjectFooter';
import { getProject, projectMetadata, projectNeighbours } from '@/lib/projects';

// One static page per project in content/projects.ts. With cacheComponents, dynamicParams
// is unavailable: an unknown slug renders on request, so it must call notFound().
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<'/projects/[slug]'>) {
  const project = getProject((await params).slug);
  return project ? projectMetadata(project) : {};
}

export default async function ProjectPage({ params }: PageProps<'/projects/[slug]'>) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const copy = site.projectPage;
  const { previous, next } = projectNeighbours(project.slug);
  return (
    <main>
      <TopoArea>
        <ProjectHero project={project} copy={copy} />
        <ProjectMedia project={project} label={copy.screenshots} />
        <ProjectSections project={project} copy={copy} />
        <ProjectFooter project={project} previous={previous} next={next} copy={copy} />
      </TopoArea>
    </main>
  );
}
