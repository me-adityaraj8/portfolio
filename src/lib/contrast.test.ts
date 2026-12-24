import { describe, expect, test } from 'vitest';
import { contrastRatio } from './contrast';

describe('contrast', () => {
  test('computes WCAG contrast ratios', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
  });
});
