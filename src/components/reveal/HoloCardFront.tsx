import Image from 'next/image';

interface HoloCardFrontProps {
  name: string;
  image: string;
}

/**
 * Card front for the holo variant. Same art sleeve and backface handling as
 * CardFront, plus a rainbow foil layer (.holo-rainbow) and a looping diagonal shine (.holo-shine).
 */
export default function HoloCardFront({ name, image }: HoloCardFrontProps) {
  return (
    <div
      className={`absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)_translateZ(3px)]`}
    >
      <div className="absolute inset-[7.1%_8.7%_8.8%_8.7%]">
        <Image src={image} alt={name} fill sizes="(min-width: 768px) 360px, 50vw" className="object-cover" />
      </div>
      <Image
        src="/packaging/sleeve.png"
        alt=""
        fill
        sizes="(min-width: 768px) 420px, 62vw"
        className="pointer-events-none object-contain"
      />
      <i aria-hidden className="holo-rainbow" />
      <i aria-hidden className="holo-shine" />
    </div>
  );
}
