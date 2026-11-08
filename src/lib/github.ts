import type { YearStats } from '@/interfaces/card';

const GITHUB_API = 'https://api.github.com';
const YEAR_RANGE = '2026-01-01..2026-12-31';

const ENDPOINTS = {
  user: (login: string) => `${GITHUB_API}/users/${encodeURIComponent(login)}`,
  commits: (login: string) =>
    `${GITHUB_API}/search/commits?q=author:${encodeURIComponent(login)}+author-date:${YEAR_RANGE}&per_page=1`,
  mergedPrs: (login: string) =>
    `${GITHUB_API}/search/issues?q=type:pr+author:${encodeURIComponent(login)}+is:merged+merged:${YEAR_RANGE}&per_page=1`,
  issues: (login: string) =>
    `${GITHUB_API}/search/issues?q=type:issue+author:${encodeURIComponent(login)}+created:${YEAR_RANGE}&per_page=1`,
  reviews: (login: string) =>
    `${GITHUB_API}/search/issues?q=type:pr+reviewed-by:${encodeURIComponent(login)}+-author:${encodeURIComponent(login)}+updated:${YEAR_RANGE}&per_page=1`,
} as const;

export type GithubErrorCode = 'not_found' | 'rate_limited' | 'upstream';

export class GithubError extends Error {
  readonly code: GithubErrorCode;

  constructor(code: GithubErrorCode, message: string) {
    super(message);
    this.name = 'GithubError';
    this.code = code;
  }
}

interface GithubUserResponse {
  login: string;
  name: string | null;
  avatar_url: string;
}

interface GithubSearchResponse {
  total_count: number;
}

export interface GithubUserData {
  login: string;
  name: string | null;
  avatarUrl: string;
}

export interface FetchYearResult {
  user: GithubUserData;
  stats: YearStats;
}

function getHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'commit-creatures',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

export async function fetchYear(login: string): Promise<FetchYearResult> {
  // Stats move slowly across a calendar year, and caching saves the 10 req/min unauth search limit.
  const fetchOptions: RequestInit = {
    headers: getHeaders(),
    next: { revalidate: 3600 },
  };

  let userRes: Response;
  let commitsRes: Response;
  let prsRes: Response;
  let issuesRes: Response;
  let reviewsRes: Response;

  try {
    [userRes, commitsRes, prsRes, issuesRes, reviewsRes] = await Promise.all([
      fetch(ENDPOINTS.user(login), fetchOptions),
      fetch(ENDPOINTS.commits(login), fetchOptions),
      fetch(ENDPOINTS.mergedPrs(login), fetchOptions),
      fetch(ENDPOINTS.issues(login), fetchOptions),
      fetch(ENDPOINTS.reviews(login), fetchOptions),
    ]);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network failure reaching GitHub API';
    throw new GithubError('upstream', message);
  }

  if (userRes.status === 404) {
    throw new GithubError('not_found', `GitHub user '${login}' not found`);
  }

  const responses = [userRes, commitsRes, prsRes, issuesRes, reviewsRes];
  for (const res of responses) {
    if (res.status === 403 || res.status === 429) {
      throw new GithubError('rate_limited', 'GitHub API rate limit exceeded');
    }
    if (!res.ok) {
      throw new GithubError('upstream', `GitHub API error: ${res.status}`);
    }
  }

  let userData: GithubUserResponse;
  let commitsData: GithubSearchResponse;
  let prsData: GithubSearchResponse;
  let issuesData: GithubSearchResponse;
  let reviewsData: GithubSearchResponse;

  try {
    [userData, commitsData, prsData, issuesData, reviewsData] = (await Promise.all([
      userRes.json(),
      commitsRes.json(),
      prsRes.json(),
      issuesRes.json(),
      reviewsRes.json(),
    ])) as [
      GithubUserResponse,
      GithubSearchResponse,
      GithubSearchResponse,
      GithubSearchResponse,
      GithubSearchResponse,
    ];
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to parse GitHub API response JSON';
    throw new GithubError('upstream', message);
  }

  return {
    user: {
      login: userData.login,
      name: userData.name ?? null,
      avatarUrl: userData.avatar_url,
    },
    stats: {
      commits: commitsData.total_count ?? 0,
      mergedPrs: prsData.total_count ?? 0,
      issues: issuesData.total_count ?? 0,
      reviews: reviewsData.total_count ?? 0,
    },
  };
}
