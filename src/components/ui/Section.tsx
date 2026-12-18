import type { ReactNode } from 'react';

type Props = { id: string; labelledBy: string; children: ReactNode; className?: string };

// Page section: anchor target (scroll-mt clears the fixed nav), side padding, 1200px content width.
export function Section({ id, labelledBy, children, className = '' }: Props) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`scroll-mt-24 px-[var(--section-px)] ${className}`}>
      <div className="mx-auto max-w-content">{children}</div>
    </section>
  );
}
