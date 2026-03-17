---
phase: 03-summary-and-copy
plan: 01
subsystem: ui
tags: [react, vitest, testing-library, tailwind, clipboard]

# Dependency graph
requires:
  - phase: 01-foundation
    provides: BillResult and PersonTotal types from src/engine/types.ts
  - phase: 02-input-ui
    provides: shadcn Button component, section component pattern, per-file jsdom override convention
provides:
  - SummarySection read-only component rendering per-person totals (SUMM-01)
  - Clipboard copy of plain-text bill split (SUMM-02)
affects: [03-summary-and-copy plan 02 (wire-up)]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - formatCents helper (inline, file-local) for cent-to-dollar display
    - Object.defineProperty at module scope for navigator.clipboard mock in jsdom
    - act() + Promise.resolve() flush pattern for async clipboard handler in tests
    - useRef for setTimeout cleanup on component unmount

key-files:
  created:
    - src/components/SummarySection.tsx
    - src/components/SummarySection.test.tsx
  modified: []

key-decisions:
  - "formatCents defined inline in SummarySection.tsx (not shared utility) — only needed by this component"
  - "result-only prop (no dispatch, no people prop) — SummarySection is pure read-only output"
  - "useRef for timeout cleanup prevents stale state on unmount if component unmounts during 2s window"
  - "Object.defineProperty at module scope for clipboard mock — jsdom clipboard property is read-only, beforeEach Object.assign fails"
  - "act() + Promise.resolve() for clipboard writeText assertion — userEvent.click does not await internal async handlers"

patterns-established:
  - "Clipboard mock in jsdom: use Object.defineProperty at module scope with stored vi.fn() ref, cleared in beforeEach"
  - "Async handler testing: use act(async () => { fireEvent.click(); await Promise.resolve() }) to flush resolved promises"

requirements-completed: [SUMM-01, SUMM-02]

# Metrics
duration: 3min
completed: 2026-03-17
---

# Phase 03 Plan 01: SummarySection Summary

**Read-only SummarySection with per-person Items/Tip/Tax/Total breakdown and clipboard copy using formatCents, useRef cleanup, and plain-text format**

## Performance

- **Duration:** 3 min
- **Started:** 2026-03-17T10:14:26Z
- **Completed:** 2026-03-17T10:17:30Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- SummarySection renders per-person totals with Items/Tip/Tax/Total rows including $0-person edge case
- Grand total row reads directly from `result.grandTotalCents` — no re-summing
- Copy button writes plain-text "Bill split:\nName: $X.XX\nTotal: $Y.YY" to clipboard
- Copied! label swaps for 2000ms then reverts, with useRef preventing stale state on unmount
- 13 tests written (RED then GREEN), full suite 62/62 passing, TypeScript build clean

## Task Commits

Each task was committed atomically:

1. **Task 1: Write failing test stubs for SummarySection (RED)** - `c648c3ad` (test)
2. **Task 2: Implement SummarySection.tsx to turn all tests GREEN** - `15428862` (feat)

## Files Created/Modified
- `src/components/SummarySection.tsx` — Read-only summary component: per-person rows, grand total, copy button
- `src/components/SummarySection.test.tsx` — 13 unit tests covering SUMM-01 and SUMM-02

## Decisions Made
- `formatCents` defined locally (not extracted to shared lib) — only this component uses it currently
- Props are `result: BillResult | null` only — no dispatch, no people array needed (read-only output)
- `useRef` for timeout handle prevents memory leak if component unmounts within 2s after copy
- Clipboard mock strategy: `Object.defineProperty` at module scope because jsdom's `navigator.clipboard` is read-only and `Object.assign` in `beforeEach` throws a setter error
- `act() + Promise.resolve()` flush needed for the writeText assertion — `userEvent.click` awaits pointer events but not the async clipboard call inside the React handler

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed jsdom clipboard mock that threw "cannot set property with only getter"**
- **Found during:** Task 2 (implement SummarySection.tsx — test verification)
- **Issue:** Plan's `beforeEach` clipboard mock used `Object.assign(navigator, { clipboard: ... })` which throws in jsdom because `navigator.clipboard` has no setter
- **Fix:** Replaced with `Object.defineProperty` at module scope with a stored `writeTextMock` vi.fn() reference, cleared in `beforeEach`
- **Files modified:** src/components/SummarySection.test.tsx
- **Verification:** All 13 tests pass, writeText spy calls verified
- **Committed in:** `15428862` (Task 2 commit)

**2. [Rule 1 - Bug] Fixed ambiguous getByText query for $28.00 (appears twice in DOM)**
- **Found during:** Task 2 (implement SummarySection.tsx — test verification)
- **Issue:** `getByText('$28.00')` threw "Found multiple elements" — Sarah's subtotalCents=2800 and Marcus's totalCents=2800 both render as $28.00
- **Fix:** Changed to `getAllByText('$28.00').length > 0` assertion
- **Files modified:** src/components/SummarySection.test.tsx
- **Verification:** Test passes, correctly confirms value present
- **Committed in:** `15428862` (Task 2 commit)

**3. [Rule 1 - Bug] Fixed async clipboard writeText assertion — 0 calls with userEvent.click**
- **Found during:** Task 2 (implement SummarySection.tsx — test verification)
- **Issue:** `await user.click(...)` doesn't wait for the async `handleCopy` function body (the `await clipboard.writeText` is inside the React event handler, not awaited by userEvent's pointer simulation)
- **Fix:** Switched to `act(async () => { fireEvent.click(button); await Promise.resolve() })` which flushes the microtask queue
- **Files modified:** src/components/SummarySection.test.tsx
- **Verification:** writeTextMock shows 1 call with correct arguments
- **Committed in:** `15428862` (Task 2 commit)

---

**Total deviations:** 3 auto-fixed (all Rule 1 - bugs in test stubs)
**Impact on plan:** All three fixes were in the test file — the implementation shipped exactly as specified. No scope creep.

## Issues Encountered
- jsdom clipboard API does not support `Object.assign` pattern from plan's boilerplate — required `Object.defineProperty` instead. Common jsdom limitation when mocking read-only navigator properties.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- SummarySection.tsx ready to be imported into App.tsx (Phase 03, Plan 02)
- Component accepts `result: BillResult | null` — wire to `useBillReducer` output
- All 62 suite tests passing, build clean

---
*Phase: 03-summary-and-copy*
*Completed: 2026-03-17*
