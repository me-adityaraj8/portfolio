// Pulls live problem-solving data. Run with: npm run sync:cp
// Codeforces and LeetCode come from their public APIs, and the Codolio totals from its public profile data.
// `days` holds how many submissions I made on each day I practised; the streaks and calendars are worked out from it.
import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import { leetcodeDays, perDay, topTopics } from '../src/lib/activity.ts';
import { codolioTotals } from '../src/lib/cp.ts';

const file = new URL('../src/data/cp.json', import.meta.url);
const data = JSON.parse(await readFile(file, 'utf8'));
const { codeforces: cfHandle, leetcode: lcUser } = data.handles;

/** Codeforces allows one call every two seconds. */
async function codeforces(call) {
  const { status, result, comment } = await (await fetch(`https://codeforces.com/api/${call}`)).json();
  if (status !== 'OK') throw new Error(comment);
  await wait(2000);
  return result;
}

async function leetcode(query, variables) {
  const res = await fetch('https://leetcode.com/graphql', { method: 'POST', headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com' }, body: JSON.stringify({ query, variables }) });
  const { data: found, errors } = await res.json();
  if (errors) throw new Error(errors[0].message);
  return found;
}

try {
  const [info] = await codeforces(`user.info?handles=${cfHandle}`);
  const history = await codeforces(`user.rating?handle=${cfHandle}`);
  const submissions = await codeforces(`user.status?handle=${cfHandle}`);
  // A rank only means something beside how many people it was out of.
  const best = history.reduce((a, c) => (c.rank < a.rank ? c : a));
  const field = await codeforces(`contest.ratingChanges?contestId=${best.contestId}`);
  data.codeforces = {
    rating: info.rating, maxRating: info.maxRating, rank: info.rank, maxRank: info.maxRank, contests: history.length,
    best: { contest: best.contestName, rank: best.rank, of: field.length },
    history: history.map((c) => ({ rating: c.newRating, contest: c.contestName, rank: c.rank, at: c.ratingUpdateTimeSeconds * 1000 })),
    days: perDay(submissions.map((s) => s.creationTimeSeconds)),
  };
  console.log(`codeforces: ${info.rating}, ${history.length} contests, ${Object.keys(data.codeforces.days).length} active days`);
} catch (e) { console.warn(`codeforces skipped: ${e.message}`); }

try {
  const d = await leetcode('query($u:String!){userContestRanking(username:$u){rating attendedContestsCount topPercentage} matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}} userCalendar{activeYears} tagProblemCounts{advanced{tagName problemsSolved} intermediate{tagName problemsSolved} fundamental{tagName problemsSolved}}}}', { u: lcUser });
  const { submitStatsGlobal, userCalendar, tagProblemCounts } = d.matchedUser;
  const solved = Object.fromEntries(submitStatsGlobal.acSubmissionNum.map((s) => [s.difficulty.toLowerCase(), s.count]));
  const years = await leetcode(`query($u:String!){matchedUser(username:$u){${userCalendar.activeYears.map((y) => `y${y}:userCalendar(year:${y}){submissionCalendar}`).join(' ')}}}`, { u: lcUser });
  data.leetcode = {
    rating: Math.floor(d.userContestRanking.rating), contests: d.userContestRanking.attendedContestsCount, top: d.userContestRanking.topPercentage, solved,
    topics: topTopics(tagProblemCounts, 10),
    days: leetcodeDays(Object.values(years.matchedUser).map((y) => y.submissionCalendar)),
  };
  console.log(`leetcode: ${data.leetcode.rating}, ${solved.all} solved, ${Object.keys(data.leetcode.days).length} active days`);
} catch (e) { console.warn(`leetcode skipped: ${e.message}`); }

try {
  const res = await (await fetch(`https://api.codolio.com/profile?userKey=${encodeURIComponent(data.handles.codolio)}`)).json();
  const totals = codolioTotals(res.data.platformProfiles.platformProfiles);
  data.codolio = { asOf: new Date().toISOString().slice(0, 10), ...totals };
  console.log(`codolio: ${totals.solved} solved, ${totals.activeDays} active days, best streak ${totals.maxStreak}`);
} catch (e) { console.warn(`codolio skipped: ${e.message}`); }

data.fetched = new Date().toISOString();
await writeFile(file, JSON.stringify(data, null, 2) + '\n');
