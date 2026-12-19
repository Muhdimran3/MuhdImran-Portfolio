'use client';

import dynamic from 'next/dynamic';

// The topographic background runs in the browser only: no server render and no
// first-load JavaScript; its code arrives as a separate chunk after hydration.
const TopoBackground = dynamic(() => import('./TopoBackground').then((m) => m.TopoBackground), { ssr: false });

export function TopoLayer() {
  return <TopoBackground />;
}
