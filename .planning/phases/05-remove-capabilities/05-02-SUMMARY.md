---
phase: 05-remove-capabilities
plan: "02"
subsystem: reducer
tags: [react, typescript, reducer, vitest]

requires:
  - phase: 05-01
    provides: exported billReducer and RED failing tests for REMOVE_ITEM and REMOVE_PERSON

provides:
  - REMOVE_ITEM reducer case — filters items by id, people unchanged
  - REMOVE_PERSON reducer case — atomically filters people and remaps orphaned items to 'shared'
  - Extended BillAction union with REMOVE_ITEM and REMOVE_PERSON variants

affects: [06-remove-ui, any phase using BillAction dispatch]

tech-stack:
  added: []
  patterns:
    - "Atomic reducer return: REMOVE_PERSON returns people filter + items remap in a single spread, preventing intermediate render with dangling person ids"
    - "assignedTo: 'shared' as const — required to satisfy string | 'shared' union without widening"

key-files:
  created: []
  modified:
    - src/App.tsx

key-decisions:
  - "REMOVE_PERSON returns people and items in one object spread — prevents a render window where calculateBill sees items assigned to a deleted person id, which would produce NaN in proportional split calculations"
  - "Used 'shared' as const in orphan remap — satisfies the assignedTo: string | 'shared' type without type widening"

patterns-established:
  - "Atomic multi-field reducer pattern: always mutate related arrays in a single return when derived calculations depend on consistency between them"

requirements-completed: [ITEM-04, PEOP-02]

duration: 1min
completed: 2026-03-21
---

# Phase 5 Plan 02: Remove Capabilities Summary

**REMOVE_ITEM and REMOVE_PERSON reducer cases with atomic orphan reassignment — all 26 calculate.test.ts tests pass GREEN**

## Performance

- **Duration:** ~1 min
- **Started:** 2026-03-21T06:21:08Z
- **Completed:** 2026-03-21T06:21:58Z
- **Tasks:** 1
- **Files modified:** 1

## Accomplishments

- Extended BillAction union with REMOVE_ITEM and REMOVE_PERSON typed variants
- Added REMOVE_ITEM reducer case: filters items array by id, leaves people unchanged
- Added REMOVE_PERSON reducer case: atomically filters people AND remaps orphaned items to 'shared' in a single return statement, preventing NaN in proportional split calculations
- All 26 tests GREEN with zero TypeScript errors

## Task Commits

Each task was committed atomically:

1. **Task 1: Extend BillAction union and add REMOVE_ITEM + REMOVE_PERSON reducer cases** - `202e641b` (feat)

**Plan metadata:** (docs commit — see below)

## Files Created/Modified

- `src/App.tsx` — BillAction union extended with two new action variants; billReducer extended with REMOVE_ITEM and REMOVE_PERSON cases

## Decisions Made

- REMOVE_PERSON uses a single return statement combining `people: state.people.filter(...)` and `items: remainingItems` — this prevents any intermediate render where items still reference a now-deleted person id, which would cause NaN in calculateBill's proportional division
- Used `'shared' as const` in the orphan remap to satisfy the `assignedTo: string | 'shared'` type discriminant without widening to plain string

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Reducer logic complete; ITEM-04 and PEOP-02 requirements satisfied
- Phase 6 can now wire remove buttons in UI to dispatch REMOVE_ITEM and REMOVE_PERSON actions
- No blockers

---
*Phase: 05-remove-capabilities*
*Completed: 2026-03-21*
