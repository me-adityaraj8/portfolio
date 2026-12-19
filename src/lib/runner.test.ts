import { describe, expect, it } from 'vitest';
import { RUN, advance, createRunner, press, release, resize, scaleFor, step, type Runner } from './runner';

// A small seeded random source, so every run of these tests sees the same obstacles.
const rng = (seed = 7) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const run = (r: Runner, seconds: number, each?: (r: Runner) => void) => {
  for (let i = 0; i < Math.round(seconds / RUN.STEP); i++) { step(r, RUN.STEP); each?.(r); }
};
const height = (r: Runner) => r.ground - RUN.PH - r.y;
const playing = () => { const r = createRunner({ wu: 240, ground: 68, rng: rng() }); r.mode = 'play'; r.next = Infinity; return r; };
const peak = (r: Runner) => {
  let top = 0, air = 0;
  run(r, 1, (x) => { top = Math.max(top, height(x)); if (!x.onGround) air += RUN.STEP; });
  return { top, air };
};
const airtime = () => { const r = playing(); press(r); return peak(r).air; };

describe('the runner', () => {
  it('starts in the demo, standing on the ground', () => {
    const r = createRunner({ wu: 240, ground: 68 });
    expect(r).toMatchObject({ mode: 'demo', y: 52, onGround: true, speed: 105, score: 0, next: 60, best: 0 });
  });

  it('jumps about 37 units when the button is held', () => {
    const r = playing();
    press(r);
    const { top, air } = peak(r);
    expect(top).toBeGreaterThan(36.5);
    expect(top).toBeLessThan(38.4);
    expect(air).toBeGreaterThan(0.55);
    expect(air).toBeLessThan(0.61);
  });

  it('jumps about 29 units on a quick tap', () => {
    const r = playing();
    press(r);
    release(r);
    const { top } = peak(r);
    expect(top).toBeGreaterThan(28);
    expect(top).toBeLessThan(30);
  });

  it('remembers a press made just before landing', () => {
    const A = airtime();
    const r = playing();
    press(r);
    run(r, A - 0.05);
    expect(r.onGround).toBe(false);
    press(r);
    run(r, 0.1);
    expect(r.onGround).toBe(false);
    expect(r.vy).toBeLessThan(0);
  });

  it('forgets a press made 0.2 s before landing', () => {
    const A = airtime();
    const r = playing();
    press(r);
    run(r, A - 0.2);
    press(r);
    run(r, 0.3);
    expect(r.onGround).toBe(true);
  });

  it('never runs more than 0.05 s of game time in one frame', () => {
    const r = playing();
    expect(advance(r, 10)).toBe(6);
    expect(r.t).toBeCloseTo(0.05, 9);
    expect(advance(r, 1 / 60)).toBe(2);
  });

  it('keeps the run going through a resize, on the new ground', () => {
    const r = playing();
    r.score = 50;
    resize(r, 300, 80);
    expect(r).toMatchObject({ mode: 'play', score: 50, wu: 300, ground: 80, y: 64, onGround: true });
    press(r);
    run(r, 0.2);
    const y = r.y;
    resize(r, 300, 90);
    expect(r.y).toBe(y);
    expect(r.onGround).toBe(false);
    resize(r, 300, 40);
    expect(r.y).toBe(24);
    expect(r.onGround).toBe(true);
  });

  it('picks a pixel size that keeps about 175 to 290 units across', () => {
    for (const [w, h, s] of [[1136, 300, 4], [859, 240, 3], [560, 240, 2], [350, 200, 2]]) {
      expect(scaleFor(w, h)).toBe(s);
      expect(Math.ceil(w / s)).toBeGreaterThanOrEqual(175);
      expect(Math.ceil(w / s)).toBeLessThanOrEqual(290);
    }
  });
});
