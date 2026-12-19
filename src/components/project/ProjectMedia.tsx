import Image from 'next/image';
import type { Project } from '@content/types';

type Props = { project: Project; label: string };

// Main screenshot with its caption (design.md), or, for phone apps such as Pocket Doctor,
// every phone screen as a gallery on a surface-2 panel.
export function ProjectMedia({ project, label }: Props) {
  const [first] = project.images;
  return (
    <section aria-label={label} className="px-[var(--section-px)]">
      <div className="mx-auto max-w-content">
        {first.kind === 'phone' ? (
          <ul className="grid grid-cols-2 gap-4 rounded-[20px] bg-surface-2 p-[clamp(16px,3vw,32px)] sm:grid-cols-3 lg:grid-cols-5">
            {project.images.map((img, i) => (
              <li key={img.src}>
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={img.width}
                  height={img.height}
                  preload={i === 0}
                  sizes="(min-width: 1024px) 220px, (min-width: 640px) 30vw, 45vw"
                  className="h-auto w-full rounded-2xl"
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
