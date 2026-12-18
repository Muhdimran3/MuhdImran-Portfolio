import type { SiteCopy } from '@content/types';
import { Section } from '@/components/ui/Section';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ContactIcon } from '@/components/ui/ContactIcon';
import { ContactForm } from './ContactForm';

type Props = { pitch: string; email: string; copy: SiteCopy['contact'] };

// Layout from home-page.mockup.html lines 350–428.
export function Contact({ pitch, email, copy }: Props) {
  return (
    <Section id="contact" labelledBy="contact-heading" className="pb-[clamp(48px,6vw,80px)]">
      <div className="flex flex-col gap-10">
        <div className="flex max-w-[720px] flex-col gap-3">
          <SectionHeader eyebrow={copy.eyebrow} heading={copy.heading} headingId="contact-heading" />
          <p className="text-text-soft">{pitch}</p>
        </div>
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[7fr_5fr] lg:items-start lg:gap-8">
          <ContactForm email={email} copy={copy.form} />
          <ul className="flex flex-col gap-3">
            {copy.links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  download={l.download || undefined}
                  className="flex min-h-16 items-center justify-between gap-3 rounded-[20px] border border-border bg-surface px-5 py-3.5"
                >
                  <span className="flex min-w-0 items-center gap-3.5">
                    <ContactIcon icon={l.icon} logo={l.logo} />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-[13px] text-text-muted">{l.label}</span>
                      <span className="font-semibold [overflow-wrap:anywhere]">{l.value}</span>
                    </span>
                  </span>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-none text-accent">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
