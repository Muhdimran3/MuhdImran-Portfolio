import Image from 'next/image';
import type { Profile, SiteCopy } from '@content/types';
import { ButtonLink } from '@/components/ui/ButtonLink';

type Props = { profile: Profile; copy: SiteCopy['hero'] };

const shadeBottom =
  'linear-gradient(180deg, rgba(11,15,26,0.55) 0%, rgba(11,15,26,0) 20%, rgba(11,15,26,0.1) 45%, rgba(11,15,26,0.88) 80%, #0B0F1A 100%)';
const shadeLeft =
  'linear-gradient(90deg, rgba(11,15,26,0.85) 0%, rgba(11,15,26,0.55) 38%, rgba(11,15,26,0) 62%)';
const portraitMask = 'linear-gradient(180deg,#000 78%,transparent 100%)';

// Hero. Layout from home-page.mockup.html lines 4–47; portrait right of the text from
// 640px (tablet), per docs/architecture.md. data-parallax marks the three layers that the
// motion code (src/components/motion/motion.ts) shifts on scroll: px at the hero's end.
export function Hero({ profile, copy }: Props) {
  const { background, portrait } = copy;
  return (
    <section id="home" aria-labelledby="hero-name" className="relative flex min-h-svh flex-col overflow-hidden">
      <div data-parallax="40" className="absolute inset-0">
        <Image
          src={background.src}
          alt={background.alt}
          fill
          sizes="100vw"
          preload
          className="object-cover object-[50%_30%]"
        />
      </div>
      {/* The haze layer: the bottom gradient that blends the photo into the page. */}
      <div data-parallax="20" aria-hidden="true" className="absolute inset-0" style={{ background: shadeBottom }} />
      <div aria-hidden="true" className="absolute inset-0 hidden sm:block" style={{ background: shadeLeft }} />

      <div className="relative z-[1] flex flex-1 flex-col items-center gap-7 px-5 pt-24 pb-14 text-center sm:flex-row-reverse sm:items-end sm:justify-between sm:gap-6 sm:px-[clamp(32px,6vw,112px)] sm:pt-28 sm:pb-0 sm:text-left lg:min-h-[740px] lg:pt-0">
        <Image
          data-parallax="-20"
          src={portrait.src}
          alt={portrait.alt}
          width={portrait.width}
          height={portrait.height}
          preload // LCP element on phones: preload with fetchpriority=high
          sizes="(min-width: 1024px) 418px, (min-width: 640px) 279px, 232px"
          className="h-[400px] w-auto flex-none sm:h-[480px] lg:h-[720px]"
          style={{ maskImage: portraitMask, WebkitMaskImage: portraitMask }}
        />
        <div className="flex min-w-0 max-w-[640px] flex-col items-center gap-5 sm:items-start sm:pb-16 lg:max-w-[760px] lg:pb-[104px]">
          <p className="text-eyebrow font-semibold tracking-[-0.005em] text-accent">{profile.eyebrow}</p>
          <h1 id="hero-name" className="hero-rise text-hero font-extrabold">
            {profile.name}{' '}
            <span className="block font-light tracking-[-0.025em] text-[#B9C0D0]">{profile.nameSecondLine}</span>
          </h1>
          <p className="hero-rise max-w-[540px] text-[clamp(16px,1.6vw,19px)] text-text-soft [animation-delay:80ms]">{profile.headline}</p>
          <div className="flex flex-wrap justify-center gap-3 sm:justify-start">
            <ButtonLink href="/#projects" variant="primary" icon="arrow">
              {copy.primaryCta}
            </ButtonLink>
            <ButtonLink href={profile.links.cv} variant="outline" download>
              {copy.secondaryCta}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
