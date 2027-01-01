# Aditya Raj, portfolio

My portfolio, live at **[me-adityaraj8.vercel.app](https://me-adityaraj8.vercel.app)**. Built with Astro and TypeScript. Every project card opens the real app live, inside the page.

## What's on it

- **Proof of work.** Each project opens live in a frame, and has a case study with an architecture diagram at `/work/<slug>`.
- **Open source.** Pull requests merged into nanocoder, freeCodeCamp and others, with their diffs.
- **Credentials.** Hackathon and course certificates with links to verify them, and badges for Codeforces, LeetCode and merged PRs.
- **Problem solving.** Codeforces and LeetCode ratings and history, pulled from their public APIs.
- **Ask my assistant.** A chat that answers questions about me only from what is on the site, and shows which page each answer came from. It runs as a Vercel function on Gemini.
- **30-second view.** A five-scene reel for recruiters who only have half a minute. Press `V` to open it.
- **An ID badge** in the hero that swings on its lanyard and flips over to show the numbers and a QR code for the resume.
- **A personal page** at `/personal`, for life outside code.

## Run it

```sh
npm install
npm run dev      # http://localhost:4321
npm test         # Vitest
npm run check    # type check
npm run build
```

In dev, `/api/*` is proxied to the live site, so the assistant answers locally without a key.

## Keep the numbers fresh

The data lives in `src/data`. A GitHub Action (`.github/workflows/refresh.yml`) refreshes it every morning, so pull before you push. To do it by hand:

```sh
npm run sync           # public GitHub repos and star counts (set GITHUB_TOKEN for a higher rate limit)
npm run sync:cp        # Codeforces, LeetCode and Codolio
npm run sync:contrib   # GitHub contribution calendar
npm run sync:personal  # posters and song covers for /personal, saved locally
```

The Action only updates repos that are already on the site. A new one joins "More on GitHub" after `npm run sync`.

Everything else, from experience and open source to certificates and the stack, is in `src/data/site.ts`. Projects are Markdown files in `src/content/projects`.

## Environment

| Variable | Where | What for |
| --- | --- | --- |
| `GEMINI_API_KEY` | Vercel | The assistant in `api/ask.ts`. Without it the assistant falls back to its ready answers. |
| `PUBLIC_LIVE_URL` | Vercel | Address of the worker in `/worker`. Turns on "here now" and the guestbook. |

## Deploy the worker

The worker in `/worker` doesn't deploy with the site. Pushing to `main` only updates Vercel, so after changing the worker, deploy it from its folder:

```sh
cd worker
npx wrangler secret put GITHUB_CLIENT_ID       # once, from the GitHub OAuth app (callback: <worker address>/auth/callback)
npx wrangler secret put GITHUB_CLIENT_SECRET   # once
npx wrangler secret put TOKEN_SECRET           # once, any long random string
npx wrangler deploy --var ALLOWED_ORIGIN:https://me-adityaraj8.vercel.app
```

`wrangler.toml` sets `ALLOWED_ORIGIN` to `http://localhost:4321` for `wrangler dev`, and a deploy replaces whatever is set in the Cloudflare dashboard with it. Deploying without `--var` would turn the live site away from its own guestbook.

## Layout

```
api/            Vercel function for the assistant
src/pages/      home, /work, /personal, the 404, share images, home screen icons, the web manifest
                and the assistant's knowledge file
src/components/ sections of the home page
src/lib/        page behaviour, each piece with its tests next to it
src/data/       site content and synced numbers
worker/         Cloudflare worker for live presence and the guestbook
```
