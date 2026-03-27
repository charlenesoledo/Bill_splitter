---
phase: 05-remove-capabilities
plan: 01
subsystem: testing
tags: [vitest, react-testing-library, tdd, reducer, wave-0]

# Dependency graph
requires:
  - phase: 04-baseline-fixes-and-engine-extension
    provides: billReducer in App.tsx, TaxSection sync fix
provides:
  - Failing RED tests for REMOVE_ITEM reducer behavior (ITEM-04)
  - Failing RED tests for REMOVE_PERSON atomic orphan reassignment (PEOP-02)
  - Failing RED tests for remove buttons in PeopleSection and ItemsSection
  - billReducer exported from App.tsx (no new cases — export only)
affects: [05-02, 05-03]

# Tech tracking
tech-stack:
  added: []
  patterns: [Wave-0 TDD scaffold — tests written before implementation, @ts-expect-error for intentional RED state on unknown action types]

key-files:
  created: []
  modified:
    - src/engine/calculate.test.ts
    - src/components/PeopleSection.test.tsx
    - src/components/ItemsSection.test.tsx
    - src/App.tsx

key-decisions:
  - "Used @ts-expect-error comments instead of raw TypeScript errors to allow test files to parse while still producing runtime failures (RED state)"
  - "billReducer exported from App.tsx in the same commit as the reducer tests — export only, no new reducer cases"
  - "sampleItems BillItem fixture added to ItemsSection.test.tsx top-level scope for reuse across tests"

patterns-established:
  - "Wave-0 TDD: all failing tests written before any production code, so implementation plans (05-02, 05-03) can make tests GREEN"
  - "@ts-expect-error RED pattern: suppress TypeScript errors on unknown action types to enable runtime test failures"

requirements-completed: [ITEM-04, PEOP-02]

# Metrics
duration: 5min
completed: 2026-03-21
---

# Phase 5 Plan 01: Remove Capabilities — Failing Tests (Wave 0) Summary

**15 failing RED tests scaffolded across three files covering REMOVE_ITEM reducer, REMOVE_PERSON atomic orphan reassignment, and remove buttons in PeopleSection and ItemsSection**

## Performance

- **Duration:** ~5 min
- **Started:** 2026-03-21T14:18:00Z
- **Completed:** 2026-03-21T14:19:30Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- 9 new failing reducer tests for REMOVE_ITEM (3 tests) and REMOVE_PERSON (6 tests including orphan reassignment and post-removal NaN/rounding invariant checks) added to calculate.test.ts
- 3 new failing UI tests for remove button rendering and REMOVE_PERSON dispatch added to PeopleSection.test.tsx
- 3 new failing UI tests for remove button rendering and REMOVE_ITEM dispatch added to ItemsSection.test.tsx
- billReducer exported from App.tsx so import resolves — no new reducer cases added
- All 38 pre-existing tests remain GREEN

## Task Commits

Each task was committed atomically:

1. **Task 1: Add REMOVE_ITEM and REMOVE_PERSON reducer tests** - `c4cbcdb0` (test)
2. **Task 2: Add PEOP-02 remove button tests to PeopleSection** - `48ac5ca0` (test)
3. **Task 3: Add ITEM-04 remove button tests to ItemsSection** - `709f8886` (test)

_Note: TDD Wave-0 tasks use `test` commit type — these are all failing RED tests only._

## Files Created/Modified

- `src/engine/calculate.test.ts` - Added import for billReducer from @/App, REMOVE_ITEM describe block (3 tests), REMOVE_PERSON describe block (6 tests including post-removal calculateBill invariants)
- `src/components/PeopleSection.test.tsx` - Added PEOP-02 describe block (3 tests: render, dispatch, no ADD_PERSON side-effect)
- `src/components/ItemsSection.test.tsx` - Added sampleItems fixture, ITEM-04 describe block (3 tests: render, dispatch, no ADD_ITEM side-effect)
- `src/App.tsx` - Added `export` keyword to billReducer function declaration only

## Decisions Made

- Used `@ts-expect-error` comments on billReducer calls with unknown action types so the test files parse cleanly and fail at runtime (not at TypeScript parse time). This gives clearer RED state than a file-level TS error.
- The `billReducer` export was added in Task 1's commit (same commit as the tests that import it). No new reducer cases were added — the default branch returns state unchanged, causing tests to fail.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- All 15 RED tests are in place for Phase 5 Wave 1 implementation
- Plan 05-02 will add REMOVE_ITEM and REMOVE_PERSON to the BillAction union and billReducer in App.tsx
- Plan 05-03 will add remove buttons to PeopleSection.tsx and ItemsSection.tsx
- Blocker from STATE.md is addressed: orphan reassignment test (`reassigns orphaned items to shared (not dropped)`) is explicitly in the RED suite

---
*Phase: 05-remove-capabilities*
*Completed: 2026-03-21*

## Self-Check: PASSED

- 05-01-SUMMARY.md: FOUND
- src/engine/calculate.test.ts: FOUND
- src/components/PeopleSection.test.tsx: FOUND
- src/components/ItemsSection.test.tsx: FOUND
- Commit c4cbcdb0: FOUND
- Commit 48ac5ca0: FOUND
- Commit 709f8886: FOUND
