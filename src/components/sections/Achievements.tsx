import Image from 'next/image';
import type { Achievement, SiteCopy } from '@content/types';
import { formatDay } from '@/lib/format';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Pill } from '@/components/ui/Pill';
import { Section } from '@/components/ui/Section';
import { SectionHeader } from '@/components/ui/SectionHeader';

type Props = { achievements: Achievement[]; copy: SiteCopy['achievements'] };

function AwardCard({ a, copy }: { a: Achievement; copy: Props['copy'] }) {
  return (
    <article data-reveal className="grid gap-7 rounded-[20px] border border-[rgba(242,164,92,0.35)] bg-surface p-[clamp(16px,2vw,28px)] lg:grid-cols-[6fr_5fr] lg:gap-10">
      {a.image && (
        <div className="relative aspect-[4/3] overflow-hidden rounded-image">
          <Image src={a.image.src} alt={a.image.alt} fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover" />
        </div>
      )}
      <div className="flex flex-col justify-center gap-4 px-2 py-1">
        <Pill className="text-[13px]">{`${copy.awardLabel} · ${formatDay(a.date)}`}</Pill>
        <h3 className="text-[clamp(30px,3.4vw,44px)] leading-[1.05] font-extrabold tracking-[-0.03em]">{a.title}</h3>
        <p className="text-lg font-semibold text-text">{a.location ? `${a.event}, ${a.location}` : a.event}</p>
        {a.description && <p className="text-text-soft">{a.description}</p>}
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={a.file} variant="primary">
            {copy.viewCertificate}
          </ButtonLink>
          {a.projectSlug && (
            <ButtonLink href={`/projects/${a.projectSlug}`} variant="outline">
              {copy.seeProject}
            </ButtonLink>
          )}
        </div>
      </div>
    </article>
  );
}

function CertificateCard({ a, copy }: { a: Achievement; copy: Props['copy'] }) {
  const portrait = a.preview.height > a.preview.width;
  const subtitle = a.kind === 'award' ? `${a.title} · ${a.event}` : a.event;
  return (
    <li data-reveal>
      <a href={a.file} className="flex h-full items-center gap-4 rounded-[20px] border border-border bg-surface p-4">
        <Image
          src={a.preview.src}
          alt={a.preview.alt}
          width={a.preview.width}
          height={a.preview.height}
          sizes="118px"
          className={`flex-none rounded-lg bg-white object-cover ${portrait ? 'h-[118px] w-[84px]' : 'h-[84px] w-[118px]'}`}
        />
        <span className="flex flex-col gap-1">
          <span className="text-[17px] font-extrabold tracking-[-0.01em]">{a.certificateTitle ?? a.title}</span>
          <span className="text-sm text-text-muted">{subtitle}</span>
          <span className="text-sm font-semibold text-accent">
            {copy.view} <span aria-hidden="true">→</span>
          </span>
        </span>
      </a>
    </li>
  );
}

// Layout from home-page.mockup.html lines 309–349. Certificates link straight to the PDF
// until Phase 5 adds the viewer.
export function Achievements({ achievements, copy }: Props) {
  return (
    <Section id="achievements" labelledBy="achievements-heading" className="pb-[clamp(72px,8vw,128px)]">
      <div className="flex flex-col gap-10">
        <SectionHeader eyebrow={copy.eyebrow} heading={copy.heading} headingId="achievements-heading" />
        {achievements
          .filter((a) => a.kind === 'award')
          .map((a) => (
            <AwardCard key={a.file} a={a} copy={copy} />
          ))}
        <ul aria-label={copy.certificatesLabel} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {achievements.map((a) => (
            <CertificateCard key={a.file} a={a} copy={copy} />
          ))}
        </ul>
      </div>
    </Section>
  );
}
