import type { Profile, SiteCopy, StackItem } from '@content/types';
import { LogoPlate } from '@/components/ui/LogoPlate';
import { Section } from '@/components/ui/Section';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { PhotoSwap } from './PhotoSwap';

type Props = { profile: Profile; stack: StackItem[]; copy: SiteCopy['about'] };

// Layout from home-page.mockup.html lines 48–157.
export function About({ profile, stack, copy }: Props) {
  return (
    <Section id="about" labelledBy="about-heading" className="py-[var(--section-py)]">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-[72px]">
        <PhotoSwap photo={copy.photo} swapPhoto={copy.swapPhoto} label={copy.swapLabel} />
        <div className="flex flex-col gap-6">
          <SectionHeader eyebrow={copy.eyebrow} heading={profile.aboutHeading} headingId="about-heading" />
          {profile.about.map((paragraph) => (
            <p key={paragraph} className="text-text-soft">
              {paragraph}
            </p>
          ))}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {profile.highlights.map((h) => (
              <div key={h.title} data-reveal className="rounded-2xl border border-border bg-surface p-5">
                <div className={`text-[22px] font-extrabold tracking-[-0.02em] ${h.accent ? 'text-accent' : ''}`}>
                  {h.title}
                </div>
                <div className="text-sm text-text-muted">{h.caption}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-3.5">
            <p className="text-[13px] font-semibold text-text-muted">{copy.stackLabel}</p>
            <ul data-reveal aria-label={copy.stackLabel} className="grid grid-cols-3 gap-[10px] sm:grid-cols-6 lg:grid-cols-7">
              {stack.map((item) => (
                <li
                  key={item.name}
                  className="flex flex-col items-center gap-[10px] rounded-2xl border border-border bg-surface px-1.5 pt-4 pb-3 transition-[translate,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <LogoPlate src={item.logo} size={52} inset={40} />
                  <span className="text-center text-[13px] leading-[1.3] font-medium text-text">{item.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}
