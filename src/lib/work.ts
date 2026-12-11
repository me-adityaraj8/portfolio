import { getCollection, type CollectionEntry } from 'astro:content';
import github from '../data/github.json';
import { hillsFromRepos } from '../engine/github';
import { site } from '../data/site';
import { rankMore } from './repos';

export type Project = CollectionEntry<'projects'>;

/** `plain` means the repo has no description of its own, only a language. */
export interface MoreItem { title: string; year: string; summary: string; href: string; lang?: string; plain: boolean }

const norm = (url: string) => url.toLowerCase().replace(/\/+$/, '');

/** The proof-of-work grid, and everything else on GitHub. */
export async function getWork() {
  const all = await getCollection('projects');
  const featured = all.filter((p) => p.data.order !== undefined).sort((a, b) => a.data.order! - b.data.order!);
  const rest = all.filter((p) => p.data.order === undefined);
  const known = all.flatMap((p) => (p.data.links.code ? [p.data.links.code] : []));
  const repo = new Map(github.repos.map((r) => [norm(r.url), r]));
  const more: MoreItem[] = rankMore([
    ...rest.map((p) => ({ title: p.data.title, year: p.data.date.slice(0, 4), summary: p.data.summary, href: p.data.links.code ?? p.data.links.live ?? '/work',
      lang: (p.data.links.code && repo.get(norm(p.data.links.code))?.language) || undefined, plain: false })),
    ...hillsFromRepos(github.repos.filter((r) => !site.hiddenRepos.includes(r.name.toLowerCase())), known, github.owner).map((h) => ({ title: h.title, year: h.date.slice(0, 4), summary: h.summary, href: h.url,
      lang: repo.get(norm(h.url))?.language || undefined, plain: !repo.get(norm(h.url))?.description })),
  ]);
  return { featured, more };
}

export const monthYear = (date: string) =>
  new Date(date + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
