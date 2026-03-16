---
phase: 01-foundation
plan: 02
subsystem: testing
tags: [typescript, vitest, integer-cents, rounding, calculation-engine]

# Dependency graph
requires:
  - phase: 01-foundation-01
    provides: "Vite+React+TypeScript scaffold, Vitest config, 12 RED test stubs in src/engine/calculate.test.ts"
provides:
  - Pure TypeScript calculation engine (types.ts, rounding.ts, calculate.ts) with all 12 tests GREEN
  - BillInput, BillItem, Person, PersonTotal, BillResult type definitions
  - distributeEqually and distributeProportionally (largest-remainder) rounding utilities
  - calculateBill pure function: correct per-person totals, rounding invariant, NaN guard, proportional splits
affects: [02-ui, all-future-phases]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Integer-cent arithmetic throughout engine — no floats in storage or computation
    - Largest-remainder algorithm for all splits (equal and proportional) — guarantees sum(perPerson) === grandTotal
    - NaN guard in distributeProportionally: zero-weightSum falls back to distributeEqually
    - grandTotalCents derived from perPerson.reduce (not computed independently) — preserves rounding invariant
    - Engine files have zero React imports — pure TypeScript, fully portable and testable

key-files:
  created:
    - src/engine/types.ts
    - src/engine/rounding.ts
    - src/engine/calculate.ts
  modified: []

key-decisions:
  - "grandTotalCents derived from perPerson.reduce(...) rather than billTotalCents + tipTotalCents + taxTotalCents — guarantees rounding invariant by construction"
  - "Shared items split via distributeEqually (not proportional) — equal split regardless of each person's subtotal"
  - "tipTotalCents computed with Math.round (not Math.floor) on bill * tipPercent / 100 — matches test expectation SC-5: 2800 * 15/100 = 420"

patterns-established:
  - "Pattern: All monetary values are integer cents — types.ts enforces priceCents: number with comment 'integer cents, never a float'"
  - "Pattern: distributeProportionally always has NaN guard — check weightSum === 0 before division"
  - "Pattern: Engine functions are pure — same input always produces same output, no side effects, no React"

requirements-completed: []

# Metrics
duration: 2min
completed: 2026-03-16
---

# Phase 1 Plan 02: Calculation Engine Implementation Summary

**Pure TypeScript bill-splitting engine with integer-cent arithmetic, largest-remainder rounding, and NaN guards — all 12 Vitest test cases GREEN**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-16T09:01:33Z
- **Completed:** 2026-03-16T09:03:11Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments
- `src/engine/types.ts`: All type contracts exported (BillInput, BillItem, Person, PersonTotal, BillResult, TipSplitMode, TaxSplitMode)
- `src/engine/rounding.ts`: distributeEqually and distributeProportionally with largest-remainder algorithm and zero-weightSum NaN guard
- `src/engine/calculate.ts`: calculateBill pure function — 12/12 Vitest tests GREEN, npm run build exits 0, zero React imports

## Task Commits

Each task was committed atomically:

1. **Task 1: Create src/engine/types.ts and src/engine/rounding.ts** - `f501ce34` (feat)
2. **Task 2: Implement calculateBill in src/engine/calculate.ts** - `f3f376f8` (feat)

**Plan metadata:** (docs commit below)

## Files Created/Modified
- `src/engine/types.ts` - BillInput, BillItem, Person, PersonTotal, BillResult, TipSplitMode, TaxSplitMode type definitions
- `src/engine/rounding.ts` - distributeEqually and distributeProportionally (largest-remainder) with NaN guard
- `src/engine/calculate.ts` - calculateBill pure function wiring types and rounding utilities

## Decisions Made
- `grandTotalCents` is derived from `perPerson.reduce(...)` rather than independently as `billTotalCents + tipTotalCents + taxTotalCents`. This guarantees the rounding invariant by construction — any remainder-cent allocations that result in fractional-cent drift are captured in the per-person totals and summed exactly.
- Shared items are split via `distributeEqually` (equal split among all people), not proportional — this matches the test expectations for SC-2 and SC-5.
- `tipTotalCents` uses `Math.round(billTotalCents * tipPercent / 100)` not `Math.floor` — SC-5 single-person test expects 420 for 2800 * 15/100 = 420.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- All 12 engine tests GREEN, build clean, engine is pure TypeScript with zero UI coupling
- Phase 2 can wire any React UI to `calculateBill(input: BillInput): BillResult` directly
- Engine correctness is fully validated — proportional/equal tip+tax splits, rounding invariant, NaN guard, single-person edge case all verified

---
*Phase: 01-foundation*
*Completed: 2026-03-16*

## Self-Check: PASSED

- src/engine/types.ts: FOUND
- src/engine/rounding.ts: FOUND
- src/engine/calculate.ts: FOUND
- .planning/phases/01-foundation/01-02-SUMMARY.md: FOUND
- Commit f501ce34: FOUND
- Commit f3f376f8: FOUND
