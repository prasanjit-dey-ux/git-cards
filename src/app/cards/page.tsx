import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { Rarity } from '@/interfaces/card';
import { copy } from '@/content/copy';
import { creaturesByRarity } from '@/lib/catalog';
import { RARITY_DOT, RARITY_TEXT } from '@/components/reveal/CardFlip';
import CardTile from '@/components/CardTile';

export const metadata: Metadata = {
  title: 'All cards · Commit Creatures',
  description: 'Every creature in the 2026 Commit Creatures set, from Common to the 1/1 Creator card.',
};

// Common first, building up to the rarest, so the page climbs like the collection does.
const ORDER: Rarity[] = ['common', 'rare', 'epic', 'legendary', 'mythic', 'unique'];

const STEPS = [
  {
    title: 'We read your 2026',
    body: 'Drop your GitHub handle. We look at your public activity for the year: contributions, merged pull requests, reviews and your longest streak.',
  },
  {
    title: 'Your year becomes a score',
    body: 'Every contribution is a point, up to 1,000; after that each counts half. Merged pull requests and reviews are worth more, and a long streak adds a bonus on top.',
  },
  {
    title: 'Score sets the rarity',
    body: 'The higher the score, the rarer the tier. Your handle then picks one creature from that tier, so the same handle always pulls the same card.',
  },
];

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
            <ul className="mt-5 grid grid-cols-1 gap-6 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {cards.map((c) => (
                <CardTile key={c.id} creature={c} />
              ))}
            </ul>
          </section>
        );
      })}

      <section aria-labelledby="how" className="mt-24 border-t border-line pt-12">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-mist">How it works</p>
        <h2 id="how" className="mt-2 font-display text-[clamp(1.5rem,3vw,2.25rem)] leading-tight text-silver">
          Your year decides your card.
        </h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex flex-col gap-2">
              <span className="font-mono text-xs text-eye">0{i + 1}</span>
              <h3 className="font-display text-lg text-silver">{step.title}</h3>
              <p className="text-sm leading-relaxed text-mist">{step.body}</p>
            </li>
          ))}
        </ol>
        {/* Rarity ladder: one step per tier, coloured top rule, climbing left to right. */}
        <ol className="mt-12 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
          {ORDER.map((r) => (
            <li key={r} className="flex flex-col gap-1.5 border-t-2 pt-3" style={{ borderColor: `var(--color-${r})` }}>
              <span className="font-display text-lg" style={{ color: `var(--color-${r})` }}>
                {copy.rarities[r].name}
              </span>
              <span className="font-mono text-xs text-silver">{copy.rarities[r].odds}</span>
              <span className="font-mono text-[11px] text-mist">
                {creaturesByRarity(r).length} {creaturesByRarity(r).length === 1 ? 'card' : 'cards'}
              </span>
            </li>
          ))}
        </ol>
      </section>
      </div>
    </main>
  );
}
