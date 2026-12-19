'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { Img } from '@content/types';

type Props = { photo: Img; swapPhoto: Img; label: string };

const sizes = '(min-width: 1024px) 460px, 100vw';

// Crossfades to the second photo on hover (pointer devices only), keyboard focus,
// or tap (toggle). The button is a transparent overlay so both photos stay real
// images in the accessibility tree (a button's children would be presentational).
export function PhotoSwap({ photo, swapPhoto, label }: Props) {
  const [pressed, setPressed] = useState(false);
  return (
    <div data-reveal className="relative aspect-[4/5] overflow-hidden rounded-[20px] border border-border bg-surface">
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        onClick={() => setPressed((p) => !p)}
        className="peer absolute inset-0 z-10 cursor-pointer focus-visible:outline-offset-[-4px]"
      />
      <Image src={photo.src} alt={photo.alt} fill sizes={sizes} className="object-cover object-[50%_30%]" />
      <Image
        src={swapPhoto.src}
        alt={swapPhoto.alt}
        fill
        sizes={sizes}
        className="object-cover object-[50%_40%] opacity-0 transition-opacity duration-[450ms] ease-out motion-reduce:transition-none peer-hover:opacity-100 peer-focus-visible:opacity-100 peer-aria-pressed:opacity-100"
      />
    </div>
  );
}
