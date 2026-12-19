import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../demos/contrast';
import { SPRITES, colours, scene } from './runner-art';
import { RUN, partBox } from './runner';

const themes = ['dark', 'light'] as const;
const size = (rows: string[]) => [rows[0].length, rows.length];

describe('the runner art', () => {
  it('keeps every sprite rectangular and fully coloured, in both themes', () => {
    for (const t of themes) for (const [name, rows] of Object.entries(SPRITES)) {
      expect(new Set(rows.map((r) => r.length)).size, name).toBe(1);
      for (const ch of rows.join('').replace(/\./g, '')) expect(colours(t)[ch], `${t} ${name} ${ch}`).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('matches the sizes the physics uses', () => {
    for (const name of ['run1', 'run2', 'jump', 'dead'] as const) expect(size(SPRITES[name]), name).toEqual([RUN.PW, RUN.PH]);
    const bug = partBox({ kind: 'bug', dx: 0, stack: 1 });
    for (const name of ['bug1', 'bug2'] as const) expect(size(SPRITES[name]), name).toEqual([bug.w, bug.h]);
    const crate = partBox({ kind: 'crate', dx: 0, stack: 1 });
    expect(size(SPRITES.crate)).toEqual([crate.w, crate.h]);
    expect(size(SPRITES.moon)).toEqual([9, 9]);
    expect(size(SPRITES.sun)).toEqual([9, 9]);
  });

  it('makes obstacles stand out from the sky in both themes', () => {
    for (const t of themes) for (const ch of ['R', 'E']) {
      expect(contrastRatio(colours(t)[ch], scene(t).sky), `${t} ${ch}`).toBeGreaterThanOrEqual(3);
    }
  });

  it('keeps the runner\'s shoes visible on the sky in both themes', () => {
    for (const t of themes) expect(contrastRatio(colours(t).k, scene(t).sky), t).toBeGreaterThanOrEqual(3);
  });

  it('puts a moon in the dark sky and a sun in the light one', () => {
    expect(scene('dark').sky2).toBe('moon');
    expect(scene('light').sky2).toBe('sun');
  });

  it('gives every scene colour as hex, and the glow as rgba', () => {
    for (const t of themes) {
      const { glow, sky2, ...rest } = scene(t);
      for (const [k, v] of Object.entries(rest)) expect(v, `${t} ${k}`).toMatch(/^#[0-9a-f]{6}$/i);
      expect(glow).toMatch(/^rgba\(\d+,\d+,\d+,(0|1|0?\.\d+)\)$/);
    }
  });
});
