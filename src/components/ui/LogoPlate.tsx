import Image from 'next/image';

type Props = { src: string; size: 52; inset?: number };

// White rounded plate behind a logo. The logo is decorative (alt="") because
// the organisation or tool name is always written next to it.
export function LogoPlate({ src, size, inset }: Props) {
  const px = inset ?? size;
  return (
    <span
      className="flex flex-none items-center justify-center overflow-hidden rounded-plate bg-white"
      style={{ width: size, height: size }}
    >
      <Image
        src={src}
        alt=""
        width={px}
        height={px}
        unoptimized={src.endsWith('.svg')}
        className="object-contain"
        style={{ width: px, height: px }}
      />
    </span>
  );
}
