import type { PulledCard } from '@/interfaces/card';
import { fetchYear } from '@/lib/github';
import { pickCreature, rarityFor, scoreOf } from '@/lib/score';

export const HANDLE_REGEX = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

// Builds the 2026 season card for a GitHub handle. Throws GithubError on failure.
export async function getCard(login: string): Promise<PulledCard> {
  const { user: githubUser, stats } = await fetchYear(login);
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

  return card;
}
