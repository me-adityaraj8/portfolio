import { describe, expect, it } from 'vitest';
import { caseHref } from './case';

describe('caseHref', () => {
  it('links a project to its case-study page', () => {
    expect(caseHref('kairo', 'project')).toBe('/work/kairo');
    expect(caseHref('kalaa-skilltech', 'venture')).toBe('/work/kalaa-skilltech');
  });
  it('gives early work no link, because it has no page', () => {
    expect(caseHref('snake-game', 'early')).toBeUndefined();
  });
});
