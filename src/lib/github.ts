import type { YearStats } from '@/interfaces/card';

const GITHUB_API = 'https://api.github.com';
const YEAR_RANGE = '2026-01-01..2026-12-31';
const GRAPHQL_FROM = '2026-01-01T00:00:00Z';
const GRAPHQL_TO = '2026-12-31T23:59:59Z';

const ENDPOINTS = {
  graphql: `${GITHUB_API}/graphql`,
  user: (login: string) => `${GITHUB_API}/users/${encodeURIComponent(login)}`,
  commits: (login: string) =>
    `${GITHUB_API}/search/commits?q=author:${encodeURIComponent(login)}+author-date:${YEAR_RANGE}+merge:false&per_page=1`,
  mergedPrs: (login: string) =>
    `${GITHUB_API}/search/issues?q=type:pr+author:${encodeURIComponent(login)}+is:merged+merged:${YEAR_RANGE}&per_page=1`,
  issues: (login: string) =>
    `${GITHUB_API}/search/issues?q=type:issue+author:${encodeURIComponent(login)}+created:${YEAR_RANGE}&per_page=1`,
  reviews: (login: string) =>
    `${GITHUB_API}/search/issues?q=type:pr+reviewed-by:${encodeURIComponent(login)}+-author:${encodeURIComponent(login)}+updated:${YEAR_RANGE}&per_page=1`,
} as const;

const GRAPHQL_QUERY = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login name avatarUrl
    contributionsCollection(from: $from, to: $to) {
      totalCommitContributions
      restrictedContributionsCount
      totalIssueContributions
      totalPullRequestReviewContributions
    }
    pullRequests(states: MERGED) { totalCount }
  }
}`;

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

interface GithubGraphQLResponse {
  data?: {
    user: {
      login: string;
      name: string | null;
      avatarUrl: string;
      contributionsCollection: {
        totalCommitContributions: number;
        restrictedContributionsCount: number;
        totalIssueContributions: number;
        totalPullRequestReviewContributions: number;
      };
      pullRequests: {
        totalCount: number;
      };
    } | null;
  };
  errors?: Array<{
    type?: string;
    message?: string;
  }>;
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

async function fetchYearGraphQL(login: string): Promise<FetchYearResult> {
  const headers = getHeaders();

  const graphqlFetchOptions: RequestInit = {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query: GRAPHQL_QUERY,
      variables: {
        login,
        from: GRAPHQL_FROM,
        to: GRAPHQL_TO,
      },
    }),
    cache: 'force-cache',
    next: { revalidate: 3600 },
  };

  const prsFetchOptions: RequestInit = {
    headers,
    cache: 'force-cache',
    next: { revalidate: 3600 },
  };

  let graphqlRes: Response;
  let prsRes: Response;

  try {
    [graphqlRes, prsRes] = await Promise.all([
      fetch(ENDPOINTS.graphql, graphqlFetchOptions),
      fetch(ENDPOINTS.mergedPrs(login), prsFetchOptions),
    ]);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Network failure reaching GitHub API';
    throw new GithubError('upstream', message);
  }

  if (graphqlRes.status === 403 || graphqlRes.status === 429 || prsRes.status === 403 || prsRes.status === 429) {
    throw new GithubError('rate_limited', 'GitHub API rate limit exceeded');
  }

  if (!graphqlRes.ok) {
    throw new GithubError('upstream', `GitHub API error: ${graphqlRes.status}`);
  }
  if (!prsRes.ok) {
    throw new GithubError('upstream', `GitHub API error: ${prsRes.status}`);
  }

  let graphqlData: GithubGraphQLResponse;
  let prsData: GithubSearchResponse;

  try {
    [graphqlData, prsData] = (await Promise.all([
      graphqlRes.json(),
      prsRes.json(),
    ])) as [GithubGraphQLResponse, GithubSearchResponse];
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to parse GitHub API response JSON';
    throw new GithubError('upstream', message);
  }

  if (graphqlData.errors?.some((e) => e.type === 'RATE_LIMITED')) {
    throw new GithubError('rate_limited', 'GitHub API rate limit exceeded');
  }

  if (graphqlData.data?.user === null) {
    throw new GithubError('not_found', `GitHub user '${login}' not found`);
  }

  if (graphqlData.errors && graphqlData.errors.length > 0) {
    const firstMessage = graphqlData.errors[0]?.message ?? 'GitHub GraphQL error';
    throw new GithubError('upstream', firstMessage);
  }

  const user = graphqlData.data?.user;
  if (!user) {
    throw new GithubError('not_found', `GitHub user '${login}' not found`);
  }

  // Private contributions count only when the user enabled showing them; it's the number GitHub's own graph shows.
  const commits =
    (user.contributionsCollection?.totalCommitContributions ?? 0) +
    (user.contributionsCollection?.restrictedContributionsCount ?? 0);
  const issues = user.contributionsCollection?.totalIssueContributions ?? 0;
  const reviews = user.contributionsCollection?.totalPullRequestReviewContributions ?? 0;
  const mergedPrs = prsData.total_count ?? 0;

  return {
    user: {
      login: user.login,
      name: user.name ?? null,
      avatarUrl: user.avatarUrl,
    },
    stats: {
      commits,
      mergedPrs,
      issues,
      reviews,
    },
  };
}

async function fetchYearRest(login: string): Promise<FetchYearResult> {
  // Stats move slowly across a calendar year, and caching saves the 10 req/min unauth search limit.
  const fetchOptions: RequestInit = {
    headers: getHeaders(),
    cache: 'force-cache',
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

  // REST search/commits counts a commit once per fork in which it exists, inflating counts
  // for prolific contributors (e.g. torvalds returns >1M commits).
  // Setting GITHUB_TOKEN enables GitHub GraphQL for exact contribution counts.
  // Without a token, we filter merge commits via `merge:false` and cap commits at 20,000.
  const commits = Math.min(commitsData.total_count ?? 0, 20000);

  return {
    user: {
      login: userData.login,
      name: userData.name ?? null,
      avatarUrl: userData.avatar_url,
    },
    stats: {
      commits,
      mergedPrs: prsData.total_count ?? 0,
      issues: issuesData.total_count ?? 0,
      reviews: reviewsData.total_count ?? 0,
    },
  };
}

export async function fetchYear(login: string): Promise<FetchYearResult> {
  if (process.env.GITHUB_TOKEN) {
    return fetchYearGraphQL(login);
  }
  return fetchYearRest(login);
}
