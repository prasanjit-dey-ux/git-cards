export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'unique';

export interface Creature {
  id: string;
  name: string;
  rarity: Rarity;
  image: string;
}

export interface YearStats {
  commits: number;
  mergedPrs: number;
  issues: number;
  reviews: number;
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
