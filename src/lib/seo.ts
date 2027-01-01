/** A site-relative path as a full URL, which link previews need. */
export function absoluteUrl(path: string, site: string | URL | undefined) {
  return site ? new URL(path, site).href : path;
}

/** Coding profile URLs from the handles in cp.json. */
export function profileLinks(h: { codeforces: string; leetcode: string; codolio: string }) {
  return [
    `https://codeforces.com/profile/${h.codeforces}`,
    `https://leetcode.com/u/${h.leetcode}/`,
    `https://codolio.com/profile/${h.codolio}`,
  ];
}

/** Who this site is about, in the schema.org form search engines read. */
export function personJsonLd(p: { name: string; url: string; email: string; jobTitle: string; school: string; sameAs: string[] }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name,
    url: p.url,
    email: `mailto:${p.email}`,
    jobTitle: p.jobTitle,
    alumniOf: { '@type': 'CollegeOrUniversity', name: p.school },
    sameAs: p.sameAs,
  };
}

/** The trail from the home page to this one, which search results can show in place of the bare URL. */
export function breadcrumbJsonLd(trail: { name: string; path: string }[], site: string | URL | undefined) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: absoluteUrl(c.path, site) })),
  };
}

/** "https://x.com/w_adi_" as "@w_adi_", the form X cards credit a page to. */
export const xHandle = (url: string) => `@${new URL(url).pathname.split('/').filter(Boolean)[0]}`;
