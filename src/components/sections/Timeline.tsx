import type { Education, Experience, SiteCopy } from '@content/types';
import { formatRange } from '@/lib/format';
import { Chip } from '@/components/ui/Chip';
import { LogoPlate } from '@/components/ui/LogoPlate';
import { Section } from '@/components/ui/Section';
import { SectionHeader } from '@/components/ui/SectionHeader';

type Props = { experience: Experience[]; education: Education[]; copy: SiteCopy['timeline'] };

type Entry = {
  key: string;
  name: string;
  subtitle: string;
  logo: string;
  start: string;
  end: string;
  location: string;
  highlights?: string[];
  tools?: string[];
  description?: string;
};

// Layout from home-page.mockup.html (.tl-*): date column beside cards from 640px (tablet), stacked on phones.
// Each entry has a numbered node (decorative: the ordered list already conveys order), joined by a line
// on laptops. Cards are focusable so keyboard users can move the active state; styles in globals.css.
export function Timeline({ experience, education, copy }: Props) {
  const entries: Entry[] = [
    ...experience.map((e) => ({
      key: `${e.company}-${e.start}`,
      name: e.company,
      subtitle: e.unit ? `${e.role} · ${e.unit}` : e.role,
      logo: e.logo,
      start: e.start,
      end: e.end,
      location: e.location,
      highlights: e.highlights,
      tools: e.tools,
    })),
    ...education.map((e) => ({
      key: `${e.school}-${e.start}`,
      name: e.school,
      subtitle: e.award,
      logo: e.logo,
      start: e.start,
      end: e.end,
      location: e.location,
      description: e.description,
    })),
  ];

  return (
    <Section id="experience" labelledBy="experience-heading" className="pb-[clamp(72px,8vw,128px)]">
      <div className="flex flex-col gap-10">
        <SectionHeader eyebrow={copy.eyebrow} heading={copy.heading} headingId="experience-heading" />
        <ol className="tl flex flex-col gap-5">
          {entries.map((e, i) => (
            // The reveal runs on an inner wrapper: hover dimming sets opacity on .tl-item itself.
            <li key={e.key} className="tl-item">
              <div data-reveal className="grid gap-3 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
                <div className="relative flex min-h-10 flex-col gap-1 pt-1.5 pl-[52px]">
                  <span data-node aria-hidden="true" className="tl-node">
                    {i + 1}
                  </span>
                  {i < entries.length - 1 && (
                    // Runs from below this node to the next one (li gap is 20px).
                    <span
                      data-line
                      aria-hidden="true"
                      className="absolute top-11 -bottom-[22px] left-[17.5px] hidden w-px bg-[linear-gradient(180deg,var(--border-strong),var(--border))] lg:block"
                    />
                  )}
                  <span className="text-[15px] font-semibold text-text">{formatRange(e.start, e.end)}</span>
                  <span className="text-sm text-text-muted">{e.location}</span>
                </div>
                <article
                  tabIndex={0}
                  aria-labelledby={`tl-${i}`}
                  className="tl-card flex flex-col gap-4 rounded-[20px] border bg-surface p-[clamp(18px,2.2vw,28px)]"
                >
                  <div className="flex items-center gap-4">
                    <LogoPlate src={e.logo} size={52} />
                    <div className="flex flex-col">
                      <h3 id={`tl-${i}`} className="text-[22px] leading-[1.2] font-extrabold tracking-[-0.02em]">
                        {e.name}
                      </h3>
                      <span className="text-[15px] text-text-soft">{e.subtitle}</span>
                    </div>
                  </div>
                  {e.highlights && (
                    <ul className="flex list-disc flex-col gap-2 pl-5 text-text-soft">
                      {e.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  )}
                  {e.tools && (
                    <ul className="flex flex-wrap gap-2">
                      {e.tools.map((t) => (
                        <Chip key={t}>{t}</Chip>
                      ))}
                    </ul>
                  )}
                  {e.description && <p className="text-text-soft">{e.description}</p>}
                </article>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
