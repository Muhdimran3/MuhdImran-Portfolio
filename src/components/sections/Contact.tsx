import Image from 'next/image';
import type { ContactLink, SiteCopy } from '@content/types';
import { Section } from '@/components/ui/Section';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ContactIcon } from '@/components/ui/ContactIcon';
import { ContactForm } from './ContactForm';

type Props = { pitch: string; email: string; links: ContactLink[]; copy: SiteCopy['contact'] };

// Layout from home-page.mockup.html: the form, and beside it (laptop) or under it (phone, tablet)
// one "Find me" card listing the contact links, with a photo below the list.
export function Contact({ pitch, email, links, copy }: Props) {
  const { heading, photo } = copy.findMe;
  return (
    <Section id="contact" labelledBy="contact-heading" className="pb-[clamp(48px,6vw,80px)]">
      <div className="flex flex-col gap-10">
        <div className="flex max-w-[720px] flex-col gap-3">
          <SectionHeader eyebrow={copy.eyebrow} heading={copy.heading} headingId="contact-heading" />
          <p className="text-text-soft">{pitch}</p>
        </div>
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[7fr_5fr] lg:items-start lg:gap-8">
          <ContactForm email={email} copy={copy.form} />
          <div data-reveal className="flex flex-col gap-5 rounded-[20px] border border-border bg-surface p-[clamp(20px,2.4vw,28px)]">
            <h3 className="text-[22px] font-extrabold tracking-[-0.02em]">{heading}</h3>
            <ul>
              {links.map((l) => (
                <li key={l.href} className="border-b border-border last:border-b-0">
                  <a
                    href={l.href}
                    download={l.download || undefined}
                    {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="group flex min-h-12 items-center gap-4 px-1 py-3.5"
                  >
                    <ContactIcon icon={l.icon} logo={l.logo} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-base font-semibold">{l.title}</span>
                      <span className="text-sm text-text-muted [overflow-wrap:anywhere]">{l.subtitle}</span>
                    </span>
                    <span
                      data-ext
                      className="flex-none text-placeholder transition-colors duration-200 group-hover:text-accent group-focus-visible:text-accent motion-reduce:transition-none"
                    >
                      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
                      </svg>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              loading="lazy"
              sizes="(min-width: 1024px) 490px, 100vw"
              className="block aspect-[4/3] w-full rounded-2xl border border-border object-cover object-[50%_20%]"
            />
          </div>
        </div>
      </div>
    </Section>
  );
}
