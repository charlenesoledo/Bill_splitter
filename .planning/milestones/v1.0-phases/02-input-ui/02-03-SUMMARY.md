---
phase: 02-input-ui
plan: 03
subsystem: ui
tags: [react, vitest, testing-library, shadcn, tailwind]

# Dependency graph
requires:
  - phase: 02-input-ui
    provides: App.tsx with BillAction type, useReducer state, placeholder section divs
  - phase: 02-input-ui
    provides: shadcn ui components (Button, Input, Badge)
provides:
  - PeopleSection component with controlled input, badge list, dispatch integration
  - jest-dom test setup (src/test-setup.ts) enabling toBeInTheDocument matchers
  - PEOP-01 requirement fully addressed
affects:
  - 02-04 (ItemsSection — dispatches to same reducer, similar pattern)
  - 02-05 (TipSection / TaxSection — same wiring pattern)

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Section component pattern: controlled input + dispatch + badge list + empty state
    - Per-file jsdom environment override (// @vitest-environment jsdom)
    - vitest setupFiles with @testing-library/jest-dom for DOM matchers

key-files:
  created:
    - src/components/PeopleSection.tsx
    - src/test-setup.ts
  modified:
    - src/App.tsx
    - vite.config.ts

key-decisions:
  - "jest-dom setup added via setupFiles in vite.config.ts (not per-file import) to avoid repetition across all UI test files"
  - "void dispatch suppressor removed from App.tsx — dispatch now actively used by PeopleSection"

patterns-established:
  - "Section component pattern: props = {people/items/etc, dispatch}, controlled local input state, form submit handler with trim/guard, Badge list or empty state"

requirements-completed: [PEOP-01]

# Metrics
duration: 8min
completed: 2026-03-16
---

# Phase 2 Plan 3: PeopleSection Component Summary

**Controlled name input form wired to ADD_PERSON dispatch, badge list with empty state, and jest-dom setup enabling the full @testing-library/jest-dom assertion surface across all UI tests**

## Performance

- **Duration:** ~8 min
- **Started:** 2026-03-16T23:50:00Z
- **Completed:** 2026-03-16T23:52:45Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments
- PeopleSection.tsx implements controlled input, dispatches ADD_PERSON on non-empty submit, clears input after success, renders Badge per person, shows empty state when people is empty
- App.tsx updated — placeholder div replaced with real PeopleSection wired to billInput.people and dispatch from useReducer
- All 6 PEOP-01 tests pass; build is clean

## Task Commits

Each task was committed atomically:

1. **Task 1: Implement PeopleSection.tsx** - `630d6363` (feat)
2. **Task 2: Wire PeopleSection into App.tsx** - `c5d6e1d5` (feat)

## Files Created/Modified
- `src/components/PeopleSection.tsx` - PeopleSection component (PEOP-01)
- `src/test-setup.ts` - Imports @testing-library/jest-dom for vitest DOM matchers
- `vite.config.ts` - Added setupFiles pointing to src/test-setup.ts
- `src/App.tsx` - Import + render PeopleSection; remove placeholder div; remove void dispatch suppressor

## Decisions Made
- jest-dom registered globally via `setupFiles` in vite.config.ts rather than per-test-file imports — prevents repetition for Plans 04–07 which will all need DOM matchers
- Removed `void dispatch` suppressor from App.tsx since dispatch is now actively consumed by PeopleSection

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Add @testing-library/jest-dom setup to enable toBeInTheDocument matchers**
- **Found during:** Task 1 (Implement PeopleSection.tsx — GREEN phase)
- **Issue:** 4 of 6 tests failed with "Invalid Chai property: toBeInTheDocument / toHaveValue" — jest-dom was installed but never imported in any setup file
- **Fix:** Created `src/test-setup.ts` with `import '@testing-library/jest-dom'`; added `setupFiles: ['./src/test-setup.ts']` to vitest config in vite.config.ts
- **Files modified:** src/test-setup.ts (created), vite.config.ts (modified)
- **Verification:** All 6 tests pass after fix
- **Committed in:** `630d6363` (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Essential fix — tests cannot pass without DOM matchers registered. No scope creep; setup file is minimal and benefits all future UI test files.

## Issues Encountered
- Auto-save/linter injected `import ItemsSection from '@/components/ItemsSection'` and its JSX usage into App.tsx mid-task — reverted immediately since ItemsSection doesn't exist until Plan 04. Out-of-scope change would have broken the build.

## Next Phase Readiness
- PeopleSection fully functional and tested; PEOP-01 complete
- jest-dom setup in place — Plans 04–07 can use toBeInTheDocument and related matchers without extra configuration
- Items placeholder div remains in App.tsx for Plan 04

---
*Phase: 02-input-ui*
*Completed: 2026-03-16*
