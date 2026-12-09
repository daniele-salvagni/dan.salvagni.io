// Frontmatter dates (`2025-11-12`) are parsed as UTC midnight, so format them in
// UTC too. Otherwise the day can shift depending on the build machine's time zone.

/** `08.2026`, used in post lists. */
export const formatMonth = (date: Date) =>
  `${String(date.getUTCMonth() + 1).padStart(2, '0')}.${date.getUTCFullYear()}`;

/** `20 October 2025`, used in article meta. */
export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
