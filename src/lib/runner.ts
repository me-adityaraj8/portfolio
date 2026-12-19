/**
 * The runner game at the end of the homepage, as plain state and rules with no drawing.
 * The world is measured in units (one unit is one sprite pixel) with y pointing down, and
 * time moves in fixed steps so the game plays the same on every screen.
 */

export const RUN = {
  V0: 260,           // take-off speed, units/s
  GRAV: 880,         // units/s²
  CUT: 150,          // the climb is cut to this when the button is let go early
  CUT_AFTER: 0.08,   // ...but only after this long in the air, s
  STEP: 1 / 120,     // one fixed step, s
  MAX_DT: 0.05,      // most game time one frame may run, s
  PX: 20,            // the runner's left edge, units
  PW: 12,            // runner width, units
  PH: 16,            // runner height, units
  BUFFER: 0.12,      // a press this close to landing still jumps, s
  GUARD: 0.45,       // presses are ignored this long after a crash, s
  DEMO_RESTART: 1.4, // the demo starts again this long after it crashes, s
  SPEED0: 105,       // starting speed, units/s
  SPEED_MAX: 250,    // top speed, units/s
  ACCEL: 1.8,        // speed gained per second, units/s²
  MISTAKE: 0.05,     // how often the demo player times a jump wrong on purpose
  FIRST: 60,         // distance before the first obstacle, units
} as const;

export type Mode = 'demo' | 'demo-over' | 'play' | 'over';
export interface Part { kind: 'bug' | 'crate'; dx: number; stack: number }
export interface Obstacle { name: 'bug' | 'crate' | 'bugs' | 'tall' | 'swarm'; x: number; w: number; h: number; parts: Part[]; plan: number | null }
export interface Runner {
  mode: Mode; wu: number; ground: number; best: number; rng: () => number;
  t: number; dist: number; speed: number; score: number; flash: number; frame: number; fresh: boolean; overT: number;
  y: number; vy: number; onGround: boolean; airT: number; hold: boolean; buffer: number;
  obs: Obstacle[]; next: number; acc: number;
}

/** A new game, playing its own demo. `wu` is the world's width and `ground` the ground line, in units. */
export function createRunner(o: { wu: number; ground: number; best?: number; rng?: () => number }): Runner {
  const r = { mode: 'demo', wu: o.wu, ground: o.ground, best: o.best ?? 0, rng: o.rng ?? Math.random } as Runner;
  reset(r);
  return r;
}

/** A fresh run in the same world: everything but the mode, the size, the best score and the random source. */
export function reset(r: Runner) {
  Object.assign(r, {
    t: 0, dist: 0, speed: RUN.SPEED0, score: 0, flash: 0, frame: 0, fresh: false, overT: 0,
    y: r.ground - RUN.PH, vy: 0, onGround: true, airT: 0, hold: false, buffer: 0,
    obs: [], next: RUN.FIRST, acc: 0,
  });
}

/** The button goes down: starts a run if one isn't going, and jumps now or on landing. */
export function press(r: Runner) {
  if (r.mode === 'over' && r.overT < RUN.GUARD) return;
  if (r.mode !== 'play') { r.mode = 'play'; reset(r); }
  r.buffer = RUN.BUFFER;
  r.hold = true;
}

/** The button comes up: a jump still climbing is cut short. */
export function release(r: Runner) {
  if (r.mode === 'play') r.hold = false;
}

/** One fixed step of the game. */
export function step(r: Runner, dt: number) {
  r.t += dt;
  if (r.onGround && r.buffer > 0) { r.vy = -RUN.V0; r.onGround = false; r.airT = 0; r.buffer = 0; }
  else if (r.buffer > 0) r.buffer -= dt;
  if (!r.onGround) {
    r.airT += dt;
    if (!r.hold && r.vy < -RUN.CUT && r.airT > RUN.CUT_AFTER) r.vy = -RUN.CUT;
    r.vy += RUN.GRAV * dt;
    r.y += r.vy * dt;
    if (r.y >= r.ground - RUN.PH) {
      r.y = r.ground - RUN.PH; r.vy = 0; r.onGround = true;
      if (r.mode === 'demo') r.hold = false;
    }
  }
}

/** Moves the game on by a frame's worth of time, in fixed steps, never more than MAX_DT at once. Returns the steps run. */
export function advance(r: Runner, dt: number) {
  r.acc += Math.min(Math.max(dt, 0), RUN.MAX_DT);
  let n = 0;
  while (r.acc + 1e-9 >= RUN.STEP) { step(r, RUN.STEP); r.acc -= RUN.STEP; n++; }
  return n;
}

/** The canvas changed size: the run carries on, with the runner on the new ground if it was on (or under) it. */
export function resize(r: Runner, wu: number, ground: number) {
  r.wu = wu;
  r.ground = ground;
  if (r.onGround || r.y > ground - RUN.PH) { r.y = ground - RUN.PH; r.vy = 0; r.onGround = true; }
}

/** How many CSS pixels one unit takes: whole pixels only, about 200 units across, and room for the jump. */
export const scaleFor = (w: number, h: number) => Math.max(2, Math.min(Math.floor(w / 200), Math.floor(h / 74)));
