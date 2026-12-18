import Image from 'next/image';
import type { ContactLink } from '@content/types';

type Props = Pick<ContactLink, 'icon' | 'logo'>;

// Email, LinkedIn and GitHub use Imran's logo files (public/logos/contact/);
// the Resume card has no logo file, so it gets a plain document icon. All are
// decorative: the card's label is always written next to them.
export function ContactIcon({ icon, logo }: Props) {
  return (
    <span
      aria-hidden="true"
      data-icon={icon}
      className="flex size-10 flex-none items-center justify-center rounded-plate bg-white"
    >
      {logo ? (
        <Image src={logo} alt="" width={24} height={24} className="size-6 object-contain" />
      ) : (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#0B0F1A" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 3v5h5M9 13h6M9 17h6" />
        </svg>
      )}
    </span>
  );
}
