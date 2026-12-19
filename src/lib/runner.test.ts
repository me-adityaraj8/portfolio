import { describe, expect, it } from 'vitest';
import { KINDS, RUN, advance, createRunner, jumpWindow, press, release, resize, scaleFor, spawn, step, type Obstacle, type Runner } from './runner';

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

// Walks the runner straight into a crate that is already touching it.
const crash = (r: Runner) => { const o = spawn(r, KINDS[1]); r.next = Infinity; o.x = RUN.PX + 4; step(r, RUN.STEP); };

describe('obstacles and the end of a run', () => {
  it('sends the first obstacle in from the right edge after 60 units', () => {
    const r = createRunner({ wu: 240, ground: 68, rng: rng() });
    r.mode = 'play';
    const seen: Array<{ dist: number; x: number }> = [];
    run(r, 2, (x) => { if (x.obs.length && !seen.length) seen.push({ dist: x.dist, x: x.obs[0].x }); });
    expect(seen[0].dist).toBeGreaterThanOrEqual(59);
    expect(seen[0].dist).toBeLessThanOrEqual(61.5);
    expect(seen[0].x).toBeGreaterThan(240);
    expect(seen[0].x).toBeLessThanOrEqual(244);
  });

  it('ends a run that walks into a crate, and the demo too', () => {
    for (const mode of ['play', 'demo'] as const) {
      const r = createRunner({ wu: 240, ground: 68, rng: rng() });
      r.mode = mode;
      crash(r);
      expect(r.mode).toBe(mode === 'play' ? 'over' : 'demo-over');
    }
  });

  it('clears a bug with a well-timed jump', () => {
    const r = playing();
    const o = spawn(r, KINDS[0]);
    r.next = Infinity;
    o.x = RUN.PX + 9 + 0.15 * r.speed;
    press(r);
    run(r, 1);
    expect(r.mode).toBe('play');
    expect(r.obs).toHaveLength(0);
  });

  it('scores a tenth of the distance and speeds up to 250', () => {
    const r = playing();
    run(r, 10);
    expect(r.speed).toBeCloseTo(123, 0);
    expect(r.score).toBeCloseTo(114, 0);
    run(r, 100);
    expect(r.speed).toBe(250);
  });

  it('flashes the score at every hundred', () => {
    const r = playing();
    r.score = 99.95;
    step(r, RUN.STEP);
    expect(r.flash).toBe(0.6);
    run(r, 1);
    expect(r.flash).toBe(0);
  });

  it('unlocks harder obstacles at 120, 220 and 380', () => {
    const names = (score: number) => {
      const r = playing();
      r.score = score;
      const s = new Set<string>();
      for (let i = 0; i < 300; i++) s.add(spawn(r).name);
      return s;
    };
    expect([...names(119)].sort()).toEqual(['bug', 'crate']);
    expect(names(120).has('bugs')).toBe(true);
    expect(names(219).has('tall')).toBe(false);
    expect(names(220).has('tall')).toBe(true);
    expect(names(379).has('swarm')).toBe(false);
    expect(names(380).has('swarm')).toBe(true);
  });

  it('leaves a gap of speed x 0.9 to 1.7 s after each obstacle', () => {
    const r = playing();
    r.rng = () => 0;
    const o = spawn(r, KINDS[0]);
    expect(r.next).toBeCloseTo(o.w + 105 * 0.9 + 10, 9);
    r.rng = () => 0.999999;
    const o2 = spawn(r, KINDS[4]);
    expect(r.next).toBeCloseTo(o2.w + 105 * 1.7 + 10, 3);
  });

  it('saves a best only when a run beats it', () => {
    const r = playing();
    r.best = 30; r.score = 25;
    crash(r);
    expect(r).toMatchObject({ mode: 'over', best: 30, fresh: false });
    const r2 = playing();
    r2.best = 30; r2.score = 40.7;
    crash(r2);
    expect(r2).toMatchObject({ mode: 'over', best: 40, fresh: true });
    const d = createRunner({ wu: 240, ground: 68, rng: rng(), best: 5 });
    d.score = 99;
    crash(d);
    expect(d).toMatchObject({ mode: 'demo-over', best: 5 });
  });

  it('ignores the button for 0.45 s after a crash, then starts a new run', () => {
    const r = playing();
    r.score = 10;
    crash(r);
    run(r, 0.2);
    press(r);
    expect(r.mode).toBe('over');
    run(r, 0.3);
    press(r);
    expect(r).toMatchObject({ mode: 'play', score: 0 });
    step(r, RUN.STEP);
    expect(r.onGround).toBe(false);
  });

  it('restarts the demo 1.4 s after it crashes', () => {
    const r = createRunner({ wu: 240, ground: 68, rng: rng() });
    r.score = 20;
    crash(r);
    expect(r.mode).toBe('demo-over');
    run(r, 1.38);
    expect(r.mode).toBe('demo-over');
    const restart: number[] = [];
    run(r, 0.05, (x) => { if (x.mode === 'demo' && !restart.length) restart.push(x.score); });
    expect(r.mode).toBe('demo');
    expect(restart).toEqual([0]);
  });

  it('starts a run on the first press during the demo', () => {
    const r = createRunner({ wu: 240, ground: 68, rng: rng() });
    r.score = 50;
    press(r);
    expect(r).toMatchObject({ mode: 'play', score: 0 });
    step(r, RUN.STEP);
    expect(r.onGround).toBe(false);
  });
});

describe('the demo player', () => {
  it('can always clear every obstacle at every speed, with a tap or a hold', () => {
    for (const kind of KINDS) for (const speed of [105, 180, 250]) for (const tap of [true, false]) {
      const ok: number[] = [];
      for (let i = 0; i <= 140; i++) {
        const T = i * 0.005;
        const r = createRunner({ wu: 240, ground: 68, rng: rng() });
        r.mode = 'play';
        r.t = (speed - RUN.SPEED0) / RUN.ACCEL;
        const o = spawn(r, kind);
        r.next = Infinity;
        o.x = RUN.PX + 9 + T * speed;
        press(r);
        if (tap) release(r);
        let crashed = false;
        run(r, 1.2, (x) => { if (x.mode === 'over') crashed = true; });
        if (!crashed) ok.push(T);
      }
      const label = `${kind.name} at ${speed}, ${tap ? 'tap' : 'hold'}`;
      expect(ok.length, label).toBeGreaterThan(0);
      expect(ok[ok.length - 1] - ok[0], label).toBeGreaterThanOrEqual(0.1);
    }
  });

  it('computes the jump window from the arc', () => {
    const [a, b] = jumpWindow({ w: 9, h: 6 }, 105);
    expect(a).toBeCloseTo(0.0305, 3);
    expect(b).toBeCloseTo(0.5605 - 16 / 105, 3);
  });

  it('only crashes the demo on purpose', () => {
    const r = createRunner({ wu: 240, ground: 68, rng: rng(11) });
    const seen = new Set<Obstacle>();
    let crashes = 0;
    run(r, 600, (x) => {
      x.obs.forEach((o) => seen.add(o));
      if (x.mode !== 'demo-over' || x.overT !== 0) return;
      crashes++;
      const o = x.obs.find((q) => q.x + 1 < RUN.PX + 10 && q.x + q.w - 1 > RUN.PX + 2)!;
      expect(o.plan, 'crashed into an obstacle the demo never planned for').not.toBeNull();
      const [a, b] = jumpWindow(o, x.speed);
      expect(o.plan! < a || o.plan! > b, `plan ${o.plan} is inside [${a}, ${b}]`).toBe(true);
    });
    expect(crashes / seen.size).toBeGreaterThan(0.02);
    expect(crashes / seen.size).toBeLessThan(0.12);
  });

  it('leaves the jumping to the visitor once a run starts', () => {
    const r = createRunner({ wu: 240, ground: 68, rng: rng() });
    r.mode = 'play';
    let jumped = false;
    run(r, 4, (x) => { if (!x.onGround) jumped = true; });
    expect(jumped).toBe(false);
    expect(r.mode).toBe('over');
  });
});
