/**
 * The last year on GitHub, Codeforces and LeetCode, all on GitHub's calendar.
 * New days come in with `npm run sync:contrib` and `npm run sync:cp`; everything here is worked out from them.
 */
import { longestRun, monthLabels, onCalendar } from '../lib/activity';
import { profileLinks } from '../lib/seo';
import contrib from './contrib.json';
import cp from './cp.json';
import { site } from './site';

const dates = contrib.days.map((d) => d.date);
const pushes = Object.fromEntries(contrib.days.filter((d) => d.count > 0).map((d) => [d.date, d.count]));
const [codeforces, leetcode] = profileLinks(cp.handles);

/**
 * One site's year. `steps` are the counts that earn each of its four shades, picked from how my own days there are spread.
 * The streak is the longest in the data, as on the site's own profile page, even if it began before this calendar does.
 */
function calendar(id: string, name: string, href: string, unit: string, counts: Record<string, number>, steps: number[]) {
  const days = onCalendar(dates, counts, steps);
  return { id, name, icon: `si${name[0]}${name.slice(1).toLowerCase()}`, href, unit, steps, days, total: days.reduce((n, d) => n + d.count, 0), streak: longestRun(Object.keys(counts)) };
}

export const calendars = [
  calendar('github', 'GitHub', site.github, 'contribution', pushes, [1, 3, 8, 20]),
  calendar('codeforces', 'Codeforces', codeforces, 'submission', cp.codeforces.days, [1, 2, 3, 5]),
  calendar('leetcode', 'LeetCode', leetcode, 'submission', cp.leetcode.days, [1, 2, 4, 8]),
];

/** All three at once: a day counts when there was something on any of them. */
const active = new Set([pushes, cp.codeforces.days, cp.leetcode.days].flatMap((days) => Object.keys(days)));
export const together = { streak: longestRun(active), lastYear: dates.slice(-365).filter((d) => active.has(d)).length };

/** The calendars' shared shape: how many weeks across, the row of the first day, and where each month's name goes. */
export const firstRow = new Date(dates[0]).getUTCDay() + 1;
export const weeks = Math.ceil((dates.length + firstRow - 1) / 7);
export const months = monthLabels(dates);
