---
phase: 02-input-ui
plan: "02"
subsystem: ui
tags: [react, useReducer, typescript, tailwind]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: BillInput/BillItem/Person/TipSplitMode/TaxSplitMode types and calculateBill function
  - phase: 02-input-ui-01
    provides: parseDollarsToCents utility and test infrastructure for Wave 3 components
provides:
  - BillAction discriminated union (6 action types) exported from App.tsx for section components
  - billReducer managing complete BillInput state
  - App.tsx useReducer state machine as single source of truth
  - Section layout skeleton with 4 placeholder divs (people, items, tip, tax)
  - calculateBill wired via useMemo with people.length > 0 guard
affects:
  - 02-03 (PeopleSection — imports BillAction, receives dispatch prop)
  - 02-04 (ItemsSection — imports BillAction, receives dispatch prop)
  - 02-05 (TipSection/TaxSection — imports BillAction, receives dispatch prop)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "useReducer as single state owner for BillInput (no external state library)"
    - "BillAction discriminated union exported for downstream dispatch typing"
    - "useMemo with people.length guard to avoid divide-by-zero in proportional splits"
    - "Placeholder section divs with data-section attributes for Wave 3 replacement"

key-files:
  created: []
  modified:
    - src/App.tsx

key-decisions:
  - "void dispatch pattern used to suppress unused-variable TS error until Wave 3 wires section components"
  - "Person import removed from App.tsx (unused directly — used indirectly via BillInput state shape)"

patterns-established:
  - "Pattern 1: BillAction exported from App.tsx — section components import this type for dispatch prop typing"
  - "Pattern 2: calculateBill never called with empty people array — guard at useMemo level"

requirements-completed: [PEOP-01, ITEM-01, ITEM-02, ITEM-03, TIP-01, TIP-02, TIP-03, TAX-01, TAX-02]

# Metrics
duration: 1min
completed: 2026-03-16
---

# Phase 02 Plan 02: App.tsx useReducer State Machine Summary

**useReducer-based BillInput state machine in App.tsx with exported BillAction discriminated union (6 actions), calculateBill wired via useMemo with people guard, and section layout skeleton**

## Performance

- **Duration:** 1 min
- **Started:** 2026-03-16T23:47:44Z
- **Completed:** 2026-03-16T23:48:44Z
- **Tasks:** 1
- **Files modified:** 1

## Accomplishments
- Replaced shell App.tsx with full useReducer implementation managing BillInput state
- Exported BillAction type (ADD_PERSON, ADD_ITEM, SET_TIP_PERCENT, SET_TIP_SPLIT_MODE, SET_TAX_CENTS, SET_TAX_SPLIT_MODE) for section component dispatch typing
- Wired calculateBill via useMemo with people.length > 0 guard to prevent divide-by-zero
- Layout skeleton matches UI-SPEC: max-w-md mx-auto px-4 py-12, 4 data-section placeholder divs

## Task Commits

Each task was committed atomically:

1. **Task 1: Implement App.tsx with useReducer, billReducer, and section layout** - `f0809621` (feat)

**Plan metadata:** (docs commit to follow)

## Files Created/Modified
- `src/App.tsx` - Full useReducer state machine: BillAction union, billReducer (6 action handlers), initialState, useMemo calculateBill guard, UI-SPEC compliant layout

## Decisions Made
- Removed `Person` from type imports (unused directly in App.tsx — state shape handles it via BillInput); TypeScript strict mode requires removing unused imports
- Used `void dispatch` to suppress TS6133 unused-variable error for dispatch (will be passed to section components in Wave 3)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Removed unused Person import and suppressed unused dispatch**
- **Found during:** Task 1 (build verification)
- **Issue:** TypeScript strict mode errors: `Person` declared but never used (TS6196), `dispatch` declared but value never read (TS6133) — build failed with 2 errors
- **Fix:** Removed Person from import statement; added `void dispatch` to suppress error until Wave 3 wires section components
- **Files modified:** src/App.tsx
- **Verification:** npm run build exits 0, all 10 acceptance criteria pass
- **Committed in:** f0809621 (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (Rule 1 — TypeScript strict errors blocking build)
**Impact on plan:** Fix was necessary for `npm run build` to exit 0. No scope creep, no behavioral changes.

## Issues Encountered
- TypeScript strict mode (TS6196/TS6133) caught two unused symbols in the plan's provided code template. Both were legitimate errors requiring auto-fix to satisfy the must_have `npm run build exits 0`.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- App.tsx state contract is fully established: BillAction exported, dispatch typed, BillInput shape locked
- Plans 03/04/05 (PeopleSection, ItemsSection, TipSection/TaxSection) can now import BillAction and type their dispatch props
- Phase 1 engine tests remain GREEN (12/12 passing)
- npm run build exits 0

---
*Phase: 02-input-ui*
*Completed: 2026-03-16*
