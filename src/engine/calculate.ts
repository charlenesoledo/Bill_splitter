import type { BillInput, BillResult, PersonTotal } from './types'
import { distributeEqually, distributeProportionally } from './rounding'

/**
 * Identify people who received an extra cent during distribution.
 * shares[i] > floors[i] means index i absorbed a remainder cent.
 * Returns formatted strings like "Alice +$0.01".
 */
function absorberNames(
  shares: number[],
  floors: number[],
  people: { name: string }[]
): string[] {
  return people
    .filter((_, i) => shares[i] > floors[i])
    .map(p => `${p.name} +$0.01`)
}

export function calculateBill(input: BillInput): BillResult {
  const { people, items, tipPercent, tipSplitMode, taxCents, taxSplitMode } = input

  // ─── Step 1: Compute billTotalCents (sum of all item prices) ─────────────
  const billTotalCents = items.reduce((sum, item) => sum + item.priceCents, 0)

  // ─── Step 2: Compute tip total in integer cents ───────────────────────────
  // Math.round converts the float multiplication result back to an integer cent
  const tipTotalCents = Math.round(billTotalCents * tipPercent / 100)

  // ─── Step 3: Compute per-person subtotals ─────────────────────────────────
  //
  // Each person starts at 0 cents. Assigned items add their full price.
  // Shared items are split equally via distributeEqually.

  // Initialize subtotals map
  const subtotals: Record<string, number> = {}
  for (const person of people) {
    subtotals[person.id] = 0
  }

  for (const item of items) {
    if (item.assignedTo === 'shared') {
      // Distribute the shared item equally among all people
      const shares = distributeEqually(item.priceCents, people.length)
      people.forEach((person, i) => {
        subtotals[person.id] += shares[i]
      })
    } else {
      // Assigned to one person — full price to that person
      if (subtotals[item.assignedTo] !== undefined) {
        subtotals[item.assignedTo] += item.priceCents
      }
    }
  }

  // ─── Step 4: Distribute tip ───────────────────────────────────────────────
  const subtotalWeights = people.map(p => subtotals[p.id])
  const tipShares =
    tipSplitMode === 'proportional'
      ? distributeProportionally(tipTotalCents, subtotalWeights)
      : distributeEqually(tipTotalCents, people.length)

  // ─── Step 5: Distribute tax ───────────────────────────────────────────────
  const taxShares =
    taxSplitMode === 'proportional'
      ? distributeProportionally(taxCents, subtotalWeights)
      : distributeEqually(taxCents, people.length)

  // ─── Step 4.5: Compute tip absorbers for roundingNote ────────────────────
  // For equal distribution: every person's floor is Math.floor(tipTotalCents / n)
  // For proportional: each person's floor is Math.floor((weight / weightSum) * tipTotalCents)
  const tipFloors =
    tipSplitMode === 'proportional'
      ? subtotalWeights.map(w => {
          const weightSum = subtotalWeights.reduce((a, b) => a + b, 0)
          return weightSum === 0
            ? Math.floor(tipTotalCents / people.length)
            : Math.floor((w / weightSum) * tipTotalCents)
        })
      : Array(people.length).fill(Math.floor(tipTotalCents / people.length))

  const tipAbsorbers = absorberNames(tipShares, tipFloors, people)

  // ─── Step 5.5: Compute tax absorbers for roundingNote ────────────────────
  const taxFloors =
    taxSplitMode === 'proportional'
      ? subtotalWeights.map(w => {
          const weightSum = subtotalWeights.reduce((a, b) => a + b, 0)
          return weightSum === 0
            ? Math.floor(taxCents / people.length)
            : Math.floor((w / weightSum) * taxCents)
        })
      : Array(people.length).fill(Math.floor(taxCents / people.length))

  const taxAbsorbers = absorberNames(taxShares, taxFloors, people)

  // Collect all absorber events; if both tip and tax had remainders, both are listed
  const allAbsorbers = [...tipAbsorbers, ...taxAbsorbers]
  const roundingNote: string | null =
    allAbsorbers.length > 0 ? `Rounding: ${allAbsorbers.join(', ')}` : null

  // ─── Step 6: Build per-person totals ─────────────────────────────────────
  const perPerson: PersonTotal[] = people.map((person, i) => {
    const subtotalCents = subtotals[person.id]
    const tipCentsForPerson = tipShares[i]
    const taxCentsForPerson = taxShares[i]
    return {
      personId: person.id,
      name: person.name,
      subtotalCents,
      tipCents: tipCentsForPerson,
      taxCents: taxCentsForPerson,
      totalCents: subtotalCents + tipCentsForPerson + taxCentsForPerson,
    }
  })

  // ─── Step 7: Compute grand total ─────────────────────────────────────────
  // grandTotalCents is derived from perPerson totals (the source of truth for
  // rounding). This guarantees grandTotalCents === sum(perPerson[].totalCents).
  const grandTotalCents = perPerson.reduce((sum, p) => sum + p.totalCents, 0)

  return {
    perPerson,
    billTotalCents,
    tipTotalCents,
    taxTotalCents: taxCents,
    grandTotalCents,
    roundingNote,
  }
}
