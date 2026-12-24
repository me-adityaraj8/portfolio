// Pulls live problem-solving data. Run with: npm run sync:cp
// Codeforces and LeetCode come from their public APIs, and the Codolio totals from its public profile data.
// `days` holds how many submissions I made on each day I practised; the streaks and calendars are worked out from it.
import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import { leetcodeDays, perDay, topTopics } from '../src/lib/activity.ts';
import { codolioTotals } from '../src/lib/cp.ts';
import { update } from './update.mjs';

const file = new URL('../src/data/cp.json', import.meta.url);
const last = JSON.parse(await readFile(file, 'utf8'));
const { handles } = last;

async function json(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
  return res.json();
}

/** Codeforces allows one call every two seconds. */
async function codeforces(call) {
  const { result } = await json(`https://codeforces.com/api/${call}`);
  await wait(2000);
  return result;
}

async function leetcode(query) {
  const { data, errors } = await json('https://leetcode.com/graphql', { method: 'POST', headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' }, body: JSON.stringify({ query, variables: { u: handles.leetcode } }) });
  if (errors) throw new Error(errors[0].message);
  return data;
}

const practice = ({ days }) => ({ days: Object.keys(days).length, submissions: Object.values(days).reduce((a, b) => a + b, 0) });

const [cf, lc, codolio] = await Promise.all([
  update('codeforces', last.codeforces, async () => {
    const [info] = await codeforces(`user.info?handles=${handles.codeforces}`);
    const history = await codeforces(`user.rating?handle=${handles.codeforces}`);
    const submissions = await codeforces(`user.status?handle=${handles.codeforces}`);
    // A rank only means something beside how many people it was out of. That never changes, so it's only fetched for a new best.
    const best = history.reduce((a, c) => (c.rank < a.rank ? c : a));
    const same = best.contestName === last.codeforces.best.contest;
    const of = same ? last.codeforces.best.of : (await codeforces(`contest.ratingChanges?contestId=${best.contestId}`)).length;
    return {
      rating: info.rating, maxRating: info.maxRating, rank: info.rank, maxRank: info.maxRank, contests: history.length,
      best: { contest: best.contestName, rank: best.rank, of },
      history: history.map((c) => ({ rating: c.newRating, contest: c.contestName, rank: c.rank, at: c.ratingUpdateTimeSeconds * 1000 })),
      days: perDay(submissions.map((s) => s.creationTimeSeconds)),
    };
  }, (n) => ({ rating: n.rating, peak: n.maxRating, contests: n.contests, ...practice(n) })),

  update('leetcode', last.leetcode, async () => {
    const { userContestRanking: contest, matchedUser } = await leetcode('query($u:String!){userContestRanking(username:$u){rating attendedContestsCount topPercentage} matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}} userCalendar{activeYears} tagProblemCounts{advanced{tagName problemsSolved} intermediate{tagName problemsSolved} fundamental{tagName problemsSolved}}}}');
    if (!contest?.topPercentage) throw new Error('no contest ranking in the answer');
    const years = await leetcode(`query($u:String!){matchedUser(username:$u){${matchedUser.userCalendar.activeYears.map((y) => `y${y}:userCalendar(year:${y}){submissionCalendar}`).join(' ')}}}`);
    return {
      rating: Math.floor(contest.rating), contests: contest.attendedContestsCount, top: contest.topPercentage,
      solved: Object.fromEntries(matchedUser.submitStatsGlobal.acSubmissionNum.map((s) => [s.difficulty.toLowerCase(), s.count])),
      topics: topTopics(matchedUser.tagProblemCounts, 10),
      days: leetcodeDays(Object.values(years.matchedUser).map((y) => y.submissionCalendar)),
    };
  }, (n) => ({ rating: n.rating, contests: n.contests, solved: n.solved.all, ...practice(n) })),

  update('codolio', last.codolio, async () => {
    const { data } = await json(`https://api.codolio.com/profile?userKey=${encodeURIComponent(handles.codolio)}`);
    return codolioTotals(data.platformProfiles.platformProfiles);
  }, ({ solved, contests, activeDays, maxStreak }) => ({ solved, contests, 'active days': activeDays, 'day best streak': maxStreak })),
]);

await writeFile(file, JSON.stringify({ handles, codolio, codeforces: cf, leetcode: lc }, null, 2) + '\n');
