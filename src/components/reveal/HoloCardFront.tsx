import Image from 'next/image';
import type { Rarity } from '@/interfaces/card';
import { useThemeArt } from '@/components/theme';

interface HoloCardFrontProps {
  name: string;
  image: string;
  rarity: Rarity;
}

/**
 * Card front for the holo variant. Same art sleeve and backface handling as
 * CardFront, plus the holo foil (.holo-foil, strength set by --holo-k, ladder by rarity).
 */
export default function HoloCardFront({ name, image, rarity }: HoloCardFrontProps) {
  const art = useThemeArt();
  return (
    <div
      className={`holo-card holo-${rarity} absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)_translateZ(3px)]`}
    >
      <div className="absolute inset-[7.1%_8.7%_8.8%_8.7%]">
        <Image src={image} alt={name} fill sizes="(min-width: 768px) 360px, 50vw" className="object-cover" />
      </div>
      <Image
        src={art.sleeve}
        alt=""
        fill
        sizes="(min-width: 768px) 420px, 62vw"
        className="pointer-events-none object-contain"
      />
      <i aria-hidden className="holo-foil" />
      <i aria-hidden className="holo-glare" />
    </div>
  );
}
