import { describe, expect, it } from 'vitest';
import { journey } from './journey';

const work = [{ org: 'Kalaa SkillTech', years: 'Mar 2025 – present' }];
const study = [
  { school: 'IIIT Bhagalpur', years: '2024 – present' },
  { school: 'Arihant Public School', years: '2023' },
];

describe('journey', () => {
  it('puts work and study on one line, newest first by the year each began', () => {
    const stops = journey(work, study);
    expect(stops.map((s) => [s.kind, s.year])).toEqual([['work', '2025'], ['study', '2024'], ['study', '2023']]);
  });

  it('marks the stops that are still going on', () => {
    expect(journey(work, study).map((s) => s.current)).toEqual([true, true, false]);
  });

  it('gives the newest study stop the education anchor, so old links to #education still land', () => {
    expect(journey(work, study).map((s) => s.anchor)).toEqual([undefined, 'education', undefined]);
  });

  it('keeps the original entry with each stop', () => {
    const [first] = journey(work, study);
    expect(first.kind === 'work' && first.item.org).toBe('Kalaa SkillTech');
  });
});
