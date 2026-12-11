/**
 * Experience and education on one timeline: each entry becomes a stop, dated by the year
 * it began, newest first. Stops keep the entry they came from, so the page can show it.
 */
type Dated = { years: string };
export type Stop<W extends Dated, S extends Dated> =
  | { kind: 'work'; year: string; current: boolean; anchor?: string; item: W }
  | { kind: 'study'; year: string; current: boolean; anchor?: string; item: S };

const began = (years: string) => years.match(/\d{4}/)?.[0] ?? '';
const ongoing = (years: string) => /present/i.test(years);

export function journey<W extends Dated, S extends Dated>(work: W[], study: S[]): Stop<W, S>[] {
  const stops: Stop<W, S>[] = [
    ...work.map((item) => ({ kind: 'work' as const, year: began(item.years), current: ongoing(item.years), item })),
    ...study.map((item) => ({ kind: 'study' as const, year: began(item.years), current: ongoing(item.years), item })),
  ];
  stops.sort((a, b) => b.year.localeCompare(a.year));
  // Links from elsewhere on the site point at #education; it now lands on the newest school.
  const school = stops.find((s) => s.kind === 'study');
  if (school) school.anchor = 'education';
  return stops;
}
