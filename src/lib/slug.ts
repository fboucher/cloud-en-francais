/**
 * Same rules Statiq used to build file names and tag URLs:
 * lower case, spaces become "-", punctuation removed, accents kept.
 * e.g. "2019-05-04-Comment faire ... déploiement" -> "2019-05-04-comment-faire-...-déploiement"
 */
export function statiqSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\p{L}\p{N}.\-]/gu, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '');
}
