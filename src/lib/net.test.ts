import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchSoon } from './net';

afterEach(() => { vi.unstubAllGlobals(); });

describe('fetchSoon', () => {
  it('gives up on a service that never answers', async () => {
    vi.stubGlobal('fetch', (_: string, init: RequestInit) => new Promise((_, reject) => init.signal!.addEventListener('abort', () => reject(init.signal!.reason))));
    await expect(fetchSoon('https://slow.test', 30)).rejects.toMatchObject({ name: 'TimeoutError' });
  });
  it('passes a quick answer through, keeping the other options', async () => {
    const seen: RequestInit[] = [];
    vi.stubGlobal('fetch', async (_: string, init: RequestInit) => { seen.push(init); return new Response('ok'); });
    expect(await (await fetchSoon('https://fast.test', 1000, { method: 'HEAD' })).text()).toBe('ok');
    expect(seen[0].method).toBe('HEAD');
    expect(seen[0].signal).toBeInstanceOf(AbortSignal);
  });
});
