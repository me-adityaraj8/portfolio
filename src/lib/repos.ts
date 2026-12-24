/** "More on GitHub": which repos lead, and the colour each language gets. */

/**
 * Repos that describe themselves come first, the ones with only a language after; inside
 * each group, newest first, then by name.
 */
export function rankMore<T extends { title: string; year: string; plain: boolean }>(items: T[]): T[] {
  return [...items].sort((a, b) => Number(a.plain) - Number(b.plain) || b.year.localeCompare(a.year) || a.title.localeCompare(b.title));
}

/** The repos the site may show: not the hidden ones, and not the profile readme, which is named after its owner. */
export function onSite<T extends { name: string }>(repos: T[], hidden: string[], owner: string): T[] {
  const out = new Set([...hidden, owner].map((name) => name.toLowerCase()));
  return repos.filter((r) => !out.has(r.name.toLowerCase()));
}

/** GitHub's own language colours (from linguist), for the ones in my repos. */
const COLOURS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  'C++': '#f34b7d',
  HTML: '#e34c26',
  CSS: '#8a63d2',
  Python: '#3572a5',
  'Jupyter Notebook': '#da5b0b',
  Dart: '#00b4ab',
  Java: '#b07219',
  Go: '#00add8',
  Rust: '#dea584',
  Shell: '#89e051',
};
const OTHER = '#8a87a3';

export const langColour = (lang: string | null | undefined) => (lang && COLOURS[lang]) || OTHER;

/** A project's commits, from its public repo. A small count says little about the work, so it's left out. */
export function commitsShown(repos: Array<{ url: string; commits: number | null }>, code?: string) {
  const norm = (url: string) => url.toLowerCase().replace(/\/+$/, '');
  const n = code && repos.find((r) => norm(r.url) === norm(code))?.commits;
  return n && n >= 25 ? n : undefined;
}
