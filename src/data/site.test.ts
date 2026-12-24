import { expect, test } from 'vitest';
import github from './github.json';
import { site } from './site';

test('every project I have contributed to has a star count that the sync keeps up to date', () => {
  for (const r of site.openSource) expect(github, r.repo).toHaveProperty(['stars', r.repo], r.stars);
});
