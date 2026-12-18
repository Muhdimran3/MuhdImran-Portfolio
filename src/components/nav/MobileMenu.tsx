'use client';

import { useEffect, useRef, type KeyboardEvent } from 'react';
import type { NavItem, SiteCopy } from '@content/types';

type Props = { items: NavItem[]; menu: SiteCopy['menu'] };

const roundButton =
  'inline-flex h-12 w-12 items-center justify-center rounded-pill border border-[rgba(236,238,244,0.14)] bg-[rgba(11,15,26,0.62)] text-text';

// Phone and tablet (below 960px): menu button opening a full-screen modal <dialog>.
// The native modal gives Escape-to-close, an inert page behind it and focus
// restoration on close; Tab is wrapped by hand so focus never leaves the sheet.
export function MobileMenu({ items, menu }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  // The sheet lives inside a desk:hidden wrapper. If the screen widens past 960px while it
  // is open (tablet rotation), close it, or it stays modal at 0×0 and blocks the page.
  useEffect(() => {
    const desk = window.matchMedia('(min-width: 60rem)');
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) dialog.current?.close();
    };
    desk.addEventListener('change', onChange);
    return () => desk.removeEventListener('change', onChange);
  }, []);

  const wrapFocus = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab' || !dialog.current) return;
    const focusable = dialog.current.querySelectorAll<HTMLElement>('a[href], button');
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="desk:hidden">
      <button
        type="button"
        aria-label={menu.open}
        aria-haspopup="dialog"
        className={roundButton}
        onClick={() => dialog.current?.showModal()}
      >
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        aria-label={menu.title}
        onKeyDown={wrapFocus}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-bg p-5 text-text open:flex open:flex-col"
      >
        <div className="flex justify-end">
          <button type="button" aria-label={menu.close} className={roundButton} onClick={() => dialog.current?.close()}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <ul className="mt-6 flex flex-col gap-1">
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`/#${item.id}`}
                onClick={() => dialog.current?.close()}
                className="flex min-h-14 items-center text-[28px] font-extrabold tracking-[-0.02em]"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </dialog>
    </div>
  );
}
