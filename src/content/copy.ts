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
    steps: [
      'Counting 2026 commits…',
      'Tallying merged pull requests…',
      'Weighing reviews and issues…',
      'Sealing your pack…',
    ],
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
    common: { name: 'Common', odds: 'under 80 pts' },
    rare: { name: 'Rare', odds: '80 to 299 pts' },
    epic: { name: 'Epic', odds: '300 to 699 pts' },
    legendary: { name: 'Legendary', odds: '700 to 1,499 pts' },
    mythic: { name: 'Mythic', odds: '1,500+ pts' },
    unique: { name: 'Unique', odds: '1 of 1' },
  } satisfies Record<Rarity, { name: string; odds: string }>,
  reveal: {
    dialogLabel: 'Pack opening',
    close: 'Close',
    skip: 'Skip',
    sliceHint: 'Slice across the top to open',
    packLabel: 'Booster pack. Slice across the top, or press Enter to tear it open.',
    tearButton: 'Tear open',
    tapToReveal: 'Tap to reveal',
    flipLabel: 'Reveal the creature',
    downloadCard: 'Download card',
    preparingCard: 'Preparing…',
    copyShare: 'Copy share text',
    copied: 'Copied to clipboard.',
    copyFailed: 'Copy failed. Try again.',
    openAnother: 'Open another',
    shareText: (name: string, rarity: string, origin: string) =>
      `I pulled ${name} (${rarity}) from my 2026 commits. Open yours at ${origin}`,
  },
  stats: {
    contributions: 'Contributions',
    commits: 'Commits',
    mergedPrs: 'Merged PRs',
    longestStreak: 'Day streak',
    activeDays: 'Active days',
    issues: 'Issues',
    reviews: 'Reviews',
    score: 'Score',
  },
} as const;
