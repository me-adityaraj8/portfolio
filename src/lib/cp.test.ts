import { describe, expect, test } from 'vitest';
import { cfRank, codolioTotals, oldest, sparkline, topPercent } from './cp';

describe('sparkline', () => {
  test('lowest rating sits on the bottom edge and highest on the top', () => {
    const { points } = sparkline([1000, 1500, 1200], 100, 40);
    expect(points).toEqual([[0, 40], [50, 0], [100, 24]]);
  });

  test('a single contest draws a flat line through the middle', () => {
    expect(sparkline([1398], 100, 40).points).toEqual([[0, 20], [100, 20]]);
  });

  test('writes the points as SVG path data', () => {
    expect(sparkline([1000, 2000], 10, 10).d).toBe('M0 10L10 0');
  });
});

describe('cfRank', () => {
  test.each([
    [1000, 'Newbie'], [1200, 'Pupil'], [1398, 'Pupil'], [1400, 'Specialist'], [1407, 'Specialist'], [1600, 'Expert'], [1900, 'Candidate Master'],
  ])('%i is %s', (rating, title) => {
    expect(cfRank(rating).title).toBe(title);
  });
});

describe('codolioTotals', () => {
  // Codolio keys its calendars by the Unix time of each UTC midnight.
  const day = (iso: string) => String(Date.parse(iso) / 1000);
  const site = (solved: number, contests: number, calendar: Record<string, number>) => ({
    totalQuestionStats: { totalQuestionCounts: solved },
    contestActivityStats: { contestActivityList: Array.from({ length: contests }, () => ({})) },
    dailyActivityStatsResponse: { submissionCalendar: calendar },
  });

  test('adds up problems and rated contests across sites', () => {
    expect(codolioTotals([site(255, 7, {}), site(413, 33, {})])).toMatchObject({ solved: 668, contests: 40 });
  });
  test('counts a day once when more than one site had submissions on it', () => {
    const lc = site(0, 0, { [day('2026-12-01')]: 3, [day('2026-12-02')]: 1 });
    const cf = site(0, 0, { [day('2026-12-02')]: 2 });
    expect(codolioTotals([lc, cf]).activeDays).toBe(2);
  });
  test('ignores days with no submissions', () => {
    expect(codolioTotals([site(0, 0, { [day('2026-12-01')]: 0, [day('2026-12-02')]: 4 })]).activeDays).toBe(1);
  });
  test('a streak carries on from one site to another, and a missed day ends it', () => {
    const lc = site(0, 0, { [day('2026-12-01')]: 1, [day('2026-12-03')]: 1, [day('2026-12-06')]: 1 });
    const cf = site(0, 0, { [day('2026-12-02')]: 1, [day('2026-12-07')]: 1 });
    expect(codolioTotals([lc, cf]).maxStreak).toBe(3);
  });
  test('copes with a site that sends nothing back', () => {
    expect(codolioTotals([{}])).toEqual({ solved: 0, contests: 0, activeDays: 0, maxStreak: 0 });
  });
});

describe('topPercent', () => {
  test('rounds up, so a finish is never made to sound better than it was', () => {
    expect(topPercent(1619, 12620)).toBe(13);
    expect(topPercent(500, 1000)).toBe(50);
    expect(topPercent(1, 20000)).toBe(1);
  });
});

describe('oldest', () => {
  test('dates a set of numbers by the one fetched longest ago', () => {
    expect(oldest({ asOf: '2026-12-25' }, { asOf: '2026-12-22' }, { asOf: '2026-12-24' })).toBe('2026-12-22');
  });
});
