import type { Rarity } from '@/interfaces/card';

export const copy = {
  hero: {
    eyebrow: 'Developer card collection · 2026',
    headline: ['Your year of commits,', 'sealed in one card.'],
    sub: 'Drop your GitHub handle, open a booster, and pull the creature your 2026 commits earned.',
    boosterAlt: 'Commit Creatures booster pack',
  },
  form: {
    label: 'GitHub handle',
    prefix: '@',
    placeholder: 'your-github-handle',
    submit: 'Open pack',
  },
  analysis: {
    reading: (handle: string) => `Reading @${handle}…`,
    steps: ['Counting 2026 commits…', 'Tallying merged pull requests…', 'Weighing reviews and streaks…', 'Sealing your pack…'],
  },
  errors: {
    invalid_handle: 'Use letters, numbers or single hyphens, up to 39 characters.',
    not_found: 'No GitHub user by that name.',
    rate_limited: 'GitHub is rate-limiting us. Try again in a minute.',
    upstream: 'GitHub did not answer. Try again shortly.',
    network: 'Something broke on the way. Check your connection and try again.',
  },
  rarity: {
    label: 'Rarity odds',
  },
  rarityOrder: [
    'common',
    'rare',
    'epic',
    'legendary',
    'mythic',
    'unique',
  ] as Rarity[],
  rarities: {
    common: { name: 'Common', odds: 'under 200 pts' },
    rare: { name: 'Rare', odds: '200 to 699 pts' },
    epic: { name: 'Epic', odds: '700 to 1,999 pts' },
    legendary: { name: 'Legendary', odds: '2,000 to 4,999 pts' },
    mythic: { name: 'Mythic', odds: '5,000+ pts' },
    unique: { name: 'Unique', odds: '1 of 1' },
  } satisfies Record<Rarity, { name: string; odds: string }>,
  reveal: {
    dialogLabel: 'Pack opening',
    close: 'Back',
    skip: 'Skip',
    sliceHint: 'Slice across the top to open',
    tearButton: 'Tear open',
    packLabel: 'Booster pack. Slice across the top, or press Enter to tear it open.',
    tapToReveal: 'Tap to reveal',
    flipLabel: 'Reveal the creature',
    downloadCard: 'Download card',
    preparingCard: 'Preparing…',
    shareOnX: 'Share on X',
    copyLink: 'Copy link',
    share: 'Share',
    copied: 'Link copied.',
    copyFailed: 'Copy failed. Try again.',
    shareText: (name: string, rarity: string, contributions: number, streak: number) =>
      `My 2026 on GitHub: ${contributions.toLocaleString('en-US')} contributions, ${streak}-day streak.\n\n` +
      `It pulled me ${/^[aeiou]/i.test(rarity) ? 'an' : 'a'} ${rarity} card: ${name} 🃏\n\n` +
      `What did your commits earn you? 👇`,
  },
  stats: {
    contributions: 'Contributions',
    commits: 'Commits',
    mergedPrs: 'Merged PRs',
    longestStreak: 'Day streak',
    activeDays: 'Active days',
    bestMonth: 'Best month',
    bestDay: 'Best day',
    issues: 'Issues',
    reviews: 'Reviews',
    score: 'Score',
  },
} as const;
