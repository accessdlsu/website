export const awardsSql = `SELECT substr(s.id, 1, 8) AS token, s.email, c.points, c.badge,
  coalesce(s.reviewed_at, s.submitted_at) AS awarded
  FROM challenge_submissions s JOIN challenges c ON c.id = s.challenge_id
  WHERE s.status = 'approved' ORDER BY awarded, s.id`;

export type Award = { token: string; email: string; points: number; badge: string; awarded: string };

function season(time: number) {
  const manila = new Date(time + 8 * 3600000);
  return manila.getUTCFullYear() - Number(manila.getUTCMonth() < 8);
}

export function rankings(awards: Award[], viewer: string | null | undefined, avatars: number, now = Date.now()) {
  const year = season(now);
  const identities = new Map<string, string>();
  type Player = { name: string; avatar: number; mine: boolean; points: number; badges: string[]; reached: string };
  const boards = new Map<number, Map<string, Player>>();
  for (const award of awards) {
    const email = award.email.toLowerCase();
    const token = identities.get(email) ?? award.token;
    identities.set(email, token);
    const ay = season(Date.parse(award.awarded.replace(" ", "T") + "Z"));
    for (const key of [ay, 0]) {
      const board = boards.get(key) ?? new Map<string, Player>();
      boards.set(key, board);
      const player = board.get(email) ?? {
        name: "Ace " + token.toUpperCase(), avatar: parseInt(token, 16) % avatars,
        mine: viewer?.toLowerCase() === email, points: 0, badges: [] as string[], reached: "",
      };
      player.points += award.points;
      player.badges.push(award.badge);
      player.reached = award.awarded;
      board.set(email, player);
    }
  }
  function ranked(key: number) {
    return Array.from(boards.get(key)?.values() ?? [])
      .sort((a,b) => b.points - a.points || a.reached.localeCompare(b.reached) || a.name.localeCompare(b.name))
      .map(({ name, avatar, mine, points, badges }, i) => ({ name, avatar, mine, points, badges, rank: i + 1 }));
  }
  const history = Array.from(boards.keys()).filter(k => k > 0 && k < year)
    .sort((a,b) => b-a).map(k => ({ year: k, ...ranked(k)[0] }));
  return { year, current: ranked(year), lifetime: ranked(0), history };
}
