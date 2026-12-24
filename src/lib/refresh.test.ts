import { describe, expect, test } from 'vitest';
import { refresh } from './refresh';

type Numbers = { solved: number; days: number };
const last = { asOf: '2026-12-20', solved: 717, days: 373 };
/** A refresh on a given day, without the pauses between tries. */
const run = (get: () => Promise<Numbers>, today = '2026-12-21') => refresh(last, get, ({ solved, days }) => ({ solved, days }), today, [0, 0]);
const down = async (): Promise<Numbers> => { throw new Error('answered 503'); };

describe('refresh', () => {
  test('takes the new numbers and dates them today', async () => {
    expect(await run(async () => ({ solved: 720, days: 374 }))).toEqual({ data: { asOf: '2026-12-21', solved: 720, days: 374 }, broken: false });
  });

  test('gives a site another try after a bad minute', async () => {
    let tries = 0;
    const { data } = await run(async () => (++tries < 3 ? down() : { solved: 720, days: 374 }));
    expect(data.solved).toBe(720);
  });

  test('keeps the last good numbers, and says why, when a site never answers', async () => {
    expect(await run(down)).toEqual({ data: last, error: 'answered 503', broken: false });
  });

  test.each([
    ['fallen to nothing', { solved: 0, days: 0 }],
    ['lost one of its sites', { solved: 426, days: 297 }],
    ['gone missing', { days: 374 } as Numbers],
    ['come back empty', { solved: null as unknown as number, days: 374 }],
  ])('keeps the last good numbers when a count has %s', async (_what, answer) => {
    const { data, error } = await run(async () => answer);
    expect(data).toEqual(last);
    expect(error).toContain('solved');
  });

  test('lets a count dip a little', async () => {
    expect((await run(async () => ({ solved: 715, days: 373 }))).data.solved).toBe(715);
  });

  test('calls a site broken only after three days without an answer', async () => {
    expect((await run(down, '2026-12-22')).broken).toBe(false);
    expect((await run(down, '2026-12-23')).broken).toBe(true);
  });
});
