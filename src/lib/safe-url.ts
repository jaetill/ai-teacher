/**
 * The link if it is a normal web address, otherwise undefined.
 *
 * Use it for every href that comes from the database. React renders a
 * `javascript:` address as it is, and clicking one runs code on this page.
 */
export function webUrl(url: string | null | undefined): string | undefined {
  return url && /^https?:\/\//i.test(url.trim()) ? url.trim() : undefined;
}
