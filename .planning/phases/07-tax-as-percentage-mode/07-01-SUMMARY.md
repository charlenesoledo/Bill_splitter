---
phase: 07-tax-as-percentage-mode
plan: 01
subsystem: testing
tags: [vitest, react-testing-library, tdd, tax, percent-mode]

# Dependency graph
requires:
  - phase: 06-flexible-tip-input
    provides: blur-dispatch pattern established for % mode inputs
provides:
  - "8-test RED suite for TAX-03 in src/components/TaxSection.test.tsx"
  - "Failing gate that blocks Plan 02 implementation from shipping untested"
affects:
  - 07-02: implementation plan depends on these tests going green

# Tech tracking
tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified:
    - src/components/TaxSection.test.tsx

key-decisions:
  - "All TAX-03 render calls use billTotalCents=10000 ($100.00) — makes math verifiable: 8.5% = exactly 850 cents, 150% clamped = exactly 10000 cents"
  - "Used @ts-expect-error on all new render calls — TaxSection does not yet accept billTotalCents prop, suppresses type error without breaking existing tests"
  - "Dollar mode blur test (Test 3) passes RED — existing TaxSection already handles dollar blur; this is expected and acceptable since the feature (dollar mode unchanged) is already correct"

patterns-established: []

requirements-completed: []

# Metrics
duration: 1min
completed: 2026-03-27
---

# Phase 7 Plan 01: Tax % Mode — RED Test Suite Summary

**8 failing unit tests for TAX-03 percent-mode tax input, establishing a green-gate before any implementation ships**

## Performance

- **Duration:** 1 min
- **Started:** 2026-03-27T08:51:43Z
- **Completed:** 2026-03-27T08:52:50Z
- **Tasks:** 1
- **Files modified:** 1

## Accomplishments
- Appended `describe('TaxSection (TAX-03 — tax % mode)')` with 8 test cases to TaxSection.test.tsx
- All 10 existing TAX-01/TAX-02/INT-01 tests continue to pass (no regressions)
- 7 of 8 TAX-03 tests fail RED — component lacks `$`/`%` mode toggle and `billTotalCents` prop
- 1 TAX-03 test (dollar mode blur) passes — existing dollar blur behavior is already correct; this is expected and acceptable

## Task Commits

Each task was committed atomically:

1. **Task 1: Append TAX-03 describe block to TaxSection.test.tsx (RED phase)** - `f1a22355` (test)

**Plan metadata:** (docs commit below)

## Files Created/Modified
- `src/components/TaxSection.test.tsx` - Appended 8-test TAX-03 describe block covering mode toggle presence, default dollar mode, dollar blur dispatch, % blur with billTotalCents conversion, integer-only dispatch assertion, mode-switch clear, NaN fallback, and percent clamping

## Decisions Made
- All TAX-03 render calls use `billTotalCents={10000}` ($100.00) — makes math verifiable: 8.5% = exactly 850 cents, 150% clamped = exactly 10000 cents
- Used `// @ts-expect-error` on all new render calls — TaxSection does not yet accept `billTotalCents` prop; suppresses type error without breaking existing tests
- Dollar mode blur test (Test 3) passes in RED — existing dollar blur is already correct, so 1/8 tests passing is expected and consistent with the plan's stated RED expectation for "TaxSection does not yet accept billTotalCents prop"

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- RED gate established: Plan 02 implementation must make all 8 TAX-03 tests pass
- TaxSection.tsx needs: `billTotalCents` prop, `$`/`%` mode toggle (ToggleGroup), percent input (placeholder `0`), blur handler computing `Math.round(pct * billTotalCents / 100)` clamped to [0, 100]%, and mode-switch dispatch of `SET_TAX_CENTS: 0`

---
*Phase: 07-tax-as-percentage-mode*
*Completed: 2026-03-27*
