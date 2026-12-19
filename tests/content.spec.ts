import { test, expect } from '@playwright/test';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { profile } from '../content/profile';
import { stack } from '../content/stack';
import { experience, education } from '../content/experience';
import { projects } from '../content/projects';
import { achievements } from '../content/achievements';
import { site } from '../content/site';
import { formatMonth, formatRange, formatDay } from '../src/lib/format';
import { getProject, projectNeighbours, projectMetadata } from '../src/lib/projects';

const inPublic = (p: string) => existsSync(path.join(process.cwd(), 'public', p));

test.describe('content', () => {
  test('every file path in content exists in public/', () => {
    const paths = [
      profile.links.cv,
      ...stack.map((s) => s.logo),
      ...experience.map((e) => e.logo),
      ...education.map((e) => e.logo),
      ...projects.flatMap((p) => p.images.map((i) => i.src)),
      ...achievements.flatMap((a) => [a.file, a.preview.src, ...(a.image ? [a.image.src] : [])]),
      site.hero.background.src, site.hero.portrait.src, site.about.photo.src, site.about.swapPhoto.src,
    ];
    for (const p of paths) expect(inPublic(p), p).toBe(true);
  });

  test('every content image has alt text and a size', () => {
    const imgs = [
      site.hero.portrait, site.about.photo, site.about.swapPhoto,
      ...projects.flatMap((p) => p.images),
      ...achievements.flatMap((a) => [a.preview, ...(a.image ? [a.image] : [])]),
    ];
    for (const i of imgs) {
      expect(i.alt.length, i.src).toBeGreaterThan(0);
      expect(i.width * i.height, i.src).toBeGreaterThan(0);
    }
  });

  test('nav lists the six sections in page order', () => {
    expect(site.nav.map((n) => n.id)).toEqual(['home', 'about', 'experience', 'projects', 'achievements', 'contact']);
  });

  test('formats dates without timezone drift', () => {
    expect(formatMonth('2026-03')).toBe('Mar 2026');
    expect(formatMonth('2016-06')).toBe('Jun 2016');
    expect(formatRange('2026-03', '2026-09')).toBe('Mar 2026 – Sep 2026');
    expect(formatDay('2026-12-15')).toBe('15 December 2026');
    expect(formatDay('2026-01-01')).toBe('1 January 2026');
    expect(() => formatMonth('March 2026')).toThrow();
    expect(() => formatMonth('2026-13')).toThrow();
    expect(() => formatDay('2026-12')).toThrow();
  });
});

test.describe('project pages content', () => {
  test('project helpers: lookup, neighbours in order without wrap-around, metadata from the first screenshot', () => {
    expect(getProject('apac-claims')?.name).toBe('APAC Claims Platform');
    expect(getProject('nope')).toBeUndefined();
    expect(projectNeighbours('exposure-radar')).toEqual({ previous: undefined, next: projects[1] });
    expect(projectNeighbours('apac-claims')).toEqual({ previous: projects[0], next: projects[2] });
    expect(projectNeighbours('pocket-doctor')).toEqual({ previous: projects[1], next: undefined });
    for (const p of projects) {
      const m = projectMetadata(p);
      expect(m.title).toBe(`${p.name} — ${profile.fullName}`);
      expect(m.description).toBe(p.summary);
      expect(m.openGraph).toMatchObject({
        type: 'article',
        url: `/projects/${p.slug}`,
        siteName: profile.fullName,
        images: [{ url: p.images[0].src, width: p.images[0].width, height: p.images[0].height, alt: p.images[0].alt }],
      });
      expect(m.twitter).toMatchObject({ card: 'summary_large_image' });
    }
  });

  test('project page copy and repo notes', () => {
    expect(site.projectPage.back).toBe('Back to projects');
    expect(projects.map((p) => p.repoNote)).toEqual([
      'Team repository on GitHub, with setup steps in the README.',
      undefined,
      undefined,
    ]);
    expect(projects.find((p) => p.slug === 'pocket-doctor')!.links.repo).toBeUndefined();
  });
});
