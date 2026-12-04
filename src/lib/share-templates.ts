// Share image templates. Positions come from assets/share-placement.json (the designer's file),
// in pixels at each background's native size. Text x is the horizontal centre; rarity and stat
// labels use y as the baseline, the name and stat values use y as the vertical centre.

import type { YearStats } from '@/interfaces/card';
import { bestMonth, bestWeekday } from '@/lib/wrapped';

export type TemplateId = 'classic' | 'eclipse' | 'relic' | 'ascension';
export type StatKey = 'contributions' | 'mergedPrs' | 'dayStreak' | 'activeDays' | 'bestMonth' | 'bestDay';

export interface ShareTemplate {
  id: TemplateId;
  label: string;
  background: string; // full-size background, in /public
  thumb: string;
  width: number;
  height: number;
  card: { x: number; y: number; width: number; height: number };
  footerY: number; // vertical centre of the site / @login line
  rarity: { x: number; y: number; fontSize: number; tracking: number };
  name: { x: number; y: number; maxWidth: number; fontSize: number };
  stats: {
    labelFontSize: number;
    valueFontSize: number;
    items: Array<{ key: StatKey; x: number; labelY: number; valueY: number }>;
  };
}

const grid = (xs: [number, number, number], rows: [[number, number], [number, number]]): ShareTemplate['stats']['items'] => {
  const keys: StatKey[] = ['contributions', 'mergedPrs', 'dayStreak', 'activeDays', 'bestMonth', 'bestDay'];
  return keys.map((key, i) => ({ key, x: xs[i % 3], labelY: rows[Math.floor(i / 3)][0], valueY: rows[Math.floor(i / 3)][1] }));
};

export const SHARE_TEMPLATES: ShareTemplate[] = [
  {
    id: 'classic',
    label: 'Classic',
    background: '/share/classic.jpg',
    thumb: '/share/classic-thumb.jpg',
    width: 1600,
    height: 900,
    footerY: 828,
    card: { x: 163, y: 97, width: 470, height: 705 },
    rarity: { x: 1074, y: 292, fontSize: 20, tracking: 5 },
    name: { x: 1074, y: 367, maxWidth: 680, fontSize: 78 },
    stats: { labelFontSize: 17, valueFontSize: 37, items: grid([850, 1074, 1298], [[500, 536], [608, 644]]) },
  },
  {
    id: 'eclipse',
    label: 'Eclipse',
    background: '/share/eclipse.jpg',
    thumb: '/share/eclipse-thumb.jpg',
    width: 1600,
    height: 900,
    footerY: 828,
    card: { x: 973, y: 87, width: 484, height: 726 },
    rarity: { x: 528, y: 292, fontSize: 20, tracking: 5 },
    name: { x: 528, y: 367, maxWidth: 690, fontSize: 78 },
    stats: { labelFontSize: 17, valueFontSize: 37, items: grid([303, 528, 753], [[500, 536], [608, 644]]) },
  },
  {
    id: 'relic',
    label: 'Relic',
    background: '/share/relic.jpg',
    thumb: '/share/relic-thumb.jpg',
    width: 1080,
    height: 1080,
    footerY: 1018,
    card: { x: 347, y: 189, width: 386, height: 579 },
    rarity: { x: 540, y: 91, fontSize: 20, tracking: 5 },
    name: { x: 540, y: 144, maxWidth: 850, fontSize: 60 },
    stats: { labelFontSize: 16, valueFontSize: 34, items: grid([268, 540, 812], [[852, 886], [938, 972]]) },
  },
  {
    id: 'ascension',
    label: 'Ascension',
    background: '/share/ascension.jpg',
    thumb: '/share/ascension-thumb.jpg',
    width: 1080,
    height: 1350,
    footerY: 1290,
    card: { x: 270, y: 77, width: 540, height: 810 },
    rarity: { x: 540, y: 954, fontSize: 20, tracking: 5 },
    name: { x: 540, y: 1023, maxWidth: 890, fontSize: 72 },
    stats: { labelFontSize: 16, valueFontSize: 34, items: grid([300, 540, 780], [[1123, 1157], [1211, 1245]]) },
  },
];

export const DEFAULT_TEMPLATE: TemplateId = 'classic';

export function templateById(id: string | undefined): ShareTemplate | undefined {
  return SHARE_TEMPLATES.find((t) => t.id === id);
}

// Sleeve window as fractions of the card box (matches the reveal's CardFront inset).
export const SLEEVE_WINDOW = { left: 0.087, right: 0.087, top: 0.071, bottom: 0.088 };

export const STAT_LABELS: Record<StatKey, string> = {
  contributions: 'Contributions',
  mergedPrs: 'Merged PRs',
  dayStreak: 'Day streak',
  activeDays: 'Active days',
  bestMonth: 'Best month',
  bestDay: 'Best day',
};

export const SHARE_COLORS = {
  silver: '#d9e2ee',
  mist: '#8a98ad',
  rarity: {
    common: '#b58a5a',
    rare: '#7fd6c2',
    epic: '#b07cf0',
    legendary: '#f0c45a',
    mythic: '#ff5f7a',
    unique: '#c9b8ff',
  },
} as const;

// Footer line: site on the left, @login on the right, vertically centred on y.
export const SHARE_FOOTER = { site: 'git.prasanjitdey.com', padX: 76, fontSize: 20, tracking: 1 };
// Public URL of a card's share page for a template.
// Public URL of a card's share page for a template; the classic one is the plain card URL.
export function sharePath(login: string, id: TemplateId): string {
  // Always include the template so every share link is distinct (and never hits a stale X preview cache).
  return `/u/${encodeURIComponent(login)}/t/${id}`;
}

export function statValues(stats: YearStats): Record<StatKey, string> {
  const n = (v: number) => v.toLocaleString('en-US');
  return {
    contributions: n(stats.contributions),
    mergedPrs: n(stats.mergedPrs),
    dayStreak: n(stats.longestStreak),
    activeDays: n(stats.activeDays),
    bestMonth: bestMonth(stats.days) ?? '—',
    bestDay: bestWeekday(stats.days) ?? '—',
  };
}
