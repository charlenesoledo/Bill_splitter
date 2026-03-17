---
phase: 02-input-ui
plan: 01
subsystem: testing
tags: [vitest, testing-library, react, shadcn, jsdom, tdd]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: calculation engine (calculate.ts, types.ts) that component tests will exercise
provides:
  - Wave 0 RED test stubs for all 4 Phase 2 UI components (26 tests total)
  - parseDollarsToCents utility with 8 GREEN unit tests
  - shadcn toggle-group, input, label, badge components installed
  - jsdom test environment configured via per-file override
affects:
  - 02-02 (PeopleSection implementation — will turn RED → GREEN)
  - 02-03 (ItemsSection implementation — will turn RED → GREEN)
  - 02-04 (TipSection implementation — will turn RED → GREEN)
  - 02-05 (TaxSection implementation — will turn RED → GREEN)

# Tech tracking
tech-stack:
  added:
    - "@testing-library/react ^16.3.2"
    - "@testing-library/user-event ^14.6.1"
    - "@testing-library/jest-dom ^6.9.1"
    - "jsdom ^29.0.0"
  patterns:
    - "Per-file jsdom environment via // @vitest-environment jsdom comment (preserves global node environment for pure-function tests)"
    - "TDD RED wave: test files exist before component implementation files"
    - "parseDollarsToCents: normalize → parseFloat → Math.round pattern for dollar string conversion"

key-files:
  created:
    - src/lib/parseDollarsToCents.ts
    - src/lib/parseDollarsToCents.test.ts
    - src/components/PeopleSection.test.tsx
    - src/components/ItemsSection.test.tsx
    - src/components/TipSection.test.tsx
    - src/components/TaxSection.test.tsx
    - src/components/ui/toggle-group.tsx
    - src/components/ui/toggle.tsx
    - src/components/ui/input.tsx
    - src/components/ui/label.tsx
    - src/components/ui/badge.tsx
  modified:
    - package.json (added @testing-library/*, jsdom devDependencies)

key-decisions:
  - "Per-file jsdom override (// @vitest-environment jsdom) chosen over global config change to preserve Phase 1 node environment"
  - "parseDollarsToCents uses replace(',', '.') before stripping non-numeric chars to handle iOS locale comma decimal separator"

patterns-established:
  - "Wave 0 TDD: All component test files must exist (RED) before any component is implemented"
  - "Component test files use @vitest-environment jsdom per-file; pure utility tests run in node"
  - "Dollar input parsing always goes through parseDollarsToCents — never parseFloat directly in components"

requirements-completed: [PEOP-01, ITEM-01, ITEM-02, ITEM-03, TIP-01, TIP-02, TIP-03, TAX-01, TAX-02]

# Metrics
duration: 3min
completed: 2026-03-16
---

# Phase 2 Plan 01: Test Infrastructure + Wave 0 RED Stubs Summary

**parseDollarsToCents utility (8 GREEN tests) + 4 Wave 0 RED component test stubs (26 tests) + shadcn toggle-group, input, label, badge via per-file jsdom override**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-16T15:41:44Z
- **Completed:** 2026-03-16T15:44:53Z
- **Tasks:** 2
- **Files modified:** 12

## Accomplishments

- Installed @testing-library/react, user-event, jest-dom, jsdom without touching vite.config.ts global environment
- Implemented and tested parseDollarsToCents with 8 edge cases (iOS comma, empty string, NaN, partial entry)
- Created 4 RED component test stubs (26 tests) covering all PEOP/ITEM/TIP/TAX requirements — all fail with "Failed to resolve import" confirming correct Wave 0 RED state
- Installed shadcn toggle-group, input, label, badge components for use by Wave 3 implementations

## Task Commits

Each task was committed atomically:

1. **Task 1: Install test deps + shadcn components + implement parseDollarsToCents** - `66e447b4` (feat)
2. **Task 2: Write RED component test stubs (Wave 0)** - `ef68c012` (test)

**Plan metadata:** *(docs commit below)*

## Files Created/Modified

- `src/lib/parseDollarsToCents.ts` - Dollar-string to integer-cents conversion (iOS comma, partial entry, NaN handling)
- `src/lib/parseDollarsToCents.test.ts` - 8 unit tests (all GREEN, node environment)
- `src/components/PeopleSection.test.tsx` - 6 RED tests for PEOP-01 (add person, badges, empty guard)
- `src/components/ItemsSection.test.tsx` - 7 RED tests for ITEM-01/02/03 (add item, assign to person, shared, disabled state)
- `src/components/TipSection.test.tsx` - 7 RED tests for TIP-01/02/03 (preset buttons, split mode dispatch)
- `src/components/TaxSection.test.tsx` - 6 RED tests for TAX-01/02 (blur dispatch, split mode)
- `src/components/ui/toggle-group.tsx` - shadcn toggle group (for TIP/TAX split mode)
- `src/components/ui/toggle.tsx` - shadcn toggle primitive
- `src/components/ui/input.tsx` - shadcn input
- `src/components/ui/label.tsx` - shadcn label
- `src/components/ui/badge.tsx` - shadcn badge (for person chips in PeopleSection)
- `package.json` - Added @testing-library/* and jsdom devDependencies

## Decisions Made

- Per-file jsdom override (`// @vitest-environment jsdom`) chosen over changing `vite.config.ts` global environment to node. This preserves Phase 1 pure-function tests running in node while giving component tests the DOM environment they need.
- parseDollarsToCents replaces comma before stripping non-numeric chars (order matters for iOS decimal comma `12,99` → `12.99` → `1299`).

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Wave 0 RED stubs complete — all 4 component implementation plans (02-02 through 02-05) can begin
- parseDollarsToCents available at `@/lib/parseDollarsToCents` for all dollar input fields
- shadcn components ready: toggle-group for split mode radios, input for text fields, label for form labels, badge for person chips
- Phase 1 calculation engine tests remain GREEN (12/12 passing)

---
*Phase: 02-input-ui*
*Completed: 2026-03-16*

## Self-Check: PASSED

- All 10 created files found on disk
- Task commits 66e447b4 and ef68c012 verified in git log
