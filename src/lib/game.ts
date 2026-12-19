/**
 * The runner game at the end of the homepage, drawn on a canvas: the scenery, the little effects,
 * the text and the input. The rules live in runner.ts and the pixel art in runner-art.ts.
 */
import { RUN, advance, createRunner, press, release, reset, resize, scaleFor, step, type Mode, type Runner } from './runner';
import { SPRITES, colours, scene, type Scene, type Theme } from './runner-art';

const KEY = 'runner-best';
const whole = (v: unknown) => { const n = Math.floor(Number(v)); return Number.isFinite(n) && n > 0 ? n : 0; };

/** The best score: kept in storage when the browser allows it, and in memory when it doesn't. */
export function bestStore(storage: Pick<Storage, 'getItem' | 'setItem'> | null) {
  let best = 0;
  try { best = whole(storage?.getItem(KEY)); } catch { /* storage is blocked: start from nothing */ }
  return {
    get: () => best,
    set(n: number) { best = n; try { storage?.setItem(KEY, String(n)); } catch { /* kept in memory only */ } },
  };
}

type Sprites = Record<keyof typeof SPRITES, HTMLCanvasElement>;
interface Block { x: number; w: number; h: number; lit: Array<[number, number]> }

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const isJump = (k: string) => k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W' || k === 'Enter';

/** Whether a key press belongs to the game: a jump key with no modifier, while the game is on screen. */
export const jumpKey = (e: Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey' | 'altKey'>, onScreen: boolean) =>
  onScreen && isJump(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey;

/** What a pointer going down does: jump at once, or, for a touch or pen that may turn into a scroll, start the run when it lifts. */
export const pointerAction = (mode: Mode, pointerType: string): 'press' | 'on-lift' => (mode === 'play' || pointerType === 'mouse' ? 'press' : 'on-lift');
const SKY_GLOW = { moon: 'rgba(233,230,255,0.55)', sun: 'rgba(251,191,36,0.5)' } as const;

/** Draws a sprite's rows once into a small canvas, one pixel per character. */
function bake(rows: string[], pal: Record<string, string>) {
  const c = document.createElement('canvas');
  c.width = rows[0].length;
  c.height = rows.length;
  const x = c.getContext('2d')!;
  rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') { x.fillStyle = pal[row[i]]; x.fillRect(i, j, 1, 1); } });
  return c;
}

/** One building of the skyline, with a few windows lit. */
function building(x: number): Block {
  const w = Math.round(rnd(10, 22)), h = Math.round(rnd(8, 26)), lit: Block['lit'] = [];
  for (let j = 3; j < h - 2; j += 3) for (let i = 2; i < w - 2; i += 3) if (Math.random() < 0.18) lit.push([i, j]);
  return { x, w, h, lit };
}

/** Starts the game on the #runner canvas, if the page has one. */
export function runnerGame() {
  const cv = document.getElementById('runner');
  if (!(cv instanceof HTMLCanvasElement)) return;
  const g = cv.getContext('2d');
  if (!g) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let storage: Storage | null = null;
  try { storage = localStorage; } catch { /* blocked: the best score lives in memory */ }
  const store = bestStore(storage);

  let r: Runner | null = null;
  let W = 0, H = 0, s = 2, dpr = 1;
  let img: Sprites, sc: Scene;
  let ink = '', ink3 = '', ink4 = '', glow = '', display = 'sans-serif', sans = 'sans-serif';
  let stars: Array<{ x: number; y: number; a: number; p: number }> = [];
  let blocks: Block[] = [];
  let pebbles: Array<{ x: number; y: number }> = [];
  let dust: Array<{ x: number; y: number; vx: number; vy: number; t: number }> = [];
  let sky = 0, shake = 0, clock = 0, lastDist = 0, saved = store.get();
  let wasOnGround = true, wasOver = false, visible = true, dirty = true;

  /** The site's theme: sprites in its colours, the scene's palette and the text colours and fonts. */
  const paint = () => {
    const theme: Theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    const pal = colours(theme);
    img = Object.fromEntries(Object.entries(SPRITES).map(([k, rows]) => [k, bake(rows, pal)])) as Sprites;
    sc = scene(theme);
    const cs = getComputedStyle(document.documentElement), v = (n: string) => cs.getPropertyValue(n).trim();
    ink = v('--ink'); ink3 = v('--ink-3'); ink4 = v('--ink-4'); glow = v('--glow');
    display = v('--display') || 'sans-serif'; sans = v('--sans') || 'sans-serif';
    dirty = true;
  };

  const scenery = (wu: number, ground: number) => {
    stars = Array.from({ length: Math.round(wu / 5) }, () => ({ x: rnd(0, wu), y: rnd(2, ground - 26), a: rnd(0.25, 0.8), p: rnd(0, 6) }));
    blocks = [];
    for (let x = 0; x < wu + 40;) { const b = building(x); blocks.push(b); x += b.w + Math.round(rnd(2, 6)); }
    pebbles = Array.from({ length: Math.round(wu / 9) }, () => ({ x: rnd(0, wu), y: ground + Math.round(rnd(3, 10)) }));
  };

  /** With reduced motion the demo is a still frame: run it a little first so the frame has a scene in it. */
  const warm = (run: Runner) => {
    for (let tries = 0; tries < 5; tries++) {
      run.mode = 'demo';
      reset(run);
      for (let i = 0; i < 300; i++) step(run, RUN.STEP);
      if (run.mode === 'demo') break;
    }
    lastDist = run.dist;
  };

  const layout = () => {
    const rect = cv.getBoundingClientRect(), cs = getComputedStyle(cv);
    const w = rect.width - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
    const h = rect.height - parseFloat(cs.borderTopWidth) - parseFloat(cs.borderBottomWidth);
    const d = Math.min(2, devicePixelRatio || 1);
    if (!(w > 0 && h > 0) || (w === W && h === H && d === dpr)) return;
    W = w; H = h; dpr = d;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    s = scaleFor(W, H);
    const wu = Math.ceil(W / s), ground = Math.floor(H / s) - 12;
    if (!r) { r = createRunner({ wu, ground, best: store.get() }); if (reduced) warm(r); }
    else resize(r, wu, ground);
    scenery(wu, ground);
    dirty = true;
  };

  /** Keeps the scenery, the effects and the saved best in step with the run. */
  const track = (run: Runner, dt: number) => {
    const moved = Math.max(0, run.dist - lastDist);
    lastDist = run.dist;
    sky += moved * 0.03;
    for (const b of blocks) b.x -= moved * 0.2;
    while (blocks.length && blocks[0].x + blocks[0].w < -2) blocks.shift();
    let last = blocks[blocks.length - 1];
    while (!last || last.x + last.w < run.wu + 30) { last = building(last ? last.x + last.w + Math.round(rnd(2, 6)) : 0); blocks.push(last); }
    for (const p of pebbles) if ((p.x -= moved) < -2) { p.x += run.wu + 4; p.y = run.ground + Math.round(rnd(3, 10)); }
    const over = run.mode === 'over' || run.mode === 'demo-over';
    if (!over && run.onGround && !wasOnGround && moved > 0) {
      for (let i = 0; i < 3; i++) dust.push({ x: RUN.PX + 3 + i * 3, y: run.ground - 1, vx: -run.speed * 0.25 - i * 8, vy: -rnd(6, 16), t: 0.3 });
    }
    wasOnGround = run.onGround;
    if (over && !wasOver && !reduced) shake = 0.35;
    wasOver = over;
    shake = Math.max(0, shake - dt);
    for (const d of dust) { d.x += d.vx * dt; d.y += d.vy * dt; d.t -= dt; }
    dust = dust.filter((d) => d.t > 0);
    if (run.best !== saved) { saved = run.best; store.set(saved); }
  };

  const draw = (run: Runner) => {
    const u = (v: number) => Math.round(v * s), dot = Math.max(1, s - 1), narrow = W < 520;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingEnabled = false;
    g.fillStyle = sc.sky;
    g.fillRect(0, 0, W, H);
    g.save();
    if (shake > 0) g.translate(Math.round(rnd(-3, 3) * shake * 3), Math.round(rnd(-2, 2) * shake * 3));
    g.fillStyle = sc.star;
    for (const st of stars) {
      g.globalAlpha = st.a * (reduced ? 1 : 0.65 + 0.35 * Math.sin(clock * 1.6 + st.p));
      g.fillRect(u((((st.x - sky) % run.wu) + run.wu) % run.wu), u(st.y), dot, dot);
    }
    g.globalAlpha = 1;
    g.save();
    g.shadowColor = SKY_GLOW[sc.sky2];
    g.shadowBlur = 16;
    g.drawImage(img[sc.sky2], u(Math.round(run.wu * 0.7)), u(narrow ? 22 : 8), u(9), u(9));
    g.restore();
    for (const b of blocks) {
      g.fillStyle = sc.skyline;
      g.fillRect(u(b.x), u(run.ground - b.h), u(b.w), u(b.h));
      g.fillStyle = sc.window;
      for (const [i, j] of b.lit) g.fillRect(u(b.x + i), u(run.ground - b.h + j), s, s);
    }
    g.fillStyle = sc.sky;
    g.fillRect(0, u(run.ground), W, H - u(run.ground));
    g.fillStyle = sc.ground;
    g.fillRect(0, u(run.ground), W, 2);
    g.fillStyle = sc.pebble;
    for (const p of pebbles) g.fillRect(u(p.x), u(p.y), dot, dot);
    const bug = Math.floor(run.frame * 1.5) % 2 ? img.bug2 : img.bug1;
    for (const o of run.obs) for (const p of o.parts) {
      if (p.kind === 'bug') g.drawImage(bug, u(o.x + p.dx), u(run.ground - 6), u(9), u(6));
      else for (let k = 0; k < p.stack; k++) g.drawImage(img.crate, u(o.x + p.dx), u(run.ground - 10 * (k + 1)), u(10), u(10));
    }
    const over = run.mode === 'over' || run.mode === 'demo-over';
    const me = over ? img.dead : !run.onGround ? img.jump : Math.floor(run.frame) % 2 ? img.run2 : img.run1;
    g.save();
    g.shadowColor = sc.glow;
    g.shadowBlur = 14;
    g.drawImage(me, u(RUN.PX), u(run.y), u(RUN.PW), u(RUN.PH));
    g.restore();
    g.fillStyle = sc.star;
    for (const d of dust) { g.globalAlpha = 0.5 * Math.max(0, d.t / 0.3); g.fillRect(u(d.x), u(d.y), dot, dot); }
    g.globalAlpha = 1;
    g.restore();

    g.textBaseline = 'alphabetic';
    g.textAlign = 'right';
    g.font = `700 16px ${display}`;
    g.fillStyle = run.flash > 0 && (reduced || Math.floor(run.flash * 10) % 2 === 0) ? glow : ink;
    g.fillText(String(Math.floor(run.score)), W - 16, 28);
    if (run.best > 0) { g.font = `500 12px ${sans}`; g.fillStyle = ink4; g.fillText(`Best ${run.best}`, W - 16, 46); }
    g.textAlign = 'center';
    if (run.mode === 'demo' || run.mode === 'demo-over') {
      g.font = `600 13px ${sans}`;
      g.fillStyle = glow;
      g.fillText(narrow ? 'Tap to play' : 'Press Space or tap to play', W / 2, 30);
    } else if (run.mode === 'play' && run.t < 2.5) {
      g.globalAlpha = Math.min(1, 2.5 - run.t);
      g.font = `500 12px ${sans}`;
      g.fillStyle = ink3;
      g.fillText(narrow ? 'Tap to jump' : 'Press Space or tap to jump', W / 2, 30);
      g.globalAlpha = 1;
    }
    if (run.mode === 'over') {
      g.globalAlpha = 0.6;
      g.fillStyle = sc.sky;
      g.fillRect(0, 0, W, H);
      g.globalAlpha = 1;
      g.font = `700 17px ${display}`;
      g.fillStyle = ink;
      g.fillText('Game over', W / 2, H / 2 - 4);
      g.font = `500 13px ${sans}`;
      g.fillStyle = ink3;
      g.fillText(`${run.fresh ? 'New best. ' : ''}${narrow ? 'Tap to play again' : 'Press Space or tap to play again'}`, W / 2, H / 2 + 22);
    }
  };

  let prev = 0;
  const frame = (now: number) => {
    requestAnimationFrame(frame);
    const dt = prev ? Math.min(RUN.MAX_DT, Math.max(0, (now - prev) / 1000)) : 0;
    prev = now;
    if (!visible || !r) return;
    clock += dt;
    const still = reduced && (r.mode === 'demo' || r.mode === 'demo-over');
    if (!still) { advance(r, dt); track(r, dt); }
    else if (!dirty) return;
    draw(r);
    dirty = false;
  };

  // Keys only while the game has focus and is on screen, so Space still scrolls the page everywhere else.
  // A touch starts a run when it lifts, so a swipe that begins on the game just scrolls the page.
  let lift = false;
  const go = () => { if (r) { press(r); dirty = true; } };
  const stop = () => { if (r) release(r); };
  cv.addEventListener('keydown', (e) => {
    if (!jumpKey(e, visible)) return;
    e.preventDefault();
    if (!e.repeat) go();
  });
  cv.addEventListener('keyup', (e) => { if (isJump(e.key)) stop(); });
  cv.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !r) return;
    if (pointerAction(r.mode, e.pointerType) === 'press') go();
    else lift = true;
  });
  cv.addEventListener('pointerup', () => { if (lift) { lift = false; go(); } stop(); });
  cv.addEventListener('pointercancel', () => { lift = false; stop(); });
  for (const type of ['pointerleave', 'blur'] as const) cv.addEventListener(type, stop);

  paint();
  layout();
  new ResizeObserver(layout).observe(cv);
  new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; dirty = true; }).observe(cv);
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  for (const f of ['700 16px Unbounded', '600 13px Barlow', '500 12px Barlow']) document.fonts.load(f).catch(() => {});
  document.fonts.ready.then(() => { dirty = true; });
  requestAnimationFrame(frame);
}
