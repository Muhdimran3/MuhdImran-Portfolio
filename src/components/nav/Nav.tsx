import Link from 'next/link';
import type { NavItem, SiteCopy } from '@content/types';
import { MobileMenu } from './MobileMenu';
import { NavPill } from './NavPill';

type Props = { items: NavItem[]; logo: SiteCopy['logo']; menu: SiteCopy['menu'] };

// The logo sits at the top of the page and scrolls away with the hero; the pill
// (640px+) and the menu button (phones) stay fixed at the top right.
export function Nav({ items, logo, menu }: Props) {
  return (
    <nav aria-label="Main">
      <Link
        href="/#home"
        className="absolute top-5 left-[clamp(20px,4vw,56px)] z-50 inline-flex min-h-11 min-w-11 items-center text-[22px] font-extrabold tracking-[-0.02em]"
      >
        {/* One inline run, so the flex container doesn't split "MI" and "." into
            separate items (Chromium then names the link "MI . Home page"). */}
        <span>
          {logo.text}
          <span className="text-accent">.</span>
        </span>
        {/* Visible text stays part of the accessible name (WCAG 2.5.3): "MI. Home page" — true on project pages too */}
        <span className="sr-only"> {logo.homeLabel}</span>
      </Link>
      <div className="fixed top-5 right-[clamp(20px,4vw,56px)] z-50">
        <NavPill items={items} />
        <MobileMenu items={items} menu={menu} />
      </div>
    </nav>
  );
}
