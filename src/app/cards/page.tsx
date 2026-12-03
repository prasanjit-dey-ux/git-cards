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
    <main className="relative isolate min-h-svh">
      {/* Same nebula backdrop as the home page and the reveal, fixed so it stays put while the grid scrolls. */}
      <div aria-hidden="true" className="fixed inset-0 -z-10">
        <Image src="/bg/hero.webp" alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-ink/55" />
      </div>
      <div className="mx-auto w-full max-w-7xl px-4 pb-24 pt-8 md:px-10">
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

      <section aria-labelledby="how" className="mt-10 max-w-3xl rounded-xl border border-line bg-ink-2/70 p-5 backdrop-blur-sm md:p-6">
        <h2 id="how" className="font-display text-xl text-silver">How rarity works</h2>
        <p className="mt-2 text-sm leading-relaxed text-mist">
          We read your 2026 GitHub activity and score it: every contribution counts 1 point, each merged pull request
          3, each review 2, and your longest daily streak adds its length. The score sets your rarity tier. Within that
          tier, your handle picks one creature, so you always pull the same card.
        </p>
        <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 font-mono text-xs sm:grid-cols-2">
          {ORDER.map((r) => (
            <li key={r} className="flex items-center gap-2">
              <span aria-hidden="true" className={`size-2 rounded-full ${RARITY_DOT[r]}`} />
              <span className={RARITY_TEXT[r]}>{copy.rarities[r].name}</span>
              <span className="text-mist">{copy.rarities[r].odds}</span>
            </li>
          ))}
        </ul>
      </section>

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
            <ul className="mt-5 grid grid-cols-1 gap-6 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {cards.map((c) => (
                <li key={c.id} className="flex flex-col gap-2">
                  <div className="relative aspect-[2/3] overflow-hidden rounded-lg">
                    <Image
                      src={c.image}
                      alt={c.name}
                      fill
                      sizes="(min-width: 1024px) 300px, (min-width: 768px) 33vw, (min-width: 420px) 50vw, 100vw"
                      className="object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  </div>
                  <p className="truncate font-mono text-sm text-silver">{c.name}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      </div>
    </main>
  );
}
