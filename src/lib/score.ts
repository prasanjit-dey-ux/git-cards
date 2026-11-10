import type { Creature, Rarity, YearStats } from '@/interfaces/card';
import { creaturesByRarity } from '@/lib/catalog';

// Contributions already include commits, PRs, issues and reviews as GitHub counts them,
// so they are the base. Merged PRs, reviews and the longest streak add on top.
export function scoreOf(stats: YearStats): number {
  return stats.contributions + 3 * stats.mergedPrs + 2 * stats.reviews + stats.longestStreak;
}

export function rarityFor(score: number, login: string): Rarity {
  const creator = process.env.CREATOR_HANDLE?.toLowerCase();
  // Unique is a 1/1 reserved for the project creator, never earned.
  if (creator && login.toLowerCase() === creator) {
    return 'unique';
  }

  if (score < 150) {
    return 'common';
  }
  if (score < 500) {
    return 'rare';
  }
  if (score < 1200) {
    return 'epic';
  }
  if (score < 3000) {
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
