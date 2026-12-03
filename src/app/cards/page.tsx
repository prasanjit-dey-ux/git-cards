import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { Rarity } from '@/interfaces/card';
import { copy } from '@/content/copy';
import { creaturesByRarity } from '@/lib/catalog';
import { RARITY_DOT, RARITY_TEXT } from '@/components/reveal/CardFlip';

export const metadata: Metadata = {
  title: 'All cards · Commit Creatures',
  description: 'Every creature in the 2026 Commit Creatures set, from Common to the 1/1 Creator card.',
};

// Rarest first, so the cards people chase are what they see first.
const ORDER: Rarity[] = ['unique', 'mythic', 'legendary', 'epic', 'rare', 'common'];

export default function AllCardsPage() {
  const total = ORDER.reduce((sum, r) => sum + creaturesByRarity(r).length, 0);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-8 md:px-10">
      <header className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-md border border-line bg-ink-2 px-4 py-2.5 font-sans text-sm text-silver transition-colors hover:border-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye"
        >
          <span aria-hidden="true">←</span>
          Back
        </Link>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-mist">{total} cards</p>
      </header>

      <h1 className="mt-10 font-display text-[clamp(1.8rem,4vw,3rem)] leading-tight text-silver">All cards</h1>
      <p className="mt-2 max-w-xl text-mist">
        Every creature in the 2026 set. Your score picks the rarity; your handle picks the creature.
      </p>

      {ORDER.map((rarity) => {
        const cards = creaturesByRarity(rarity);
        if (cards.length === 0) return null;
        return (
          <section key={rarity} aria-labelledby={`r-${rarity}`} className="mt-14">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line pb-3">
              <span aria-hidden="true" className={`size-2 self-center rounded-full ${RARITY_DOT[rarity]}`} />
              <h2 id={`r-${rarity}`} className={`font-display text-2xl ${RARITY_TEXT[rarity]}`}>
                {copy.rarities[rarity].name}
              </h2>
              <span className="font-mono text-xs text-mist">
                {copy.rarities[rarity].odds} · {cards.length} {cards.length === 1 ? 'card' : 'cards'}
              </span>
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {cards.map((c) => (
                <li key={c.id} className="flex flex-col gap-2">
                  <div className="relative aspect-[2/3] overflow-hidden rounded-lg">
                    <Image
                      src={c.image}
                      alt={c.name}
                      fill
                      sizes="(min-width: 1024px) 180px, (min-width: 640px) 30vw, 45vw"
                      className="object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  </div>
                  <p className="truncate font-mono text-xs text-mist">{c.name}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
