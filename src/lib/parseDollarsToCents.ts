/**
 * Converts a user-typed dollar string to integer cents.
 * Handles iOS locale comma separator, partial entries, and non-numeric input.
 *
 * Examples:
 *   '12.99' → 1299
 *   '12,99' → 1299  (iOS decimal comma)
 *   ''      → 0
 *   'abc'   → 0
 *   '1.'    → 100
 */
export function parseDollarsToCents(raw: string): number {
  // Normalize iOS decimal comma to period
  const normalized = raw.replace(',', '.').replace(/[^0-9.]/g, '')
  const value = parseFloat(normalized)
  return isNaN(value) ? 0 : Math.round(value * 100)
}
