import { copy } from '@/content/copy';
import { RARITY_DOT, RARITY_TEXT } from '@/components/reveal/CardFlip';

interface RarityRowProps {
  className?: string;
}

const DEFAULT_CLASS = 'mx-auto w-full max-w-6xl px-4 pb-6 md:px-10';

// One-line rarity legend that sits at the bottom of the hero. Static: no scroll or hover tricks.
// On narrow screens the line scrolls sideways instead of wrapping.
export default function RarityRow({ className = DEFAULT_CLASS }: RarityRowProps) {
  return (
    <section aria-label={copy.rarity.label} className={className}>
      <ul className="flex items-center gap-x-8 overflow-x-auto whitespace-nowrap border-t border-line pt-4 font-mono text-xs text-mist [scrollbar-width:none] md:justify-between">
        {copy.rarityOrder.map((key) => (
          <li key={key} className="flex shrink-0 items-center gap-2">
            <span aria-hidden="true" className={`size-2 rounded-full ${RARITY_DOT[key]}`} />
            <span className={RARITY_TEXT[key]}>{copy.rarities[key].name}</span>
            <span>{copy.rarities[key].odds}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
