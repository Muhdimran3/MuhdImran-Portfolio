import type { ReactNode } from 'react';

// A tag inside a <ul class="flex flex-wrap gap-2">.
export function Chip({ children }: { children: ReactNode }) {
  return (
    <li className="rounded-pill border border-border px-3 py-[5px] text-[13px] text-text-soft">{children}</li>
  );
}
