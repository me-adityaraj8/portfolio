// Pulls the public GitHub contribution calendar. Run with: npm run sync:contrib
import { readFile, writeFile } from 'node:fs/promises';
import { parseContributions, streaks } from '../src/lib/live.ts';
import { today, update } from './update.mjs';

const file = new URL('../src/data/contrib.json', import.meta.url);
const last = JSON.parse(await readFile(file, 'utf8'));
const { owner } = last;

const data = await update('contributions', last, async () => {
  const res = await fetch(`https://github.com/users/${owner}/contributions`, { headers: { 'User-Agent': 'portfolio-sync' } });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const days = parseContributions(await res.text());
  return { owner, ...streaks(days, today), days };
  // The year's total can lose a quarter overnight, when one huge day drops out of it, so what's checked is how many days had something.
}, (n) => ({ days: n.days.length, 'active days': n.days.filter((d) => d.count > 0).length }));

await writeFile(file, JSON.stringify(data) + '\n');
