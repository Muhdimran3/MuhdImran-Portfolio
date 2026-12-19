'use client';

import { usePathname } from 'next/navigation';
import type { NavItem } from '@content/types';
import { useActiveSection } from './useActiveSection';

// Tablet and up (640px+) floating pill, compact until 1024px; the section in view gets the accent background.
export function NavPill({ items }: { items: NavItem[] }) {
  const spied = useActiveSection(items.map((i) => i.id));
  // Project pages have no home sections to spy on: they belong to Projects.
  const active = usePathname().startsWith('/projects/') ? 'projects' : spied;
  return (
    <ul className="hidden gap-0.5 rounded-pill border border-[rgba(236,238,244,0.12)] bg-[rgba(11,15,26,0.62)] p-1.5 text-[13px] font-medium backdrop-blur-md sm:flex lg:gap-1 lg:text-sm">
      {items.map((item) => {
        const current = item.id === active;
        return (
          <li key={item.id}>
            <a
              href={`/#${item.id}`}
              aria-current={current ? 'true' : undefined}
              className={`inline-flex min-h-11 items-center rounded-pill px-3 lg:px-[18px] ${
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
