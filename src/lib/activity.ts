/** Days of activity on GitHub, Codeforces and LeetCode. Every date is a UTC day, written YYYY-MM-DD. */
import type { Day } from './live.ts';

const DAY = 86_400_000;
const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** A date as "26 Aug 2026". */
export function dayLabel(date: string, year = true) {
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: year ? 'numeric' : undefined, timeZone: 'UTC' });
}

/** A run of days as "6 Jun to 26 Aug 2026". */
export function rangeLabel({ from, to }: { from: string; to: string }) {
  return `${dayLabel(from, from.slice(0, 4) !== to.slice(0, 4))} to ${dayLabel(to)}`;
}

/** The longest run of days in a row. Dates can come in any order, and more than once. */
export function longestRun(dates: Iterable<string>) {
  let best = { days: 0, from: '', to: '' };
  let run = best;
  for (const d of [...new Set(dates)].sort()) {
    const next = run.days > 0 && Date.parse(d) - Date.parse(run.to) === DAY;
    run = next ? { days: run.days + 1, from: run.from, to: d } : { days: 1, from: d, to: d };
    if (run.days > best.days) best = run;
  }
  return best;
}

/** How many times something happened on each day, from its Unix times in seconds. */
export function perDay(seconds: number[]) {
  const out: Record<string, number> = {};
  for (const s of [...seconds].sort((a, b) => a - b)) out[isoDay(s * 1000)] = (out[isoDay(s * 1000)] ?? 0) + 1;
  return out;
}

/** LeetCode keeps one calendar a year, each a JSON string of midnight in Unix seconds to submissions that day. */
export function leetcodeDays(calendars: string[]) {
  const all = calendars.flatMap((c) => Object.entries(JSON.parse(c) as Record<string, number>));
  return Object.fromEntries(all.filter(([, n]) => n > 0).map(([at, n]) => [isoDay(Number(at) * 1000), n] as const).sort(([a], [b]) => a.localeCompare(b)));
}

/**
 * Counts laid over a calendar's dates, each with a shade from 0 to 4. `steps` is how many it takes to reach each shade,
 * because a big day differs by site: twenty commits come quicker than five hard problems.
 */
export function onCalendar(dates: string[], counts: Record<string, number>, steps: number[]): Day[] {
  return dates.map((date) => {
    const count = counts[date] ?? 0;
    return { date, level: steps.filter((step) => count >= step).length, count };
  });
}

/** Month names for a calendar with a column a week, Sunday first. One that would run into the next, or off the edge, is left out. */
export function monthLabels(dates: string[]) {
  const offset = new Date(dates[0]).getUTCDay();
  const weeks = Math.ceil((dates.length + offset) / 7);
  const starts = dates.flatMap((d, i) => (i === 0 || d.endsWith('-01')
    ? [{ col: Math.floor((i + offset) / 7) + 1, label: new Date(d).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }) }]
    : []));
  return starts.filter((m, i) => (starts[i + 1]?.col ?? weeks + 1) - m.col > 1);
}

/** LeetCode's own tag names, where a plainer one reads better. */
const PLAIN: Record<string, string> = { Array: 'Arrays', String: 'Strings', 'Hash Table': 'Hash maps and sets', Tree: 'Trees', 'Binary Tree': 'Binary trees' };

/** The tags solved most, from the three groups LeetCode sorts them into. */
export function topTopics(groups: Record<string, Array<{ tagName: string; problemsSolved: number }>>, n: number) {
  return Object.values(groups).flat()
    .sort((a, b) => b.problemsSolved - a.problemsSolved).slice(0, n)
    .map((t): [string, number] => [PLAIN[t.tagName] ?? t.tagName[0] + t.tagName.slice(1).toLowerCase(), t.problemsSolved]);
}
