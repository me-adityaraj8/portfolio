import { describe, expect, it } from 'vitest';
import { bestStore } from './game';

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
