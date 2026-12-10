/** Early work has no case-study page, so nothing should link to one. */
export function caseHref(id: string, kind: string): string | undefined {
  return kind === 'early' ? undefined : `/work/${id}`;
}
