import type { ReactNode } from 'react';
import { TopoLayer } from './TopoLayer';

// Live topographic background behind its sections (fades in over the first 280px).
// Children must be <section> elements: they are lifted above the canvas.
export function TopoArea({ children }: { children: ReactNode }) {
  return (
    <div data-topo className="relative [--x:-999px] [--y:-999px] [&>section]:relative [&>section]:z-[1]">
      <TopoLayer />
      {children}
    </div>
  );
}
