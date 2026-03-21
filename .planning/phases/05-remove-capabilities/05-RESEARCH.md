# Phase 5: Remove Capabilities - Research

**Researched:** 2026-03-21
**Domain:** React useReducer state management — atomic state mutation with cascade side-effects
**Confidence:** HIGH

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| ITEM-04 | User can remove an item from the bill | `REMOVE_ITEM` reducer case filters `state.items` by id; `ItemsSection` renders a remove button per item row |
| PEOP-02 | User can remove a person from the bill (orphaned items reassign to 'shared') | `REMOVE_PERSON` reducer case filters `state.people` by id AND remaps orphaned items in one atomic state update; `PeopleSection` renders a remove button per person badge |
</phase_requirements>

---

## Summary

Phase 5 adds remove capabilities to an existing React + useReducer bill splitter. The entire app state lives in a single `BillInput` object managed by `billReducer` in `App.tsx`. All mutations are dispatched as typed actions. This phase adds two new action types: `REMOVE_ITEM` (filter items array) and `REMOVE_PERSON` (filter people array AND remap orphaned items to `'shared'` in one atomic reducer case).

The critical design constraint — documented in STATE.md as a known risk — is that `REMOVE_PERSON` must be atomic: both the person removal and the orphaned-item reassignment must happen in a single reducer case. If split into two dispatches or two effects, there is a render window where the engine receives items assigned to a now-deleted person id, producing silent incorrect totals.

The UI impact is minimal: each `Person` badge in `PeopleSection` and each item row in `ItemsSection` needs a small remove trigger (button or icon). The calculation engine (`calculate.ts`) already handles `assignedTo: 'shared'` items correctly — no engine changes are required for this phase. After removal, React re-renders trigger `useMemo(() => calculateBill(billInput))` automatically, so totals recalculate immediately with no additional wiring.

**Primary recommendation:** Two reducer cases, one per requirement. REMOVE_PERSON is a single case that spreads people filter and items remap together. UI adds per-row remove buttons in existing section components. No engine changes.

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 19.1 | Component rendering and state | Already in project |
| TypeScript | 5.8 | Type safety on new action shapes | Already in project |
| Vitest | 4.1 | Unit tests for reducer logic and UI | Already in project |
| @testing-library/react | 16.3 | Component behavior tests | Already in project |
| lucide-react | 0.577 | X / trash icon for remove buttons | Already installed — project uses this for icons |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @testing-library/user-event | 14.6 | Simulate button clicks in tests | All component tests |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| lucide-react `X` icon | Plain text "×" or shadcn Button only | Icon is cleaner UX; lucide already installed — use it |
| Atomic reducer case | Two dispatches or useEffect | Two dispatches create intermediate render with invalid state — never do this (see Pitfalls) |

**No new installations required.** All dependencies are already present.

---

## Architecture Patterns

### Existing Project Structure (unchanged)

```
src/
├── App.tsx               # useReducer, BillAction union type, billReducer
├── engine/
│   ├── types.ts          # BillInput, BillItem, Person, BillResult
│   ├── calculate.ts      # calculateBill() — NO changes needed this phase
│   └── rounding.ts       # distributeEqually, distributeProportionally — NO changes
└── components/
    ├── PeopleSection.tsx  # ADD: remove button per person badge
    ├── ItemsSection.tsx   # ADD: remove button per item row
    └── ...               # Other sections unchanged
```

### Pattern 1: New Reducer Cases in App.tsx

**What:** Extend the `BillAction` union and `billReducer` switch with two new cases.
**When to use:** Any time global state needs a new mutation type.

```typescript
// Source: existing App.tsx pattern — same shape as ADD_PERSON / ADD_ITEM

// Step 1: Extend BillAction union
export type BillAction =
  | { type: 'ADD_PERSON'; name: string }
  | { type: 'ADD_ITEM'; item: Omit<BillItem, 'id'> }
  | { type: 'REMOVE_ITEM'; id: string }
  | { type: 'REMOVE_PERSON'; id: string }
  | { type: 'SET_TIP_PERCENT'; tipPercent: number }
  | { type: 'SET_TIP_SPLIT_MODE'; mode: TipSplitMode }
  | { type: 'SET_TAX_CENTS'; taxCents: number }
  | { type: 'SET_TAX_SPLIT_MODE'; mode: TaxSplitMode }

// Step 2: Add cases to billReducer
case 'REMOVE_ITEM':
  return { ...state, items: state.items.filter(item => item.id !== action.id) }

case 'REMOVE_PERSON': {
  // ATOMIC: filter people AND remap orphaned items in one state update
  const remainingItems = state.items.map(item =>
    item.assignedTo === action.id ? { ...item, assignedTo: 'shared' as const } : item
  )
  return {
    ...state,
    people: state.people.filter(p => p.id !== action.id),
    items: remainingItems,
  }
}
```

### Pattern 2: Remove Button in PeopleSection

**What:** Render a remove control beside each person badge.
**When to use:** Inline remove within existing mapped list.

```typescript
// Source: existing PeopleSection.tsx — extends the people.map() render
{people.map(person => (
  <div key={person.id} className="flex items-center gap-1">
    <Badge>{person.name}</Badge>
    <button
      type="button"
      aria-label={`Remove ${person.name}`}
      onClick={() => dispatch({ type: 'REMOVE_PERSON', id: person.id })}
    >
      <X size={14} />
    </button>
  </div>
))}
```

### Pattern 3: Remove Button in ItemsSection

**What:** Render a remove control beside each item row.
**When to use:** Inline remove within existing items.map() list.

```typescript
// Source: existing ItemsSection.tsx — extends the items.map() render
{items.map(item => (
  <li key={item.id} className="flex items-center justify-between text-foreground">
    <span>{item.name} — ${(item.priceCents / 100).toFixed(2)} ({assignedLabel})</span>
    <button
      type="button"
      aria-label={`Remove ${item.name}`}
      onClick={() => dispatch({ type: 'REMOVE_ITEM', id: item.id })}
    >
      <X size={14} />
    </button>
  </li>
))}
```

### Anti-Patterns to Avoid

- **Two dispatches for REMOVE_PERSON:** Never dispatch `REMOVE_PERSON` followed by a separate "reassign orphans" dispatch. The render between the two dispatches exposes invalid state to `calculateBill`.
- **useEffect to clean up orphaned items:** Effects run after render — the engine will see the orphaned state for one cycle, producing briefly incorrect totals and potential NaN in proportional splits if weightSum logic is involved.
- **Confirmation dialogs:** Explicitly out of scope per REQUIREMENTS.md — "Adds friction; re-add is trivial in a session-only app."
- **Undo stack:** Explicitly out of scope per REQUIREMENTS.md — "Command pattern complexity not justified."

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Orphaned item reassignment | Custom cleanup hook / effect | Single reducer case that maps items in the same return | Atomic; no intermediate render; already the project pattern |
| Remove icon | SVG drawn inline | `lucide-react` `X` component | Already installed; consistent size/style; accessible |
| ID generation for removal target | Name-based lookup | Use `id` (UUID already on every Person and BillItem) | UUIDs are stable across renames; name is not unique |

**Key insight:** The existing data model already has everything needed. Every `Person` has an `id`. Every `BillItem` has an `assignedTo` that is either a person `id` or `'shared'`. Removal is a pure filter + map on those ids.

---

## Common Pitfalls

### Pitfall 1: Non-atomic REMOVE_PERSON

**What goes wrong:** Totals are briefly wrong (or NaN) when orphaned items referencing the deleted person id reach `calculateBill`. In proportional tip/tax mode, the engine builds `subtotalWeights` from `people.map(p => subtotals[p.id])`. If the person is gone but the item still references their id, `subtotals[item.assignedTo]` is `undefined` and the `+=` produces `NaN`.
**Why it happens:** Two dispatches or cleanup effects run after a render cycle.
**How to avoid:** Single `REMOVE_PERSON` reducer case that mutates both `people` and `items` in one `return {...state}`.
**Warning signs:** `NaN` in `perPerson[].subtotalCents` or grand total in tests.

### Pitfall 2: Removed person still in ItemsSection assignee dropdown

**What goes wrong:** After removing a person, their name still appears as an option in the "Assign to" `<select>` for new items, because `ItemsSection` received the stale `people` prop.
**Why it happens:** Not actually a bug — React re-renders `ItemsSection` with the new `people` prop automatically. No special handling needed.
**How to avoid:** Nothing to do; prop is already reactive. Test this explicitly to confirm.

### Pitfall 3: Remove button triggers form submit in ItemsSection

**What goes wrong:** `ItemsSection` has a wrapping `<form>`. If the remove button lacks `type="button"`, clicking it submits the form (browser default for buttons inside forms is `type="submit"`), triggering `handleSubmit` and potentially dispatching a spurious `ADD_ITEM`.
**Why it happens:** HTML spec — button default type is `submit` inside a form.
**How to avoid:** Always add `type="button"` to remove buttons inside the ItemsSection form.
**Warning signs:** Console shows ADD_ITEM dispatch when clicking remove; empty item appears in list.

### Pitfall 4: aria-label missing on icon-only buttons

**What goes wrong:** Screen readers announce "button" with no label. Also, `@testing-library/react` uses `getByRole('button', { name: /remove alice/i })` — tests fail without accessible labels.
**Why it happens:** Icon-only buttons have no text content.
**How to avoid:** Add `aria-label={`Remove ${person.name}`}` and `aria-label={`Remove ${item.name}`}`.

### Pitfall 5: REMOVE_ITEM with items assigned to removed person

**What goes wrong:** ITEM-04 is simpler than PEOP-02 and doesn't need orphan handling — but it's a pitfall to conflate the two. `REMOVE_ITEM` only needs to filter items by id. It does NOT need to touch people.
**Why it happens:** Over-engineering from PEOP-02 context bleed.
**How to avoid:** Keep the two cases completely separate. `REMOVE_ITEM` is a single `.filter()`.

---

## Code Examples

### Engine — REMOVE_ITEM reducer case

```typescript
// Source: App.tsx billReducer — same pattern as ADD_ITEM
case 'REMOVE_ITEM':
  return { ...state, items: state.items.filter(item => item.id !== action.id) }
```

### Engine — REMOVE_PERSON reducer case (atomic)

```typescript
// Source: STATE.md confirmed decision — atomic person + orphan remap
case 'REMOVE_PERSON': {
  const remainingItems = state.items.map(item =>
    item.assignedTo === action.id
      ? { ...item, assignedTo: 'shared' as const }
      : item
  )
  return {
    ...state,
    people: state.people.filter(p => p.id !== action.id),
    items: remainingItems,
  }
}
```

### Reducer unit test shape (Vitest, no jsdom needed)

```typescript
// Source: existing calculate.test.ts pattern — pure function test, no jsdom
import { describe, it, expect } from 'vitest'

// Test REMOVE_PERSON orphan reassignment by calling reducer directly
const state: BillInput = {
  people: [{ id: 'p1', name: 'Alice' }, { id: 'p2', name: 'Bob' }],
  items: [
    { id: 'i1', name: 'Pizza', priceCents: 1000, assignedTo: 'p1' },
    { id: 'i2', name: 'Salad', priceCents: 500, assignedTo: 'shared' },
  ],
  tipPercent: 0, tipSplitMode: 'equal', taxCents: 0, taxSplitMode: 'equal',
}
const next = billReducer(state, { type: 'REMOVE_PERSON', id: 'p1' })
// Alice's item reassigned to shared, not dropped
expect(next.people).toHaveLength(1)
expect(next.items).toHaveLength(2)
expect(next.items.find(i => i.id === 'i1')!.assignedTo).toBe('shared')
```

### Component test shape (jsdom, userEvent)

```typescript
// Source: existing PeopleSection.test.tsx pattern
// @vitest-environment jsdom
it('dispatches REMOVE_PERSON when remove button clicked', async () => {
  const dispatch = vi.fn()
  const people = [{ id: 'p1', name: 'Alice' }]
  render(<PeopleSection people={people} dispatch={dispatch} />)
  await userEvent.click(screen.getByRole('button', { name: /remove alice/i }))
  expect(dispatch).toHaveBeenCalledWith({ type: 'REMOVE_PERSON', id: 'p1' })
})
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Confirm dialog on remove | Direct remove, no confirm | REQUIREMENTS.md decision | Less friction for session-only app |
| Separate dispatch + effect for orphan cleanup | Atomic reducer case | STATE.md decision (2026-03-21) | No intermediate invalid state |

**Deprecated/outdated:**
- Nothing in the current tech stack is deprecated for this phase. All libraries are current.

---

## Open Questions

1. **Badge + remove button layout in PeopleSection**
   - What we know: Currently renders `<Badge>` in a `flex flex-wrap gap-2` div. Remove button needs to be adjacent.
   - What's unclear: Whether to wrap badge+button in a container or use a custom compound element.
   - Recommendation: Wrap each badge in a `<div className="flex items-center gap-1">` containing the Badge and a plain button with the X icon. Keeps existing badge styling intact.

2. **Item row layout in ItemsSection**
   - What we know: Currently renders `<li>{item.name} — ${dollars} ({assignedLabel})</li>` as a text string.
   - What's unclear: Whether to use flexbox justify-between or an inline icon after the text.
   - Recommendation: Change `<li>` to `<li className="flex items-center justify-between">` with a `<span>` for the text and a button for the icon. Minimal markup change.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest 4.1 |
| Config file | `vite.config.ts` (`test` key, `environment: 'node'`) |
| Quick run command | `npx vitest run src/engine/calculate.test.ts src/components/PeopleSection.test.tsx src/components/ItemsSection.test.tsx` |
| Full suite command | `npx vitest run` |

Per-file `// @vitest-environment jsdom` override is required for component tests. Engine/reducer tests run in Node (no jsdom needed).

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| ITEM-04 | `REMOVE_ITEM` filters items array | unit (reducer) | `npx vitest run src/engine/calculate.test.ts` | ❌ Wave 0 — add to calculate.test.ts or new reducer.test.ts |
| ITEM-04 | Remove button appears per item row in ItemsSection | unit (component) | `npx vitest run src/components/ItemsSection.test.tsx` | ✅ file exists — add test case |
| ITEM-04 | Clicking remove dispatches `REMOVE_ITEM` with correct id | unit (component) | `npx vitest run src/components/ItemsSection.test.tsx` | ✅ file exists — add test case |
| ITEM-04 | Totals recalculate after item removal (integration via calculateBill) | unit (engine) | `npx vitest run src/engine/calculate.test.ts` | ❌ Wave 0 — add scenario |
| PEOP-02 | `REMOVE_PERSON` removes person from people array | unit (reducer) | `npx vitest run src/engine/calculate.test.ts` | ❌ Wave 0 |
| PEOP-02 | Orphaned items reassigned to `'shared'` (not dropped) | unit (reducer) | `npx vitest run src/engine/calculate.test.ts` | ❌ Wave 0 |
| PEOP-02 | Remove button appears per person badge in PeopleSection | unit (component) | `npx vitest run src/components/PeopleSection.test.tsx` | ✅ file exists — add test case |
| PEOP-02 | Clicking remove dispatches `REMOVE_PERSON` with correct id | unit (component) | `npx vitest run src/components/PeopleSection.test.tsx` | ✅ file exists — add test case |
| PEOP-02 | Post-removal: remaining per-person totals sum to grand total | unit (engine) | `npx vitest run src/engine/calculate.test.ts` | ❌ Wave 0 |

### Sampling Rate

- **Per task commit:** `npx vitest run src/engine/calculate.test.ts src/components/PeopleSection.test.tsx src/components/ItemsSection.test.tsx`
- **Per wave merge:** `npx vitest run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps

- [ ] `src/engine/calculate.test.ts` — add ITEM-04 and PEOP-02 reducer behavior test cases (covers atomic orphan reassignment, post-removal totals)
- [ ] `src/components/PeopleSection.test.tsx` — add PEOP-02 remove button render and dispatch cases
- [ ] `src/components/ItemsSection.test.tsx` — add ITEM-04 remove button render and dispatch cases; confirm `type="button"` prevents form submit

*(All test files exist. No new framework config needed. Wave 0 is adding test cases only, not creating new files.)*

---

## Sources

### Primary (HIGH confidence)

- Direct source read: `/src/App.tsx` — confirmed reducer shape, BillAction union, existing cases
- Direct source read: `/src/engine/types.ts` — confirmed BillItem.assignedTo, Person.id shape
- Direct source read: `/src/engine/calculate.ts` — confirmed engine handles `assignedTo: 'shared'` correctly; no engine changes needed
- Direct source read: `/src/components/PeopleSection.tsx` — confirmed current badge render, dispatch pattern
- Direct source read: `/src/components/ItemsSection.tsx` — confirmed `<form>` wrapping; pitfall 3 confirmed
- Direct source read: `/src/components/PeopleSection.test.tsx` — confirmed test pattern for new cases
- Direct source read: `/src/components/ItemsSection.test.tsx` — confirmed test pattern for new cases
- Direct source read: `.planning/STATE.md` — confirmed atomic REMOVE_PERSON decision and blocker note
- Direct source read: `.planning/REQUIREMENTS.md` — confirmed ITEM-04 and PEOP-02 scope; confirmed no confirm dialogs, no undo
- Direct source read: `package.json` — confirmed lucide-react installed; confirmed Vitest 4.1

### Secondary (MEDIUM confidence)

- None required — all findings are from direct source inspection.

### Tertiary (LOW confidence)

- None.

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all libraries confirmed from package.json and source files
- Architecture patterns: HIGH — confirmed from existing reducer shape and component patterns in source
- Pitfalls: HIGH — form submit pitfall confirmed by reading ItemsSection wrapping form; orphan atomicity confirmed in STATE.md blocker note
- Test mapping: HIGH — confirmed from existing test files and vitest config

**Research date:** 2026-03-21
**Valid until:** 2026-06-21 (stable tech; no fast-moving dependencies)
