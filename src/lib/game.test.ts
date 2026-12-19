import { describe, expect, it } from 'vitest';
import { bestStore, jumpKey, pointerAction } from './game';

const blocked = () => { throw new Error('blocked'); };

describe('the best score', () => {
  it('remembers the best score in storage', () => {
    const m = new Map<string, string>();
    const s = bestStore({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) });
    s.set(42);
    expect(m.get('runner-best')).toBe('42');
    expect(bestStore({ getItem: (k) => m.get(k) ?? null, setItem: () => {} }).get()).toBe(42);
  });

  it('keeps the best score in memory when storage is blocked', () => {
    const s = bestStore({ getItem: blocked, setItem: blocked });
    s.set(17);
    expect(s.get()).toBe(17);
    expect(bestStore(null).get()).toBe(0);
  });

  it('ignores a saved value that is not a score', () => {
    for (const saved of ['', 'abc', '-5', 'NaN', 'Infinity', '12.7']) {
      expect(bestStore({ getItem: () => saved, setItem: () => {} }).get(), saved).toBe(saved === '12.7' ? 12 : 0);
    }
  });
});

describe('the controls', () => {
  it('waits for a touch to lift before starting a run, so a swipe past the game does not start one', () => {
    for (const mode of ['demo', 'demo-over', 'over'] as const) {
      expect(pointerAction(mode, 'touch'), mode).toBe('on-lift');
      expect(pointerAction(mode, 'pen'), mode).toBe('on-lift');
      expect(pointerAction(mode, 'mouse'), mode).toBe('press');
    }
  });

  it('jumps at once during a run, whatever the pointer', () => {
    for (const type of ['mouse', 'touch', 'pen']) expect(pointerAction('play', type), type).toBe('press');
  });

  it('takes the jump keys only while the game is on screen', () => {
    const key = (key: string, mods: Partial<Record<'metaKey' | 'ctrlKey' | 'altKey', boolean>> = {}) => ({ key, metaKey: false, ctrlKey: false, altKey: false, ...mods });
    for (const k of [' ', 'ArrowUp', 'w', 'W', 'Enter']) {
      expect(jumpKey(key(k), true), k).toBe(true);
      expect(jumpKey(key(k), false), `${k} off-screen`).toBe(false);
    }
    expect(jumpKey(key('w', { metaKey: true }), true)).toBe(false);
    expect(jumpKey(key('Enter', { ctrlKey: true }), true)).toBe(false);
    expect(jumpKey(key(' ', { altKey: true }), true)).toBe(false);
    expect(jumpKey(key('ArrowDown'), true)).toBe(false);
    expect(jumpKey(key('t'), true)).toBe(false);
  });
});
