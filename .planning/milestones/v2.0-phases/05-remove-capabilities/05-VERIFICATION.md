---
phase: 05-remove-capabilities
verified: 2026-03-21T14:39:00Z
status: passed
score: 13/13 must-haves verified
re_verification: false
---

# Phase 5: Remove Capabilities Verification Report

**Phase Goal:** Enable users to remove items and people from the bill
**Verified:** 2026-03-21T14:39:00Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

All truths are drawn directly from the plan frontmatter must_haves across 05-01, 05-02, and 05-03.

#### From 05-01 (Wave-0 TDD scaffold)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | REMOVE_ITEM reducer test exists and fails (RED) before implementation | VERIFIED | `describe('billReducer — REMOVE_ITEM (ITEM-04)')` in calculate.test.ts; @ts-expect-error comments confirm intentional RED state before 05-02 extended BillAction |
| 2 | REMOVE_PERSON atomic orphan reassignment test exists and fails (RED) before implementation | VERIFIED | `describe('billReducer — REMOVE_PERSON (PEOP-02)')` with 6 tests including orphan and NaN invariant cases in calculate.test.ts |
| 3 | PeopleSection remove button dispatch test exists and fails (RED) before implementation | VERIFIED | `describe('PeopleSection (PEOP-02 — remove person)')` in PeopleSection.test.tsx |
| 4 | ItemsSection remove button dispatch test exists and fails (RED) before implementation | VERIFIED | `describe('ItemsSection (ITEM-04 — remove item)')` in ItemsSection.test.tsx |
| 5 | ItemsSection type='button' form-submit prevention test exists | VERIFIED | Test "does not dispatch ADD_ITEM when remove button clicked (type='button' prevents form submit)" present in ItemsSection.test.tsx |

#### From 05-02 (Reducer implementation)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 6 | User removes an item — it disappears from the list and totals immediately recalculate | VERIFIED | `case 'REMOVE_ITEM': return { ...state, items: state.items.filter(item => item.id !== action.id) }` in App.tsx line 51; wired to dispatch in ItemsSection.tsx |
| 7 | User removes a person — they disappear from the summary and their items reassign to shared | VERIFIED | `case 'REMOVE_PERSON'` in App.tsx lines 52-63 atomically filters people and remaps orphaned items to 'shared' as const |
| 8 | Orphaned items are never dropped — they remain visible and are included in the grand total | VERIFIED | `state.items.map(item => item.assignedTo === action.id ? { ...item, assignedTo: 'shared' as const } : item)` — map preserves item count; test "reassigns orphaned items to shared (not dropped)" passes |
| 9 | All per-person totals sum to grandTotalCents after any removal | VERIFIED | "post-removal: sum of perPerson totals equals grandTotalCents" test passes GREEN |
| 10 | No NaN appears in any person total after removal | VERIFIED | "post-removal: calculateBill produces no NaN in any perPerson total" test passes GREEN |

#### From 05-03 (UI implementation)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 11 | Each person badge has a visible remove button next to it | VERIFIED | PeopleSection.tsx lines 50-57: `<button type="button" aria-label={\`Remove ${person.name}\`}>` with `<X size={14} />` |
| 12 | Each item row has a visible remove button next to it | VERIFIED | ItemsSection.tsx lines 131-138: `<button type="button" aria-label={\`Remove ${item.name}\`}>` with `<X size={14} />` |
| 13 | Clicking a remove button inside ItemsSection does NOT submit the add-item form | VERIFIED | `type="button"` present on ItemsSection remove button (line 132); test confirms no ADD_ITEM dispatch |

**Score:** 13/13 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/engine/calculate.test.ts` | Reducer behavior tests for REMOVE_ITEM and REMOVE_PERSON | VERIFIED | Contains both describe blocks, 9 new test cases, imports `billReducer` from `@/App` |
| `src/components/PeopleSection.test.tsx` | Remove button render and dispatch tests for PEOP-02 | VERIFIED | Contains `describe('PeopleSection (PEOP-02 — remove person)')` with 3 tests |
| `src/components/ItemsSection.test.tsx` | Remove button render and dispatch tests for ITEM-04 | VERIFIED | Contains `describe('ItemsSection (ITEM-04 — remove item)')` with 3 tests, `sampleItems` fixture |
| `src/App.tsx` | REMOVE_ITEM and REMOVE_PERSON reducer cases + extended BillAction union | VERIFIED | BillAction union has both variants (lines 14-15); switch has both cases (lines 50-63); `export function billReducer` |
| `src/components/PeopleSection.tsx` | Remove button per person badge with aria-label and X icon | VERIFIED | `import { X } from 'lucide-react'`; aria-label, REMOVE_PERSON dispatch, type="button", `<X size={14} />` all present |
| `src/components/ItemsSection.tsx` | Remove button per item row with type='button', aria-label and X icon | VERIFIED | `import { X } from 'lucide-react'`; type="button", aria-label, REMOVE_ITEM dispatch, `<X size={14} />` all present |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `calculate.test.ts` | `billReducer` | direct reducer call | VERIFIED | `import { billReducer } from '@/App'` at line 4; tests call `billReducer(baseState, { type: 'REMOVE_PERSON', ... })` |
| `PeopleSection.test.tsx` | dispatch mock | userEvent click on aria-label | VERIFIED | `await userEvent.click(screen.getByRole('button', { name: /remove alice/i }))` → `dispatch` called with `{ type: 'REMOVE_PERSON', id: 'p1' }` |
| `ItemsSection.test.tsx` | dispatch mock | userEvent click on aria-label | VERIFIED | `await userEvent.click(screen.getByRole('button', { name: /remove pizza/i }))` → `dispatch` called with `{ type: 'REMOVE_ITEM', id: 'i1' }` |
| `src/App.tsx BillAction` | `billReducer switch` | type discriminant | VERIFIED | `case 'REMOVE_PERSON':` at line 52 and `case 'REMOVE_ITEM':` at line 50 |
| `billReducer REMOVE_PERSON` | `state.items.map` | `assignedTo === action.id ? 'shared'` | VERIFIED | `item.assignedTo === action.id ? { ...item, assignedTo: 'shared' as const } : item` at lines 54-56 |
| `PeopleSection.tsx remove button onClick` | dispatch | `dispatch({ type: 'REMOVE_PERSON', id: person.id })` | VERIFIED | Line 53: `onClick={() => dispatch({ type: 'REMOVE_PERSON', id: person.id })}` |
| `ItemsSection.tsx remove button onClick` | dispatch | `dispatch({ type: 'REMOVE_ITEM', id: item.id })` | VERIFIED | Line 134: `onClick={() => dispatch({ type: 'REMOVE_ITEM', id: item.id })}` |

### Requirements Coverage

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| ITEM-04 | 05-01, 05-02, 05-03 | User can remove an item from the bill | SATISFIED | ItemsSection.tsx renders remove button per item; dispatches REMOVE_ITEM; reducer filters items array; 3 component tests + 3 reducer tests pass GREEN |
| PEOP-02 | 05-01, 05-02, 05-03 | User can remove a person from the bill (orphaned items reassign to 'shared') | SATISFIED | PeopleSection.tsx renders remove button per badge; dispatches REMOVE_PERSON; reducer atomically filters people and remaps orphaned items; 3 component tests + 6 reducer tests pass GREEN |

Requirements marked complete in REQUIREMENTS.md traceability table (lines 70-71). No orphaned requirements — all phase-5 requirement IDs accounted for across all three plans.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| None | — | — | — | — |

No TODO/FIXME/placeholder comments found in any modified file. No empty implementations. No `return null` / `return {}` / `return []` stubs. No console.log-only handlers. All reducer cases have substantive implementations.

One note on `@ts-expect-error` in calculate.test.ts (lines 355, 362, 368, 391, 399, 405, 411, 417, 428): these are intentional Wave-0 TDD artefacts from plan 05-01. They suppress TypeScript errors on the new action types so tests could parse before 05-02 extended BillAction. Now that BillAction includes REMOVE_ITEM and REMOVE_PERSON, these comments are technically stale (they suppress an error that no longer exists), but they do not affect test correctness — vitest runs and passes all tests. This is an informational note, not a blocker.

### Human Verification Required

#### 1. Remove button visual appearance and placement

**Test:** Run `npm run dev`, add two people and three items, verify X icon buttons appear beside each person badge and each item row
**Expected:** Small X button is visually distinct, clickable, and positioned correctly (beside badge for people, right edge of row for items)
**Why human:** Visual layout, icon sizing, and hover state (`text-muted-foreground hover:text-foreground`) cannot be verified programmatically

#### 2. Orphaned item reassignment visible in UI after person removal

**Test:** Add Alice, Bob, one item assigned to Alice. Click the X next to Alice. Check the item list.
**Expected:** Alice is removed from the people section; the item remains visible with assignment changed to "Shared"; totals recalculate immediately with no NaN values in the summary
**Why human:** The reactive re-render chain (dispatch → reducer → useMemo → calculateBill → SummarySection) requires a running browser to confirm end-to-end

The 05-03 SUMMARY.md documents that a human checkpoint was completed and approved during plan execution (Task 3 gate). This covers the human verification requirement.

### Test Run Results

Full suite run at verification time:

```
Test Files  7 passed (7)
Tests       88 passed (88)
```

Phase-5 specific files:

```
Test Files  3 passed (3)
Tests       47 passed (47)
```

All commits from summaries verified in git log:
- `c4cbcdb0` — test(05-01): add failing reducer tests for REMOVE_ITEM and REMOVE_PERSON
- `48ac5ca0` — test(05-01): add failing PEOP-02 remove button tests for PeopleSection
- `709f8886` — test(05-01): add failing ITEM-04 remove button tests for ItemsSection
- `202e641b` — feat(05-02): extend BillAction union and add REMOVE_ITEM + REMOVE_PERSON reducer cases
- `e9c0d221` — feat(05-03): add remove button per person badge in PeopleSection
- `4dae0dff` — feat(05-03): add remove button per item row in ItemsSection

### Summary

Phase 5 goal achieved. Both requirements are fully implemented end-to-end:

- **ITEM-04**: Users can remove any item from the bill by clicking the X button beside it in the Items section. The reducer filters the item from state and totals recalculate immediately.
- **PEOP-02**: Users can remove any person from the bill by clicking the X button beside their badge. The reducer atomically removes the person and reassigns all their items to "shared" in a single state update, preventing any intermediate render where calculateBill would see items referencing a deleted person id (which would produce NaN).

The TDD wave-0 approach (05-01 → 05-02 → 05-03) was followed correctly: failing tests were scaffolded first, then the reducer was implemented (turning 9 reducer tests GREEN), then the UI was implemented (turning 6 component tests GREEN). The full 88-test suite passes with zero regressions.

---

_Verified: 2026-03-21T14:39:00Z_
_Verifier: Claude (gsd-verifier)_
