// Pulls my public repos, and the stars of the projects I've contributed to. Run with: GITHUB_TOKEN=… npm run sync
// Without a token it still works, within GitHub's anonymous rate limit. With --known it only updates the repos already
// in the file, which is how the daily run does it: a new repo goes on the site when I've looked at it.
import { readFile, writeFile } from 'node:fs/promises';
import { update } from './update.mjs';

const file = new URL('../src/data/github.json', import.meta.url);
const last = JSON.parse(await readFile(file, 'utf8'));
const { owner } = last;
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-sync' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function gh(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`${path} answered ${res.status}`);
  return res;
}

// The commit count is the page number of the last page when asking for one commit per page. An empty repo answers 409.
async function commits(name) {
  const res = await gh(`/repos/${owner}/${name}/commits?per_page=1`).catch((e) => { if (e.message.endsWith('409')) return null; throw e; });
  if (!res) return null;
  const end = res.headers.get('link')?.match(/page=(\d+)>; rel="last"/);
  return end ? Number(end[1]) : (await res.json()).length;
}

const known = new Set(last.repos.map((r) => r.name));
const wanted = (r) => !r.private && (known.has(r.name) || !process.argv.includes('--known'));

const data = await update('github', last, async () => {
  const u = await (await gh(`/users/${owner}`)).json();
  const profile = { login: u.login, name: u.name, avatar: u.avatar_url, bio: u.bio, followers: u.followers, following: u.following, repos: u.public_repos, since: u.created_at };
  const repos = [];
  // Private repos never reach this file: the site's own repository is public.
  for (const r of (await (await gh(`/users/${owner}/repos?per_page=100&type=owner`)).json()).filter(wanted)) {
    repos.push({
      name: r.name,
      createdAt: r.created_at,
      description: r.description,
      language: r.language,
      isFork: r.fork,
      isPrivate: r.private,
      url: r.html_url,
      homepage: r.homepage || null,
      commits: r.fork ? null : await commits(r.name),
      languages: r.fork ? {} : await (await gh(`/repos/${owner}/${r.name}/languages`)).json(),
    });
  }
  const stars = {};
  for (const name of Object.keys(last.stars)) stars[name] = (await (await gh(`/repos/${name}`)).json()).stargazers_count;
  return { owner, profile, repos, stars };
}, (n) => ({ repos: n.repos.length, stars: Object.values(n.stars).reduce((a, b) => a + b, 0) }));

await writeFile(file, JSON.stringify(data, null, 2) + '\n');
