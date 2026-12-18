import Image from 'next/image';
import type { Profile, SiteCopy } from '@content/types';
import { ButtonLink } from '@/components/ui/ButtonLink';

type Props = { profile: Profile; copy: SiteCopy['hero'] };

const shadeBottom =
  'linear-gradient(180deg, rgba(11,15,26,0.55) 0%, rgba(11,15,26,0) 20%, rgba(11,15,26,0.1) 45%, rgba(11,15,26,0.88) 80%, #0B0F1A 100%)';
const shadeLeft =
  'linear-gradient(90deg, rgba(11,15,26,0.85) 0%, rgba(11,15,26,0.55) 38%, rgba(11,15,26,0) 62%)';
const portraitMask = 'linear-gradient(180deg,#000 78%,transparent 100%)';

// Static hero (Phase 4 adds parallax). Layout from home-page.mockup.html lines 4–47.
export function Hero({ profile, copy }: Props) {
  const { background, portrait } = copy;
  return (
    <section id="home" aria-labelledby="hero-name" className="relative flex min-h-svh flex-col overflow-hidden">
      <Image
        src={background.src}
        alt={background.alt}
        fill
        sizes="100vw"
        preload
        className="object-cover object-[50%_30%]"
      />
      <div aria-hidden="true" className="absolute inset-0" style={{ background: shadeBottom }} />
      <div aria-hidden="true" className="absolute inset-0 hidden desk:block" style={{ background: shadeLeft }} />

      <div className="relative z-[1] flex flex-1 flex-col items-center gap-7 px-5 pt-24 pb-14 text-center desk:min-h-[740px] desk:flex-row-reverse desk:items-end desk:justify-between desk:px-[clamp(40px,6vw,112px)] desk:pt-0 desk:pb-0 desk:text-left">
        <Image
          src={portrait.src}
          alt={portrait.alt}
          width={portrait.width}
          height={portrait.height}
          loading="eager"
          sizes="(min-width: 960px) 288px, 160px"
          className="h-[400px] w-auto desk:h-[720px]"
          style={{ maskImage: portraitMask, WebkitMaskImage: portraitMask }}
        />
        <div className="flex max-w-[640px] flex-col items-center gap-5 desk:max-w-[760px] desk:items-start desk:pb-[104px]">
          <p className="text-eyebrow font-semibold tracking-[-0.005em] text-accent">{profile.eyebrow}</p>
          <h1 id="hero-name" className="text-hero font-extrabold">
            {profile.name}{' '}
            <span className="block font-light tracking-[-0.025em] text-[#B9C0D0]">{profile.nameSecondLine}</span>
          </h1>
          <p className="max-w-[540px] text-[clamp(16px,1.6vw,19px)] text-text-soft">{profile.headline}</p>
          <div className="flex flex-wrap justify-center gap-3 desk:justify-start">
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
