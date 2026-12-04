import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { copy } from '@/content/copy';
import { bestMonth, bestWeekday } from '@/lib/wrapped';
import { getCard, HANDLE_REGEX } from '@/lib/card';
import { GithubError } from '@/lib/github';
import type { PulledCard } from '@/interfaces/card';

const BUTTON_CLASS =
  'rounded-md btn-control bg-ink-2 px-4 py-2.5 font-sans text-sm text-silver transition-[filter,box-shadow] hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-eye';

// Copied from src/components/reveal/CardFlip.tsx to keep the visuals identical
// without dragging client code into this server component.
const RARITY_TEXT: Record<PulledCard['rarity'], string> = {
  common: 'text-common',
  rare: 'text-rare',
  epic: 'text-epic',
  legendary: 'text-legendary',
  mythic: 'text-mythic',
  unique: 'text-unique',
};

type CardResult =
  | { state: 'ok'; card: PulledCard }
  | { state: 'invalid' }
  | { state: 'error'; error: GithubError };

const loadCard = cache(async (login: string): Promise<CardResult> => {
  if (!HANDLE_REGEX.test(login)) {
    return { state: 'invalid' };
  }

  try {
    const card = await getCard(login);
    return { state: 'ok', card };
  } catch (err) {
    if (err instanceof GithubError) {
      return { state: 'error', error: err };
    }
    throw err;
  }
});

interface PageProps {
  params: Promise<{ login: string }>;
}

// The share page blocks on live GitHub data: the metadata and body both need the
// pulled card, so this segment opts out of Cache Components' prerender validation.
export const instant = false;


export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { login } = await params;
  const result = await loadCard(login);

  if (result.state !== 'ok') {
    // Fall back to the site metadata from the root layout.
    return {};
  }

  const { card } = result;
  const displayName = card.name ?? card.login;
  const title = `${displayName}'s 2026 card · Commit Creatures`;
  const description = `${copy.rarities[card.rarity].name} ${card.creature.name} · ${card.stats.contributions.toLocaleString('en-US')} contributions in 2026`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function Page({ params }: PageProps) {
  const { login } = await params;
  const result = await loadCard(login);

  if (result.state === 'invalid') {
    notFound();
  }

  if (result.state === 'error') {
    if (result.error.code === 'not_found') {
      notFound();
    }

    return (
      <main className="flex w-full flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
        <h1 className="font-display text-3xl text-silver">Card refused to seal</h1>
        <p className="max-w-md text-sm text-mist">{copy.errors[result.error.code]}</p>
        <Link href="/" className={BUTTON_CLASS}>
          Pull your own card
        </Link>
      </main>
    );
  }

  const { card } = result;
  const statItems = [
    { label: copy.stats.contributions, value: card.stats.contributions },
    { label: copy.stats.mergedPrs, value: card.stats.mergedPrs },
    { label: copy.stats.longestStreak, value: card.stats.longestStreak },
    { label: copy.stats.activeDays, value: card.stats.activeDays },
    { label: copy.stats.bestMonth, value: bestMonth(card.stats.days) ?? '—' },
    { label: copy.stats.bestDay, value: bestWeekday(card.stats.days) ?? '—' },
  ];

  return (
    <main className="flex w-full flex-1 flex-col items-center justify-center gap-8 px-4 py-16 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- packaged creature art, no remote image config needed */}
      <img
        src={card.creature.image}
        alt={card.creature.name}
        className="aspect-[2/3] w-[320px] rounded-lg object-cover"
      />
      <div>
        <p className={`font-mono text-xs uppercase tracking-[0.2em] ${RARITY_TEXT[card.rarity]}`}>
          {copy.rarities[card.rarity].name}
        </p>
        <h1 className="mt-1 font-display text-3xl text-silver">{card.creature.name}</h1>
        <p className="mt-2 font-display text-xl text-silver">@{card.login}</p>
      </div>
      <dl className="grid w-full max-w-md grid-cols-3 gap-x-2 gap-y-4 font-mono tabular-nums">
        {statItems.map((item) => (
          <div key={item.label} className="flex flex-col gap-1">
            <dt className="text-[10px] uppercase tracking-wider text-mist">{item.label}</dt>
            <dd className="text-sm text-silver">{typeof item.value === 'number' ? item.value.toLocaleString('en-US') : item.value}</dd>
          </div>
        ))}
      </dl>
      <Link href="/" className={BUTTON_CLASS}>
        Pull your own card
      </Link>
    </main>
  );
}
