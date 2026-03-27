---
phase: 07-tax-as-percentage-mode
plan: 02
subsystem: ui
tags: [react, vitest, typescript, tax, percentage-mode, toggle]

# Dependency graph
requires:
  - phase: 07-01
    provides: RED TAX-03 test suite (18 tests, 8 failing) and @ts-expect-error stubs for billTotalCents prop
  - phase: 04-baseline-fixes-and-engine-extension
    provides: TaxSection prop-drift fix (zero-reset useEffect guard) that this plan builds on
provides:
  - billTotalCents useMemo in App.tsx derived from billInput.items
  - billTotalCents prop threaded from App.tsx → TaxSection
  - taxInputMode local state ('$' | '%') in TaxSection
  - % input branch with blur-dispatch conversion (Math.round(percent * billTotalCents / 100))
  - handleModeChange with deselect guard and display/engine reset on mode switch
  - All 18 TaxSection tests passing (TAX-03 GREEN)
affects:
  - future tax-related phases
  - any phase touching TaxSection or App.tsx prop interface

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Blur-dispatch pattern extended to % mode input — onChange updates display only, dispatch fires on blur"
    - "billTotalCents derived via dedicated useMemo from billInput.items (not from calculateBill result) to avoid null when no people added"
    - "Mode toggle deselect guard: if (!val) return — Radix ToggleGroup fires onValueChange('') on deselect, must be ignored"
    - "Integer-cent contract enforced via Math.round — never dispatch float as taxCents"
    - "Locale-safe percentage parsing: parseFloat(display.replace(',', '.')) handles locale commas"
    - "Percent clamped to [0, 100] using Math.min/Math.max before conversion"

key-files:
  created: []
  modified:
    - src/App.tsx
    - src/components/TaxSection.tsx

key-decisions:
  - "billTotalCents derived from billInput.items directly (not from calculateBill result) — calculateBill returns null when no people added, causing silent failures in tax % entry before any person is added"
  - "taxInputMode is local state in TaxSection — not added to BillInput or reducer; no need to persist toggle state across sessions"
  - "Switching modes dispatches SET_TAX_CENTS: 0 and clears display — prevents stale dollar value being re-interpreted as percentage or vice versa"
  - "% input uses w-24 width and '0' placeholder; $ input uses full width and '0.00' placeholder — per UI-SPEC contract"

patterns-established:
  - "TaxSection % mode: same blur-dispatch pattern as TipSection custom % input"

requirements-completed: [TAX-03]

# Metrics
duration: ~15min
completed: 2026-03-27
---

# Phase 7 Plan 02: Tax as Percentage Mode Summary

**Tax % input mode added to TaxSection via $ / % ToggleGroup, converting typed percentage to integer cents on blur using `Math.round(percent * billTotalCents / 100)` — all 18 TaxSection tests passing, full suite green**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-03-27T08:53:43Z
- **Completed:** 2026-03-27
- **Tasks:** 2 auto + 1 checkpoint (human-verified)
- **Files modified:** 2

## Accomplishments

- Added `billTotalCents` useMemo to App.tsx (derived from `billInput.items`) and threaded it as a prop to TaxSection
- Implemented full % input mode in TaxSection: mode toggle, % input branch, blur-dispatch conversion, mode-switch reset
- Turned 8 RED TAX-03 tests GREEN; all 18 TaxSection tests pass and full suite is green
- Human-verified: mode toggle visible, label/placeholder changes, dollar mode unchanged, % mode computes correct tax in summary

## Task Commits

Each task was committed atomically:

1. **Task 1: Thread billTotalCents prop from App.tsx to TaxSection** - `3a392567` (feat)
2. **Task 2: Implement % mode in TaxSection (GREEN phase)** - `386da98e` (feat)

## Files Created/Modified

- `src/App.tsx` - Added `billTotalCents` useMemo above `calculateBill`; passed prop to TaxSection render call
- `src/components/TaxSection.tsx` - Added `billTotalCents` prop, `taxInputMode` local state, % input branch, `handleModeChange`, updated JSX with mode toggle and conditional input

## Decisions Made

- `billTotalCents` derived from `billInput.items` directly (not from `calculateBill` result) — `calculateBill` returns null when no people are added, which would cause silent failures when entering tax % before adding anyone
- `taxInputMode` kept as local state in TaxSection — no reason to persist mode selection in reducer state across sessions
- Switching modes dispatches `SET_TAX_CENTS: 0` and clears display — prevents stale value from one mode being silently re-interpreted in the other
- % input clamped to [0, 100] before conversion — matches plan spec; >100% clamped to billTotalCents exactly

## Deviations from Plan

None — plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- TAX-03 is complete and human-verified
- TaxSection and App.tsx are stable, typed cleanly, all tests green
- Phase 07 is complete — no known blockers for future phases

---
*Phase: 07-tax-as-percentage-mode*
*Completed: 2026-03-27*
