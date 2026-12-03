import type { Creature, Rarity, YearStats } from '@/interfaces/card';
import { creaturesByRarity } from '@/lib/catalog';

// Contributions already include commits, PRs, issues and reviews as GitHub counts them,
// so they are the base. Past FULL_CREDIT they count half: AI tools make raw commit volume cheap,
// so merged PRs, reviews and the longest streak carry the top tiers.
const FULL_CREDIT = 1000;

export function contributionPoints(contributions: number): number {
  return contributions <= FULL_CREDIT ? contributions : FULL_CREDIT + (contributions - FULL_CREDIT) / 2;
}

export function scoreOf(stats: YearStats): number {
  return Math.round(contributionPoints(stats.contributions) + 3 * stats.mergedPrs + 2 * stats.reviews + stats.longestStreak);
}

export function rarityFor(score: number, login: string): Rarity {
  const creator = 'prasanjit-dey-ux';
  // Unique is a 1/1 reserved for the project creator, never earned.
  if (login.toLowerCase() === creator) {
    return 'unique';
  }

  if (score < 200) {
    return 'common';
  }
  if (score < 700) {
    return 'rare';
  }
  if (score < 2500) {
    return 'epic';
  }
  if (score < 6000) {
    return 'legendary';
  }
  return 'mythic';
}

function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function pickCreature(login: string, rarity: Rarity): Creature {
  const pool = creaturesByRarity(rarity);
  if (pool.length === 0) {
    throw new Error(`Creature pool is empty for rarity '${rarity}'`);
  }

  // Consistent 2026 season key ensures identical cards across repeated lookups.
  const hash = fnv1a32(`${login.toLowerCase()}:2026`);
  const index = hash % pool.length;
  return pool[index];
}
