import { copy } from '@/content/copy';
import { RARITY_DOT, RARITY_TEXT } from '@/components/reveal/CardFlip';

interface RarityRowProps {
  className?: string;
}

const DEFAULT_CLASS = 'mx-auto w-full max-w-6xl px-4 pb-16 md:px-10';

export default function RarityRow({ className = DEFAULT_CLASS }: RarityRowProps) {
  return (
    <section aria-label={copy.rarity.label} className={className}>
      <ul className="flex flex-wrap justify-center gap-x-8 gap-y-4 border-t border-line pt-8 font-mono text-xs text-mist md:justify-between">
        {copy.rarityOrder.map((key) => (
          <li key={key} className="flex items-center gap-2">
            <span aria-hidden="true" className={`size-2 rounded-full ${RARITY_DOT[key]}`} />
            <span className={RARITY_TEXT[key]}>{copy.rarities[key].name}</span>
            <span>{copy.rarities[key].odds}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
