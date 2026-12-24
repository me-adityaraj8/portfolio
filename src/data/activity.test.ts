import { describe, expect, test } from 'vitest';
import { calendars, together } from './activity';
import cp from './cp.json';

describe('the activity calendars', () => {
  test('all cover the same days, so one row of month names fits every one', () => {
    const dates = calendars.map((c) => c.days.map((d) => d.date).join());
    expect(new Set(dates).size).toBe(1);
  });
  test('show totals that add up to their own squares', () => {
    for (const c of calendars) expect(c.days.reduce((n, d) => n + d.count, 0)).toBe(c.total);
  });
  test('use every shade, so a scale never leaves its brightest colour unused', () => {
    for (const c of calendars) expect([...new Set(c.days.map((d) => d.level))].sort()).toEqual([0, 1, 2, 3, 4]);
  });
  test('make a streak together that is at least as long as any one of them', () => {
    expect(together.streak.days).toBeGreaterThanOrEqual(Math.max(...calendars.map((c) => c.streak.days), cp.codolio.maxStreak));
    expect(together.lastYear).toBeLessThanOrEqual(365);
  });
});
