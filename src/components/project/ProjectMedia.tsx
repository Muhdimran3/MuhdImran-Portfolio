import Image from 'next/image';
import type { Project } from '@content/types';

type Props = { project: Project; label: string };

// Main screenshot with its caption (design.md), or, for phone apps such as Pocket Doctor,
// every phone screen as a gallery. The phone images carry their own frames and transparent
// backgrounds, so the gallery adds no frame or panel: a scroll-snap row on phones, wrapped
// rows of 280px phones from 640px up.
export function ProjectMedia({ project, label }: Props) {
  const [first] = project.images;
  return (
    <section aria-label={label} className="px-[var(--section-px)]">
      <div className="mx-auto max-w-content">
        {first.kind === 'phone' ? (
          // tabIndex: on phones the row scrolls sideways, so keyboard users must be able to reach it.
          <ul
            tabIndex={0}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:flex-wrap sm:justify-center sm:gap-6 sm:overflow-visible sm:pb-0 lg:gap-8"
          >
            {project.images.map((img) => (
              <li key={img.src} className="w-[min(64vw,240px)] shrink-0 snap-start sm:w-[220px] lg:w-[280px]">
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={img.width}
                  height={img.height}
                  loading="lazy"
                  sizes="(min-width: 1024px) 280px, (min-width: 640px) 220px, 64vw"
                  className="block h-auto w-full"
                />
              </li>
            ))}
          </ul>
        ) : (
          <figure className="flex flex-col gap-3">
            <div className="overflow-hidden rounded-[20px] border border-border">
              <Image
                src={first.src}
                alt={first.alt}
                width={first.width}
                height={first.height}
                preload
                sizes="(min-width: 1312px) 1200px, 92vw"
                className="block h-auto w-full"
              />
            </div>
            {first.caption && <figcaption className="text-sm text-text-muted">{first.caption}</figcaption>}
          </figure>
        )}
      </div>
    </section>
  );
}
