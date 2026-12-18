'use client';

import type { NavItem } from '@content/types';
import { useActiveSection } from './useActiveSection';

// Desktop (960px+) floating pill; the section in view gets the accent background.
export function NavPill({ items }: { items: NavItem[] }) {
  const active = useActiveSection(items.map((i) => i.id));
  return (
    <ul className="hidden gap-1 rounded-pill border border-[rgba(236,238,244,0.12)] bg-[rgba(11,15,26,0.62)] p-1.5 text-sm font-medium backdrop-blur-md desk:flex">
      {items.map((item) => {
        const current = item.id === active;
        return (
          <li key={item.id}>
            <a
              href={`/#${item.id}`}
              aria-current={current ? 'true' : undefined}
              className={`inline-flex min-h-11 items-center rounded-pill px-[18px] ${
                current ? 'bg-accent text-on-accent' : 'text-text'
              }`}
            >
              {item.label}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
