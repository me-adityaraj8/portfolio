import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fullBleed } from './icon';

describe('fullBleed', () => {
  it('squares off the background so the phone can cut its own shape', () => {
    expect(fullBleed('<svg><rect width="32" height="32" rx="8" fill="#07060f"/><circle r="3"/></svg>'))
      .toBe('<svg><rect width="32" height="32" fill="#07060f"/><circle r="3"/></svg>');
  });
  it('leaves an icon without rounded corners alone', () => {
    const svg = '<svg><rect width="32" height="32" fill="#000"/></svg>';
    expect(fullBleed(svg)).toBe(svg);
  });
  it('works on the real favicon', () => {
    const svg = readFileSync(new URL('../../public/favicon.svg', import.meta.url), 'utf8');
    expect(svg).toMatch(/rx="/);
    expect(fullBleed(svg)).not.toMatch(/<rect\b[^>]*rx=/);
  });
});
