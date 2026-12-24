import { describe, expect, it } from 'vitest';
import { commitsShown, langColour, onSite, rankMore } from './repos';

const item = (title: string, year: string, plain = false) => ({ title, year, plain });

describe('rankMore', () => {
  it('puts repos that say what they are ahead of the ones that only have a language', () => {
    const ranked = rankMore([item('cp', '2026', true), item('Snake', '2025'), item('cyberrakshak', '2026')]);
    expect(ranked.map((r) => r.title)).toEqual(['cyberrakshak', 'Snake', 'cp']);
  });

  it('orders each group newest first, then by name', () => {
    const ranked = rankMore([item('b', '2025'), item('a', '2025'), item('c', '2026')]);
    expect(ranked.map((r) => r.title)).toEqual(['c', 'a', 'b']);
  });
});

describe('langColour', () => {
  it("uses GitHub's colour for a language it knows", () => {
    expect(langColour('TypeScript')).toBe('#3178c6');
  });

  it('falls back to a neutral grey for anything else', () => {
    expect(langColour('Brainfuck')).toBe(langColour(undefined));
  });
});

describe('onSite', () => {
  const names = (list: string[], hidden: string[]) => onSite(list.map((name) => ({ name })), hidden, 'Me').map((r) => r.name);
  it('leaves out hidden repos, however their names are capitalised', () => {
    expect(names(['qrgen', 'NexusEditor', 'cp'], ['nexuseditor'])).toEqual(['qrgen', 'cp']);
    expect(names(['qrgen', 'nexuseditor'], ['NexusEditor'])).toEqual(['qrgen']);
  });
  it('leaves out the profile repo, which is named after its owner', () => {
    expect(names(['me', 'cp'], [])).toEqual(['cp']);
  });
});

describe('commitsShown', () => {
  const repos = [{ url: 'https://github.com/me/Kairo', commits: 43 }, { url: 'https://github.com/me/qrgen', commits: 14 }, { url: 'https://github.com/me/fork', commits: null }];

  it("reads a project's commits from its public repo, however the link is written", () => {
    expect(commitsShown(repos, 'https://github.com/me/kairo/')).toBe(43);
  });

  it('leaves out a count too small to say much', () => {
    expect(commitsShown(repos, 'https://github.com/me/qrgen')).toBeUndefined();
  });

  it('has nothing to show without a public repo', () => {
    expect(commitsShown(repos, undefined)).toBeUndefined();
    expect(commitsShown(repos, 'https://github.com/me/private')).toBeUndefined();
    expect(commitsShown(repos, 'https://github.com/me/fork')).toBeUndefined();
  });
});
