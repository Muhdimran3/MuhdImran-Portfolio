'use client';

import { useEffect, useState, type FormEvent } from 'react';
import type { SiteCopy } from '@content/types';

type Props = { email: string; copy: SiteCopy['contact']['form'] };

const field =
  'block min-h-12 w-full rounded-plate border border-input-border bg-bg px-4 py-3 text-base text-text';
const label = 'text-sm font-semibold text-text-soft';

// Phase 2: the form does not send yet. Submitting never navigates (a plain GET would put
// the message in the URL); it shows a notice with a direct email link instead.
// Before hydration (slow phones) or without JavaScript, submit stays disabled, which also
// blocks Enter-to-submit, and method="post" keeps fields out of the URL as a second guard.
// Phase 5 replaces handleSubmit with the API call. Limits match the Phase 5 schema.
export function ContactForm({ email, copy }: Props) {
  const [notice, setNotice] = useState(false);
  const [ready, setReady] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration flag
  useEffect(() => setReady(true), []);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setNotice(true);
  };

  return (
    <form
      data-reveal
      method="post"
      onSubmit={handleSubmit}
      className="flex flex-col gap-[18px] rounded-[20px] border border-border bg-surface p-[clamp(20px,2.4vw,32px)]"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="contact-name" className={label}>
          {copy.nameLabel}
        </label>
        <input id="contact-name" name="name" type="text" autoComplete="name" required minLength={2} maxLength={80}
          placeholder={copy.namePlaceholder} className={field} />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="contact-email" className={label}>
          {copy.emailLabel}
        </label>
        <input id="contact-email" name="email" type="email" autoComplete="email" required
          placeholder={copy.emailPlaceholder} className={field} />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="contact-message" className={label}>
          {copy.messageLabel}
        </label>
        <textarea id="contact-message" name="message" rows={5} required minLength={10} maxLength={2000}
          placeholder={copy.messagePlaceholder} className={`${field} resize-y`} />
      </div>
      <button
        type="submit"
        disabled={!ready}
        className="inline-flex min-h-12 cursor-pointer items-center self-start rounded-pill bg-accent px-[22px] text-[15px] font-semibold text-on-accent disabled:cursor-not-allowed disabled:opacity-60"
      >
        {copy.submit}
      </button>
      <noscript>
        <p className="text-text-soft">
          {copy.notReady}{' '}
          <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center font-semibold text-accent underline">
            {email}
          </a>
        </p>
      </noscript>
      {/* Always in the DOM so screen readers announce the notice when it appears. */}
      <p role="status" className="text-text-soft empty:hidden">
        {notice && (
          <>
            {copy.notReady}{' '}
            <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center font-semibold text-accent underline">
              {email}
            </a>
          </>
        )}
      </p>
    </form>
  );
}
