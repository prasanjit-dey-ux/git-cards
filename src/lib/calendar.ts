// Reads the year's contribution graph from GitHub's public profile page.
//
// This is the same number GitHub shows on the profile ("1910 contributions in 2026"). The REST
// search API only sees public default-branch commits it can attribute to the user, so it
// undercounts. The graph counts everything GitHub counts, so we use it as the headline total.

const YEAR = 2026;
const DAY_COUNT = 365;
const USER_AGENT = 'commit-creatures';

export type GithubErrorCode = 'not_found' | 'rate_limited' | 'upstream';

export class GithubError extends Error {
  readonly code: GithubErrorCode;

  constructor(code: GithubErrorCode, message: string) {
    super(message);
    this.name = 'GithubError';
    this.code = code;
  }
}

export interface CalendarStats {
  total: number;
  activeDays: number;
  longestStreak: number;
  bestDay: { date: string | null; count: number };
  // One count per day of YEAR, in order. Days after today are 0.
  days: number[];
}

const TD_RE = /<td\b[^>]*>/g;
const DATA_DATE_RE = /\sdata-date="(\d{4}-\d{2}-\d{2})"/;
const ID_RE = /\sid="([^"]+)"/;
const TOOLTIP_RE = /<tool-tip\b[^>]*\sfor="([^"]+)"[^>]*>([^<]*)/g;
const COUNT_RE = /^\s*(No|\d[\d,]*)\s+contributions?\b/i;

function isoDay(index: number): string {
  return new Date(Date.UTC(YEAR, 0, 1 + index)).toISOString().slice(0, 10);
}

function parseCalendarHtml(html: string, todayIso: string): number[] {
  // Each day's cell is labelled by a tool-tip whose `for` points at the cell id,
  // e.g. "7 contributions on January 11th." or "No contributions on January 12th.".
  const countByCellId = new Map<string, number>();
  for (const m of html.matchAll(TOOLTIP_RE)) {
    const count = COUNT_RE.exec(m[2]);
    if (!count) {
      continue;
    }
    countByCellId.set(m[1], count[1].toLowerCase() === 'no' ? 0 : Number(count[1].replace(/,/g, '')));
  }

  const counts = new Map<string, number>();
  for (const m of html.matchAll(TD_RE)) {
    const date = DATA_DATE_RE.exec(m[0])?.[1];
    if (!date || !date.startsWith(`${YEAR}-`) || date > todayIso) {
      continue;
    }
    const id = ID_RE.exec(m[0])?.[1];
    const count = id === undefined ? undefined : countByCellId.get(id);
    if (count === undefined) {
      throw new GithubError('upstream', `Contribution count missing for ${date}`);
    }
    counts.set(date, count);
  }

  if (counts.size === 0) {
    throw new GithubError('upstream', 'Contribution calendar markup not found');
  }

  const days: number[] = [];
  for (let i = 0; i < DAY_COUNT; i++) {
    days.push(counts.get(isoDay(i)) ?? 0);
  }
  return days;
}

function summarize(days: number[]): CalendarStats {
  let total = 0;
  let activeDays = 0;
  let longestStreak = 0;
  let run = 0;
  let bestDay: CalendarStats['bestDay'] = { date: null, count: 0 };

  days.forEach((count, i) => {
    total += count;
    if (count > 0) {
      activeDays++;
      run++;
      longestStreak = Math.max(longestStreak, run);
    } else {
      run = 0;
    }
    if (count > bestDay.count) {
      bestDay = { date: isoDay(i), count };
    }
  });

  return { total, activeDays, longestStreak, bestDay, days };
}

export async function fetchCalendar(login: string): Promise<CalendarStats> {
  const url = `https://github.com/users/${encodeURIComponent(login)}/contributions?from=${YEAR}-01-01&to=${YEAR}-12-31`;

  let res: Response;
  try {
    res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT },
      next: { revalidate: 3600 },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network failure reaching GitHub contributions';
    throw new GithubError('upstream', message);
  }

  if (res.status === 404) {
    throw new GithubError('not_found', `GitHub user '${login}' not found`);
  }
  if (res.status === 403 || res.status === 429) {
    throw new GithubError('rate_limited', 'GitHub contributions rate limit exceeded');
  }
  if (!res.ok) {
    throw new GithubError('upstream', `GitHub contributions error: ${res.status}`);
  }

  let html: string;
  try {
    html = await res.text();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to read GitHub contributions page';
    throw new GithubError('upstream', message);
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  return summarize(parseCalendarHtml(html, todayIso));
}
