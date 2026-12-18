type Props = { copyright: string; location: string };

export function Footer({ copyright, location }: Props) {
  return (
    <footer className="flex flex-wrap justify-between gap-3 border-t border-surface-2 px-[clamp(20px,6vw,112px)] py-7 text-sm text-text-muted">
      <span>{copyright}</span>
      <span>{location}</span>
    </footer>
  );
}
