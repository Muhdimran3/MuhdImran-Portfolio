import Link from 'next/link';
import type { ReactNode } from 'react';

type Props = {
  href: string;
  variant: 'primary' | 'outline';
  children: ReactNode;
  download?: boolean;
  icon?: 'arrow';
  /** Opens in a new tab with rel="noopener noreferrer". */
  external?: boolean;
};

const base =
  'inline-flex min-h-12 items-center gap-2 rounded-pill px-[22px] text-[15px] font-semibold';
const variants = {
  primary: 'bg-accent text-on-accent',
  outline: 'border border-[rgba(236,238,244,0.35)] bg-[rgba(11,15,26,0.4)] text-text',
};

function Arrow() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

// Route links use next/link; hash links, files and external URLs use a plain <a>.
export function ButtonLink({ href, variant, children, download, icon, external }: Props) {
  const className = `${base} ${variants[variant]}`;
  const content = (
    <>
      {children}
      {icon === 'arrow' && <Arrow />}
    </>
  );
  if (external) {
    return (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  }
  const isRoute = href.startsWith('/') && !href.includes('#') && !download && !/\.\w+$/.test(href);
  if (isRoute) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }
  return (
    <a href={href} className={className} download={download || undefined}>
      {content}
    </a>
  );
}
