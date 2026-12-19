type Props = { eyebrow: string; heading: string; headingId: string };

export function SectionHeader({ eyebrow, heading, headingId }: Props) {
  return (
    <div data-reveal className="flex flex-col gap-3">
      <p className="text-eyebrow font-semibold tracking-[-0.005em] text-accent">{eyebrow}</p>
      <h2 id={headingId} className="text-h2 font-extrabold">
        {heading}
      </h2>
    </div>
  );
}
