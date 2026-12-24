import { describe, expect, test } from 'vitest';
import { dayLabel, leetcodeDays, longestRun, monthLabels, onCalendar, perDay, rangeLabel, topTopics } from './activity';

const at = (iso: string) => Date.parse(iso) / 1000;
/** Every date from one day to another, both included. */
const span = (from: string, to: string) => {
  const out: string[] = [];
  for (let t = Date.parse(from); t <= Date.parse(to); t += 86_400_000) out.push(new Date(t).toISOString().slice(0, 10));
  return out;
};

describe('longestRun', () => {
  test('finds the longest run of days in a row, whatever order they come in', () => {
    expect(longestRun(['2026-01-05', '2026-01-02', '2026-01-01', '2026-01-03'])).toEqual({ days: 3, from: '2026-01-01', to: '2026-01-03' });
  });
  test('carries on over the end of a month and of a year', () => {
    expect(longestRun(['2025-12-31', '2026-01-01', '2026-02-27', '2026-02-28', '2026-03-01'])).toEqual({ days: 3, from: '2026-02-27', to: '2026-03-01' });
  });
  test('counts a day once however often it is listed', () => {
    expect(longestRun(['2026-01-01', '2026-01-01', '2026-01-02']).days).toBe(2);
  });
  test('is nothing when there are no days', () => {
    expect(longestRun([])).toEqual({ days: 0, from: '', to: '' });
  });
});

describe('perDay', () => {
  test('counts what happened on each UTC day', () => {
    expect(perDay([at('2026-01-01T00:00:00Z'), at('2026-01-02T00:00:00Z'), at('2026-01-01T23:59:59Z')])).toEqual({ '2026-01-01': 2, '2026-01-02': 1 });
  });
});

describe('leetcodeDays', () => {
  test("joins each year's calendar, leaving out days with nothing on them", () => {
    const year = (days: Record<string, number>) => JSON.stringify(Object.fromEntries(Object.entries(days).map(([d, n]) => [at(d), n])));
    expect(leetcodeDays([year({ '2025-12-31': 4 }), year({ '2026-01-01': 2, '2026-01-02': 0 })])).toEqual({ '2025-12-31': 4, '2026-01-01': 2 });
  });
});

describe('onCalendar', () => {
  const counts = { '2026-01-02': 1, '2026-01-03': 2, '2026-01-04': 3, '2026-01-05': 5, '2026-01-06': 25 };
  const dates = span('2026-01-01', '2026-01-07');
  test('lays the counts over the dates, a stronger shade each time a count reaches the next step', () => {
    expect(onCalendar(dates, counts, [1, 2, 3, 5]).map((d) => d.level)).toEqual([0, 1, 2, 3, 4, 4, 0]);
    expect(onCalendar(dates, counts, [1, 2, 3, 5])[1]).toEqual({ date: '2026-01-02', level: 1, count: 1 });
  });
  test('shades the same day differently on a site where a big day is bigger', () => {
    expect(onCalendar(dates, counts, [1, 3, 8, 20]).map((d) => d.level)).toEqual([0, 1, 1, 2, 2, 4, 0]);
  });
  test('leaves out days that are not on the calendar', () => {
    expect(onCalendar(['2026-01-01'], { '2025-12-31': 9 }, [1, 2, 3, 5])).toEqual([{ date: '2026-01-01', level: 0, count: 0 }]);
  });
});

describe('monthLabels', () => {
  test('names a month above the week it starts in, counting weeks from Sunday', () => {
    // 1 February 2026 is a Sunday, so it opens the fifth week after 4 January.
    expect(monthLabels(span('2026-01-04', '2026-02-28'))).toEqual([{ col: 1, label: 'Jan' }, { col: 5, label: 'Feb' }]);
  });
  test('drops a name that would run into the next one', () => {
    // 21 December is a Sunday and January starts in the week after, too close for both names.
    expect(monthLabels(span('2025-12-21', '2026-01-31')).map((m) => m.label)).toEqual(['Jan']);
  });
  test('drops a month that has only just begun at the right-hand edge', () => {
    expect(monthLabels(span('2026-01-04', '2026-02-02')).map((m) => m.label)).toEqual(['Jan']);
  });
});

describe('topTopics', () => {
  test("takes LeetCode's most used tags across all its groups, under plain names", () => {
    const tags = {
      advanced: [{ tagName: 'Dynamic Programming', problemsSolved: 53 }],
      intermediate: [{ tagName: 'Hash Table', problemsSolved: 46 }, { tagName: 'Math', problemsSolved: 66 }],
      fundamental: [{ tagName: 'Array', problemsSolved: 158 }, { tagName: 'Two Pointers', problemsSolved: 31 }],
    };
    expect(topTopics(tags, 4)).toEqual([['Arrays', 158], ['Math', 66], ['Dynamic programming', 53], ['Hash maps and sets', 46]]);
  });
});

describe('dates in words', () => {
  test('a day', () => {
    expect(dayLabel('2026-08-26')).toBe('26 Aug 2026');
  });
  test('a run of days names the year once, or twice when it crosses into a new one', () => {
    expect(rangeLabel({ from: '2026-06-06', to: '2026-08-26' })).toBe('6 Jun to 26 Aug 2026');
    expect(rangeLabel({ from: '2025-12-17', to: '2026-02-13' })).toBe('17 Dec 2025 to 13 Feb 2026');
  });
});
