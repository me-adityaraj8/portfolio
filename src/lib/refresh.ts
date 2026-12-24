/** The daily refresh of the synced numbers. Nobody watches it run, so it has to tell a good answer from a bad one. */

const DAY = 86_400_000;
type Counts = Record<string, number>;

/** Counts that can't be right next to the last good ones: gone missing, or down by more than a fifth. */
const suspect = (was: Counts, now: Counts) => Object.keys(was).filter((k) => !(Number.isFinite(now[k]) && now[k] >= was[k] * 0.8));

/**
 * One site's numbers. A bad minute gets another try. If the site still doesn't answer, or its answer can't be right,
 * the last good numbers stay, and after three days of that the site counts as broken.
 */
export async function refresh<T extends object>(
  last: T & { asOf: string }, get: () => Promise<T>, counts: (n: T) => Counts, today: string, pauses = [5_000, 30_000],
): Promise<{ data: T & { asOf: string }; error?: string; broken: boolean }> {
  const attempt = async () => {
    const found = await get();
    const off = suspect(counts(last), counts(found));
    if (off.length) throw new Error(`the answer can't be right (${off.join(', ')})`);
    return { data: { asOf: today, ...found }, broken: false };
  };
  for (const pause of pauses) {
    try { return await attempt(); } catch { await new Promise((done) => setTimeout(done, pause)); }
  }
  try {
    return await attempt();
  } catch (e) {
    return { data: last, error: (e as Error).message, broken: Date.parse(today) - Date.parse(last.asOf) >= 3 * DAY };
  }
}
