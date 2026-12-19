import { NextResponse, type NextRequest } from 'next/server';
import { projects } from '@content/projects';

// Unknown project slugs get a real 404 status. With cacheComponents the page streams its
// shell (status 200) before notFound() can run, so the check happens here, before
// rendering (node_modules/next/dist/docs/app/api-reference/file-conventions/loading.md
// § Status codes). The page still calls notFound() as a fallback.
const slugs = new Set(projects.map((p) => p.slug));

export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split('/')[2];
  if (slugs.has(slug)) return NextResponse.next();
  return NextResponse.rewrite(new URL('/_not-found', request.url), { status: 404 });
}

export const config = { matcher: '/projects/:slug' };
