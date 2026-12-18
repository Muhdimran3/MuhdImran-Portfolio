import type { ReactNode } from 'react';

// Award pill: accent tint background and border.
export function Pill({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`self-start rounded-pill border border-accent-tint-border bg-accent-tint px-3 py-1.5 text-xs font-semibold text-accent ${className}`}
    >
      {children}
    </span>
  );
}
