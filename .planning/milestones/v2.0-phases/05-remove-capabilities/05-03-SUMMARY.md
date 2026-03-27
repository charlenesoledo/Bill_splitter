---
phase: 05-remove-capabilities
plan: 03
subsystem: ui
tags: [react, lucide-react, typescript, vitest, testing-library]

# Dependency graph
requires:
  - phase: 05-remove-capabilities/05-01
    provides: Failing RED tests for PEOP-02 and ITEM-04 remove button behavior
  - phase: 05-remove-capabilities/05-02
    provides: REMOVE_ITEM and REMOVE_PERSON BillAction variants + reducer cases in App.tsx
provides:
  - Remove button (X icon) per person badge in PeopleSection with REMOVE_PERSON dispatch
  - Remove button (X icon) per item row in ItemsSection with REMOVE_ITEM dispatch and mandatory type="button"
affects:
  - 06-tax-percentage
  - any phase touching PeopleSection.tsx or ItemsSection.tsx

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "type='button' on buttons inside forms — prevents accidental form submit when items list lives inside add-item form"
    - "Wrap-in-flex-container pattern for badge + action button — key prop on outermost element in map"

key-files:
  created: []
  modified:
    - src/components/PeopleSection.tsx
    - src/components/ItemsSection.tsx

key-decisions:
  - "type='button' is non-negotiable on the ItemsSection remove button — items list renders inside the add-item form, omitting it triggers handleSubmit on click"
  - "key prop moved from Badge to outer wrapper div in PeopleSection — React keys must sit on outermost element in map"

patterns-established:
  - "Inline X icon remove buttons: aria-label='Remove {name}', type='button', <X size={14} /> from lucide-react, dispatch({ type: 'ACTION', id })"

requirements-completed: [ITEM-04, PEOP-02]

# Metrics
duration: 3min
completed: 2026-03-21
---

# Phase 05 Plan 03: Remove Capabilities UI Summary

**X icon remove buttons added to PeopleSection and ItemsSection, wiring REMOVE_PERSON and REMOVE_ITEM dispatch to the reducer cases from plan 05-02 — all 88 tests green, human-verified in browser**

## Performance

- **Duration:** ~3 min
- **Started:** 2026-03-21T06:33:00Z
- **Completed:** 2026-03-21T06:35:52Z
- **Tasks:** 3 (2 code + 1 human checkpoint)
- **Files modified:** 2

## Accomplishments

- PeopleSection now renders an X icon remove button beside each person badge; clicking dispatches REMOVE_PERSON with the person's id
- ItemsSection now renders an X icon remove button at the right edge of each item row; clicking dispatches REMOVE_ITEM with the item's id; type="button" prevents accidental form submission
- All 88 tests pass across 7 test files with no regressions; human checkpoint approved — remove buttons confirmed working in running app

## Task Commits

Each task was committed atomically:

1. **Task 1: Add remove button per person badge in PeopleSection** - `e9c0d221` (feat)
2. **Task 2: Add remove button per item row in ItemsSection** - `4dae0dff` (feat)
3. **Task 3: Human verification checkpoint** - approved (no code commit)

## Files Created/Modified

- `src/components/PeopleSection.tsx` — Added `import { X } from 'lucide-react'`; wrapped each person Badge in a flex div with an X icon remove button dispatching REMOVE_PERSON
- `src/components/ItemsSection.tsx` — Added `import { X } from 'lucide-react'`; converted item `<li>` to flex row with text in a `<span>` and an X icon remove button with `type="button"` dispatching REMOVE_ITEM

## Decisions Made

- `type="button"` on the ItemsSection remove button is mandatory — the items list is rendered inside the `<form onSubmit={handleSubmit}>` element; omitting type="button" causes the browser to default to type="submit", triggering form submission on remove click and potentially adding a spurious empty item.
- `key` prop moved from Badge to the outer wrapper `<div>` in PeopleSection — React requires keys on the outermost element returned from a map.

## Deviations from Plan

None — plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- ITEM-04 and PEOP-02 requirements fully satisfied
- Remove capability is end-to-end: reducer handles cascading orphan reassignment (05-02), UI surfaces the buttons (05-03)
- Phase 05 complete; ready for Phase 06 (tax percentage) or any remaining phase 05 plans

---
*Phase: 05-remove-capabilities*
*Completed: 2026-03-21*
