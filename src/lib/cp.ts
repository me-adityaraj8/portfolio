import { longestRun } from './activity.ts';

/** Fits a rating history into a w × h box: lowest on the bottom edge, highest on the top. */
export function sparkline(ratings: number[], w: number, h: number) {
  const series = ratings.length === 1 ? [ratings[0], ratings[0]] : ratings;
  const lo = Math.min(...series), hi = Math.max(...series);
  const points = series.map((r, i) => [
    Math.round(((i / (series.length - 1)) * w) * 10) / 10,
    hi === lo ? h / 2 : Math.round((h - ((r - lo) / (hi - lo)) * h) * 10) / 10,
  ]);
  return { points, d: points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('') };
}

/** Codeforces titles and their official colours. */
const RANKS: Array<[number, string, string]> = [
  [3000, 'Legendary Grandmaster', '#ff0000'], [2600, 'International Grandmaster', '#ff0000'], [2400, 'Grandmaster', '#ff0000'],
  [2300, 'International Master', '#ff8c00'], [2100, 'Master', '#ff8c00'], [1900, 'Candidate Master', '#aa00aa'],
  [1600, 'Expert', '#0000ff'], [1400, 'Specialist', '#03a89e'], [1200, 'Pupil', '#008000'], [-Infinity, 'Newbie', '#808080'],
];
export function cfRank(rating: number) {
  const [, title, color] = RANKS.find(([min]) => rating >= min)!;
  return { title, color };
}

/** Where a rank came in its field: 1,619th of 12,620 is in the top 13%. */
export function topPercent(rank: number, of: number) {
  return Math.ceil((rank / of) * 100);
}

/** One site in Codolio's public profile data (only the parts used here). */
interface CodolioSite {
  totalQuestionStats?: { totalQuestionCounts?: number };
  contestActivityStats?: { contestActivityList?: unknown[] };
  dailyActivityStatsResponse?: { submissionCalendar?: Record<string, number> };
}

/**
 * Codolio's headline totals, worked out from its per-site data the way its profile page does:
 * a day counts once however many sites had submissions on it, and a streak can run across sites.
 */
export function codolioTotals(sites: CodolioSite[]) {
  const days = new Set<string>();
  let solved = 0, contests = 0;
  for (const s of sites) {
    solved += s.totalQuestionStats?.totalQuestionCounts ?? 0;
    contests += s.contestActivityStats?.contestActivityList?.length ?? 0;
    for (const [at, n] of Object.entries(s.dailyActivityStatsResponse?.submissionCalendar ?? {})) {
      if (n > 0) days.add(new Date(Number(at) * 1000).toISOString().slice(0, 10));
    }
  }
  return { solved, contests, activeDays: days.size, maxStreak: longestRun(days).days };
}

/** The day a set of numbers is good up to: when the one fetched longest ago came in. */
export function oldest(...sources: Array<{ asOf: string }>) {
  return sources.map((s) => s.asOf).sort()[0];
}
