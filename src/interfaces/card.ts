export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'unique';

export interface Creature {
  id: string;
  name: string;
  rarity: Rarity;
  image: string;
}

export interface YearStats {
  // Headline total: GitHub's own contribution graph count for the year.
  contributions: number;
  commits: number;
  mergedPrs: number;
  issues: number;
  reviews: number;
  activeDays: number;
  longestStreak: number;
  // Contribution count for each day of the year, in order (365 entries; future days are 0).
  days: number[];
  // Total stars across the user's own non-fork public repos.
  stars?: number;
  // Top languages by code size across own non-fork repos, percent sums to ~100, max 5 entries.
  languages?: Array<{ name: string; color: string; percent: number }>;
}

export interface PulledCard {
  login: string;
  name: string | null;
  avatarUrl: string;
  year: number;
  stats: YearStats;
  score: number;
  rarity: Rarity;
  creature: Creature;
}

export type CardErrorCode = 'not_found' | 'rate_limited' | 'invalid_handle' | 'upstream';

export interface CardError {
  error: CardErrorCode;
  message: string;
}
