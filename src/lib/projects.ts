import type { Metadata } from 'next';
// Relative imports (not @content/*) so Playwright tests can import this file directly.
import { projects } from '../../content/projects';
import { profile } from '../../content/profile';
import type { Project } from '../../content/types';

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** The projects before and after this one, in content order. No wrap-around. */
export function projectNeighbours(slug: string): { previous?: Project; next?: Project } {
  const i = projects.findIndex((p) => p.slug === slug);
  if (i < 0) return {};
  return { previous: projects[i - 1], next: projects[i + 1] };
}

/** Page title, description and share preview (from the project's first screenshot). */
export function projectMetadata(project: Project): Metadata {
  const title = `${project.name} — ${profile.fullName}`;
  const description = project.summary;
  const [image] = project.images;
  return {
    title,
    description,
    // Replaces the layout's openGraph entirely, so siteName is repeated here.
    openGraph: {
      type: 'article',
      url: `/projects/${project.slug}`,
      siteName: profile.fullName,
      title,
      description,
      images: [{ url: image.src, width: image.width, height: image.height, alt: image.alt }],
    },
    twitter: { card: 'summary_large_image' },
  };
}
