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

/** A kind of obstacle and the score it first shows up at. */
export interface Kind { name: Obstacle['name']; min: number; parts: Part[] }
export const KINDS: Kind[] = [
  { name: 'bug', min: 0, parts: [{ kind: 'bug', dx: 0, stack: 1 }] },
  { name: 'crate', min: 0, parts: [{ kind: 'crate', dx: 0, stack: 1 }] },
  { name: 'bugs', min: 120, parts: [{ kind: 'bug', dx: 0, stack: 1 }, { kind: 'bug', dx: 11, stack: 1 }] },
  { name: 'tall', min: 220, parts: [{ kind: 'crate', dx: 0, stack: 2 }] },
  { name: 'swarm', min: 380, parts: [{ kind: 'bug', dx: 0, stack: 1 }, { kind: 'bug', dx: 10, stack: 1 }, { kind: 'bug', dx: 20, stack: 1 }] },
];

/** The size of one part, in units: a bug is 9 by 6, a crate 10 square per crate in the stack. */
export const partBox = (p: Part) => (p.kind === 'bug' ? { w: 9, h: 6 } : { w: 10, h: 10 * p.stack });

/** Sends in an obstacle at the right edge (a random one the score has unlocked, unless `kind` is given) and sets the gap to the next. */
export function spawn(r: Runner, kind?: Kind): Obstacle {
  const open = KINDS.filter((k) => k.min <= r.score);
  const k = kind ?? open[Math.min(open.length - 1, Math.floor(r.rng() * open.length))];
  let w = 0, h = 0;
  for (const p of k.parts) { const b = partBox(p); w = Math.max(w, p.dx + b.w); h = Math.max(h, b.h); }
  const o: Obstacle = { name: k.name, x: r.wu + 4, w, h, parts: k.parts, plan: null };
  r.obs.push(o);
  r.next = w + r.speed * (0.9 + 0.8 * r.rng()) + 10;
  return o;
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
  r.flash = Math.max(0, r.flash - dt);
  if (r.mode === 'over' || r.mode === 'demo-over') {
    r.overT += dt;
    if (r.mode === 'demo-over' && r.overT > RUN.DEMO_RESTART) { r.mode = 'demo'; reset(r); }
    return;
  }
  r.t += dt;
  r.speed = Math.min(RUN.SPEED_MAX, RUN.SPEED0 + RUN.ACCEL * r.t);
  const d = r.speed * dt;
  r.dist += d;
  const hundreds = Math.floor(r.score / 100);
  r.score += d / 10;
  if (Math.floor(r.score / 100) > hundreds) r.flash = 0.6;
  r.frame += (dt * r.speed) / 14;
  if (r.mode === 'demo') think(r);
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
  for (const o of r.obs) o.x -= d;
  r.obs = r.obs.filter((o) => o.x + o.w >= -4);
  if ((r.next -= d) <= 0) spawn(r);
  const feet = r.y + RUN.PH;
  for (const o of r.obs) for (const p of o.parts) {
    const b = partBox(p);
    const x0 = o.x + p.dx + 1, x1 = o.x + p.dx + b.w - 1;
    if (x1 > RUN.PX + 2 && x0 < RUN.PX + 10 && feet > r.ground - b.h + 1) return crashed(r);
  }
}

/**
 * The demo's player. For each obstacle it picks a moment inside the window a jump would clear it,
 * and now and then (MISTAKE of the time) a moment outside it, so the demo crashes like a person would.
 */
function think(r: Runner) {
  if (!r.onGround) return;
  const o = r.obs.find((q) => q.x + 1 >= RUN.PX + 10);
  if (!o) return;
  if (o.plan === null) {
    const [a, b] = jumpWindow(o, r.speed);
    o.plan = r.rng() < RUN.MISTAKE ? (r.rng() < 0.5 ? a * 0.3 : b + 0.12) : a + (b - a) * (0.35 + 0.3 * r.rng());
  }
  if ((o.x + 1 - (RUN.PX + 10)) / r.speed <= o.plan) { r.buffer = 0.01; r.hold = true; }
}

/** How long before an obstacle reaches the runner a full jump can start and still clear it, in seconds: [soonest, latest]. */
export function jumpWindow(o: Pick<Obstacle, 'w' | 'h'>, speed: number): [number, number] {
  const d = Math.sqrt(Math.max(0, RUN.V0 ** 2 - 2 * RUN.GRAV * (o.h + 1.5)));
  const t1 = (RUN.V0 - d) / RUN.GRAV, t2 = (RUN.V0 + d) / RUN.GRAV;
  return [t1, Math.max(t1, t2 - (7 + o.w) / speed)];
}

/** The runner hit something: the run (or the demo) is over, and a run that beat the best becomes it. */
function crashed(r: Runner) {
  if (r.mode === 'play') {
    r.mode = 'over';
    const s = Math.floor(r.score);
    if (s > r.best) { r.best = s; r.fresh = true; }
  } else r.mode = 'demo-over';
  r.overT = 0;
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
