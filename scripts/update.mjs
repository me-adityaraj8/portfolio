// What the syncs share: fetching one site's numbers safely, and saying in the log how it went.
import { refresh } from '../src/lib/refresh.ts';

export const today = new Date().toISOString().slice(0, 10);

/**
 * By hand, whatever a site says goes. The daily run has nobody watching, so there an answer that can't be right is turned away.
 * The script only fails once a site has been broken for days, so one bad morning doesn't send me an email.
 */
export async function update(name, last, get, counts) {
  const { data, error, broken } = await refresh(last, get, process.env.CI ? counts : () => ({}), today);
  if (error) console.error(`${name}: ${error}. Kept the numbers from ${last.asOf}.`);
  else console.log(`${name}: ${Object.entries(counts(data)).map(([k, n]) => `${n} ${k}`).join(', ')}`);
  if (broken) process.exitCode = 1;
  return data;
}
