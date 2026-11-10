import { NextResponse } from 'next/server';
import type { CardError, PulledCard } from '@/interfaces/card';
import { getCard, HANDLE_REGEX } from '@/lib/card';
import { GithubError } from '@/lib/github';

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
    const card = await getCard(user);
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
