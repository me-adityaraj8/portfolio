/** fetch for outside APIs: gives up after `ms`, so a slow service can't leave a card waiting forever. */
export const fetchSoon = (url: string, ms = 8000, init?: RequestInit) => fetch(url, { ...init, signal: AbortSignal.timeout(ms) });
