import { NextResponse } from 'next/server';
import type { CardError, PulledCard } from '@/interfaces/card';
import { fetchYear, GithubError } from '@/lib/github';
import { pickCreature, rarityFor, scoreOf } from '@/lib/score';

const HANDLE_REGEX = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export async function GET(request: Request): Promise<NextResponse<PulledCard | CardError>> {
  const { searchParams } = new URL(request.url);
  const user = searchParams.get('user');

  if (!user || !HANDLE_REGEX.test(user)) {
    return NextResponse.json<CardError>(
      {
        error: 'invalid_handle',
        message: 'Invalid GitHub username handle',
      },
      { status: 400 }
    );
  }

  try {
    const { user: githubUser, stats } = await fetchYear(user);
    const score = scoreOf(stats);
    const rarity = rarityFor(score, githubUser.login);
    const creature = pickCreature(githubUser.login, rarity);

    const card: PulledCard = {
      login: githubUser.login,
      name: githubUser.name,
      avatarUrl: githubUser.avatarUrl,
      year: 2026,
      stats,
      score,
      rarity,
      creature,
    };

    return NextResponse.json<PulledCard>(card);
  } catch (err) {
    if (err instanceof GithubError) {
      const status = err.code === 'not_found' ? 404 : err.code === 'rate_limited' ? 429 : 502;
      return NextResponse.json<CardError>(
        {
          error: err.code,
          message: err.message,
        },
        { status }
      );
    }

    return NextResponse.json<CardError>(
      {
        error: 'upstream',
        message: 'Unexpected upstream error occurred',
      },
      { status: 502 }
    );
  }
}
