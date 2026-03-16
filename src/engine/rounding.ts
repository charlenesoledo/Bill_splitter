/**
 * Distribute totalCents equally among count recipients.
 * Remainder cents go to the first recipients (index 0, 1, ..., remainder-1).
 * Guarantees: sum(result) === totalCents
 */
export function distributeEqually(totalCents: number, count: number): number[] {
  if (count === 0) return [];
  const base = Math.floor(totalCents / count);
  const remainder = totalCents - base * count;
  return Array.from({ length: count }, (_, i) =>
    i < remainder ? base + 1 : base
  );
}

/**
 * Distribute totalCents proportionally by weights (each weight is an integer — cents).
 * Uses the largest-remainder method to guarantee: sum(result) === totalCents.
 *
 * Zero-subtotal guard: if all weights are 0, falls back to equal distribution.
 */
export function distributeProportionally(
  totalCents: number,
  weights: number[]
): number[] {
  if (weights.length === 0) return [];

  const weightSum = weights.reduce((a, b) => a + b, 0);

  // NaN guard: zero-subtotal falls back to equal split
  if (weightSum === 0) {
    return distributeEqually(totalCents, weights.length);
  }

  // Step 1: floor each person's exact share
  const shares = weights.map(w => Math.floor((w / weightSum) * totalCents));
  const allocated = shares.reduce((a, b) => a + b, 0);
  const remainder = totalCents - allocated;

  // Step 2: rank by fractional remainder (descending)
  const fractionals = weights.map((w, i) => ({
    index: i,
    frac: (w / weightSum) * totalCents - shares[i],
  }));
  fractionals.sort((a, b) => b.frac - a.frac);

  // Step 3: award remaining cents one-by-one to largest-remainder recipients
  for (let i = 0; i < remainder; i++) {
    shares[fractionals[i].index] += 1;
  }

  return shares;
}
