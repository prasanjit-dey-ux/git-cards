import type { Rarity } from '@/interfaces/card';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const TOP_PERCENT: Record<Rarity, string> = {
  common: 'Top 60%',
  rare: 'Top 25%',
  epic: 'Top 10%',
  legendary: 'Top 3%',
  mythic: 'Top 1%',
  unique: 'The Creator',
};

const COMPACT = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

// Day i of 2026 (i = 0 is Jan 1). Uses UTC so the result does not depend on the viewer's timezone.
function dateOf(index: number): Date {
  return new Date(Date.UTC(2026, 0, 1 + index));
}

export function monthlyTotals(days: number[]): number[] {
  const totals = new Array<number>(12).fill(0);
  days.forEach((count, index) => {
    totals[dateOf(index).getUTCMonth()] += count;
  });
  return totals;
}

export function bestMonth(days: number[]): string | null {
  const totals = monthlyTotals(days);
  let best = 0;
  totals.forEach((total, month) => {
    if (total > totals[best]) best = month;
  });
  return totals[best] > 0 ? MONTH_NAMES[best] : null;
}

export function bestWeekday(days: number[]): string | null {
  const totals = new Array<number>(7).fill(0);
  days.forEach((count, index) => {
    totals[dateOf(index).getUTCDay()] += count;
  });
  let best = 0;
  totals.forEach((total, day) => {
    if (total > totals[best]) best = day;
  });
  return totals[best] > 0 ? WEEKDAY_NAMES[best] : null;
}

export function topPercent(rarity: Rarity): string {
  return TOP_PERCENT[rarity];
}

export function compact(n: number): string {
  return COMPACT.format(n);
}
