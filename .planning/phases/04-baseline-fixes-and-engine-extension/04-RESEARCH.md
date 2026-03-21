# Phase 4: Baseline Fixes and Engine Extension - Research

**Researched:** 2026-03-21
**Domain:** React/TypeScript engine fix + type extension (no new dependencies)
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Phase Boundary**
Fix the TAX-01 prop drift bug in TaxSection, add `roundingNote` to engine output (types + calculate.ts), and render the note in SummarySection. The only user-visible addition is the rounding note below the grand total. No new UI surfaces, no new interactions beyond what is described here.

**Rounding note placement**
- Appears below the grand total line in SummarySection — footnote position
- Styled as subtle muted text: `text-sm text-muted-foreground`
- Only rendered when `roundingNote` is non-null

**Rounding note wording**
- Single absorber: `"Rounding: Alice +$0.01"`
- Multiple absorbers (rare edge case): `"Rounding: Alice +$0.01, Bob +$0.01"` — comma-separated list
- The engine constructs this string at distribution time; SummarySection renders it verbatim

### Claude's Discretion
- Whether to include the rounding note in clipboard copy text (user did not specify — Claude decides)
- Exact spacing/margin between the grand total line and the rounding note footnote
- How to handle the engine returning `roundingNote: null` when no remainder cents exist (simply don't render)

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| INT-01 | Tax amount entered by user correctly propagates to all person totals (resolves TaxSection prop drift) | TAX-01 root cause confirmed at source level: `TaxSection.tsx` line 16 aliases `taxCents` as `_taxCents`, `display` state never syncs from prop. Fix is a `useEffect` that syncs `display` from `taxCents` when the prop changes. |
| SUMM-03 | User sees a rounding note when one person absorbs extra cents | Engine already knows the absorber identity at distribution time via `distributeEqually`/`distributeProportionally`. Add `roundingNote: string \| null` to `BillResult`, populate in `calculate.ts` Steps 4/5/6, render in `SummarySection` below grand total. |
</phase_requirements>

---

## Summary

Phase 4 is a targeted two-change phase: fix a confirmed prop drift bug in TaxSection (INT-01), and extend the engine to emit a `roundingNote` string that SummarySection renders verbatim (SUMM-03). All implementation paths are fully specified from direct source inspection. No new libraries, no new components, no new files. The risk surface is narrow — five files touched in total.

The TAX-01 bug is confirmed at line 16 of `src/components/TaxSection.tsx`: the `taxCents` prop is destructured as `_taxCents` (convention for "intentionally unused") and the component's `display` state is initialized to `''` with no `useEffect` to sync it when the prop changes externally (e.g., when the user resets the form or App state changes). The fix is two changes: remove the alias so TypeScript stops suppressing the unused warning, add a `useEffect` that syncs `display` from `taxCents` on prop change.

The rounding note requires one new field on `BillResult` (`roundingNote: string | null`), engine logic to identify which people received +1 cent during distribution (Steps 4/5/6 in `calculate.ts`), and a conditional render in `SummarySection` below the grand total `<div>`. The engine already contains all the information needed: `distributeEqually` gives +1 to indices 0...(remainder-1), and `distributeProportionally` awards remainder cents to specific indices via the fractional sort. The engine is the only correct place to construct this string — any UI re-derivation risks naming the wrong person.

**Primary recommendation:** Fix TAX-01 in one plan (types + TaxSection), then add roundingNote in a second plan (engine types + calculate.ts + SummarySection). Keep the two changes independent so each can be verified in isolation.

---

## Standard Stack

### Core (no changes from v1.0)

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 19 | UI framework + hooks | Already installed; `useEffect` is the correct tool for prop-to-state sync |
| TypeScript | 5 | Type safety | `BillResult` interface extension is a pure additive change |
| Vitest | ^3.x | Test runner | Already configured in `vite.config.ts`; `// @vitest-environment jsdom` per-file override pattern already established |
| @testing-library/react | latest | Component testing | Already used in all component test files |

**Installation:** No new packages. Zero dependencies added.

---

## Architecture Patterns

### Recommended Task Structure

```
Plan A: TAX-01 fix (INT-01)
  Task 1: Remove _taxCents alias + add useEffect to TaxSection.tsx
  Task 2: Add / update TaxSection tests for prop-sync behavior

Plan B: roundingNote engine extension (SUMM-03)
  Task 1: Add roundingNote field to BillResult (types.ts)
  Task 2: Populate roundingNote in calculate.ts Steps 4/5/6
  Task 3: Render roundingNote in SummarySection.tsx
  Task 4: Add / update tests for engine roundingNote + SummarySection render
```

### Pattern 1: useEffect for controlled-but-also-external state sync

**What:** A component owns display state for a text input (so the user can type freely) but must also reflect external prop changes (e.g., form reset). `useEffect` on the prop dependency synchronizes the two.

**When to use:** Whenever a component manages local `display` state derived from a numeric prop AND the prop can change from outside (e.g., App reducer resets state).

**Existing precedent:** TipSection does NOT have this problem because its input is always driven from the prop directly. TaxSection is the only divergent case.

```typescript
// Fix for TaxSection.tsx — Source: direct source inspection
// BEFORE (broken):
export default function TaxSection({ taxCents: _taxCents, taxSplitMode, dispatch }: TaxSectionProps) {
  const [display, setDisplay] = useState('')
  // _taxCents is never read — display never reflects prop changes

// AFTER (fixed):
export default function TaxSection({ taxCents, taxSplitMode, dispatch }: TaxSectionProps) {
  const [display, setDisplay] = useState(() =>
    taxCents === 0 ? '' : (taxCents / 100).toFixed(2)
  )

  useEffect(() => {
    // Sync display when taxCents is reset to 0 externally (e.g., form clear)
    // Do NOT overwrite a non-empty user-typed value mid-session unless prop goes to 0
    if (taxCents === 0) setDisplay('')
  }, [taxCents])
```

**Why only sync on 0:** If the prop changes to a non-zero value externally (not a current v1.0 use case), overwriting a user-typed value would be jarring. The current failure mode is only "prop reset to 0 not reflected in display", which this covers. Phase 7 may revisit if bidirectional sync is needed.

### Pattern 2: Engine-side absorber identity for rounding note

**What:** After each distribution call (tip shares, tax shares), inspect the returned array and compare against the base floor value to identify which indices received +1 cent. Map those indices to `people[i].name`.

**When to use:** Any time the UI needs to explain rounding — the engine is the ONLY authoritative source.

**Implementation approach for calculate.ts:**

```typescript
// Source: direct source inspection of rounding.ts + calculate.ts
// After distributing tip (Step 4) and tax (Step 5):

function getAbsorberNote(
  shares: number[],
  people: { name: string }[],
  totalCents: number
): string | null {
  if (people.length === 0) return null
  const base = Math.floor(totalCents / people.length)
  // For proportional: base varies per person; compare floor vs actual
  // For equal: anyone with shares[i] > base absorbed a cent
  const absorbers = people
    .filter((_, i) => shares[i] > Math.floor(totalCents / people.length))
    .map(p => `${p.name} +$0.01`)
  return absorbers.length > 0 ? `Rounding: ${absorbers.join(', ')}` : null
}
```

**Caution:** The above sketch works cleanly for `distributeEqually`. For `distributeProportionally`, the per-person floors differ — the check is `shares[i] > Math.floor((weight[i] / weightSum) * totalCents)`. The implementation must handle both modes. The simplest approach: compare the actual shares array against a re-computed floor-only array.

**Cleaner approach verified against rounding.ts internals:**

```typescript
// After calling distributeEqually or distributeProportionally,
// identify absorbers by comparing share to the floor value that
// would have been assigned without the remainder bump.
// For equal: floor = Math.floor(totalCents / count)
// For proportional: floor = Math.floor((weight / weightSum) * totalCents)
// Anyone with shares[i] === floor + 1 absorbed a cent.

// roundingNote accumulates across both tip AND tax distributions.
// If both tip and tax have remainder cents, the note covers both sets of absorbers.
// The CONTEXT.md wording decision covers this: comma-separated list.
```

**Important edge case:** If tip has a remainder AND tax has a remainder, there could be absorbers from both distributions. The engine should collect absorbers from each distribution call and merge them. However, if the same person absorbs from both, they appear once or twice based on how the note is constructed — the locked decision format `"Rounding: Alice +$0.01, Bob +$0.01"` suggests per-distribution-event entries. The simplest safe approach: generate one note per distribution (one for tip, one for tax), and combine them if both are non-null (e.g., `"Rounding: Alice +$0.01 (tip), Alice +$0.01 (tax)"`). Alternatively: collect all absorber events in a single pass. The CONTEXT.md does not prescribe behavior for multi-distribution remainder overlap — this is Claude's discretion.

**Recommended approach:** Generate a single `roundingNote` that covers all remainder events. Collect absorber names from tip distribution and from tax distribution, deduplicate by name if desired, format as comma-separated list. Keep it simple: one string, one render.

### Pattern 3: Conditional render below grand total

**What:** After the grand total `<div>` in SummarySection, conditionally render a `<p>` when `result.roundingNote` is non-null.

```tsx
// Source: direct source inspection of SummarySection.tsx
// Insert after the existing grand total div (line 70-72):
{result.roundingNote && (
  <p className="text-sm text-muted-foreground mt-1">
    {result.roundingNote}
  </p>
)}
```

The `mt-1` spacing keeps the note visually attached to the grand total. Claude's discretion per CONTEXT.md decisions.

### Anti-Patterns to Avoid

- **Aliasing props with underscore prefix to suppress warnings:** `taxCents: _taxCents` tells TypeScript "I know this is unused." Do not do this unless the prop is truly intentionally unused. Here it was a mistake — the prop IS needed for sync.
- **Reconstructing absorber identity in SummarySection:** The component must not re-derive who absorbed the remainder cent. It renders `result.roundingNote` verbatim. Any re-derivation risks using a different sort order.
- **Float arithmetic for roundingNote amounts:** The note always shows `+$0.01` (one cent). Never compute this as a float. The cent amount is always `1` in integer arithmetic.
- **Dispatching on every keystroke in TaxSection:** The existing blur-dispatch pattern must be preserved. The `useEffect` fix does not change when dispatch fires.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Absorber identity for rounding note | A UI component that inspects `perPerson` shares and computes who got +$0.01 | Engine-computed `roundingNote` in `BillResult` | The engine runs before render; sort order in the component may differ from distribution order; any re-derivation is fragile |
| Integer-cent formatting in the note | `(cents / 100).toFixed(2)` inline in the note constructor | The constant string `"+$0.01"` | Remainder is always exactly 1 cent per absorber; no computation needed |
| Custom useEffect debounce for display sync | Debounced or throttled effect | Plain `useEffect` on `[taxCents]` with a zero-reset guard | Only one external change matters (reset to 0); no debounce needed |

---

## Common Pitfalls

### Pitfall 1: useEffect sync creates display flicker on user typing
**What goes wrong:** If the effect runs on every `taxCents` change (not just resets to 0), it overwrites the user's in-progress typed value mid-session whenever any upstream state change triggers a re-render and the prop value hasn't changed.
**Why it happens:** `useEffect` runs after every render where `taxCents` differs. If App re-renders with the same `taxCents` (e.g., a person is added), the effect fires and resets display to the prop's formatted value.
**How to avoid:** Guard the sync: only update `display` when `taxCents === 0` (reset case). For the current v1.0 use case, this is the only case where the prop changes under the user's feet.
**Warning signs:** Test that types "8.50", then adds a person, then checks the input still shows "8.50" — if it reverts, the guard is missing.

### Pitfall 2: roundingNote generated for shared-item distribution, not just tip/tax
**What goes wrong:** `distributeEqually` is also called for shared items (Step 3). If absorber detection code is attached to every `distributeEqually` call, it will falsely report rounding on item distribution when the note should only reflect tip and tax.
**Why it happens:** `distributeEqually` is a general utility. It's called 3 times in `calculate.ts`: once per shared item, once for equal tip, once for equal tax.
**How to avoid:** Absorber detection must only run at Steps 4 and 5 (tip and tax distributions), not Step 3 (item distribution).
**Warning signs:** A test with a $1.00 item split among 3 people shows a spurious rounding note.

### Pitfall 3: roundingNote not null when all totals divide evenly
**What goes wrong:** roundingNote is non-null even when there is no remainder (e.g., 3 people, $0.99 tip where the shares work out perfectly).
**Why it happens:** Off-by-one in the absorber comparison: `shares[i] > floor` vs `shares[i] >= floor + 1` — these are equivalent, but using `>` against `base - 1` would incorrectly flag everyone.
**How to avoid:** Check `remainder = totalCents - base * count > 0` before constructing any note. If `remainder === 0`, skip absorber detection entirely for that distribution.
**Warning signs:** Test with a bill where tip divides perfectly returns `roundingNote: null`.

### Pitfall 4: Existing TaxSection tests break if display init changes
**What goes wrong:** Current tests in `TaxSection.test.tsx` check that the input has placeholder `"0.00"` and dispatches on blur. The fix changes `useState('')` to `useState(() => taxCents === 0 ? '' : ...)`. If `taxCents` is passed as non-zero in a test, the input value is no longer empty.
**Why it happens:** Tests pass `taxCents={0}` consistently today — they won't break with this specific fix. But if a new test passes a non-zero `taxCents` prop and checks for empty display, it will fail unexpectedly.
**How to avoid:** New test for prop-sync behavior should explicitly test that `taxCents={0}` shows empty, and that a non-zero `taxCents` shows formatted value on initial render.

### Pitfall 5: Multi-distribution roundingNote merging
**What goes wrong:** Tip has a remainder (Alice absorbs) AND tax has a remainder (Bob absorbs). The note needs to represent both. If each distribution produces a separate note and they're not merged, one is silently dropped.
**Why it happens:** `calculate.ts` runs two separate distribution calls. Each may independently produce a remainder.
**How to avoid:** Collect absorber events from both distributions before constructing the final `roundingNote` string. Build the note once, after both distributions are complete.

---

## Code Examples

### TAX-01 Fix: TaxSection.tsx (verified from source)

```typescript
// Current broken state (line 16):
export default function TaxSection({ taxCents: _taxCents, taxSplitMode, dispatch }: TaxSectionProps) {
  const [display, setDisplay] = useState('')
  // _taxCents is never read after this point

// Fixed state:
export default function TaxSection({ taxCents, taxSplitMode, dispatch }: TaxSectionProps) {
  const [display, setDisplay] = useState(() =>
    taxCents === 0 ? '' : (taxCents / 100).toFixed(2)
  )

  // Sync display when external state resets taxCents to 0
  useEffect(() => {
    if (taxCents === 0) setDisplay('')
  }, [taxCents])

  // handleBlur and JSX remain unchanged
```

### roundingNote: BillResult type extension (additive)

```typescript
// src/engine/types.ts — add one field to BillResult
export interface BillResult {
  perPerson: PersonTotal[];
  billTotalCents: number;
  tipTotalCents: number;
  taxTotalCents: number;
  grandTotalCents: number;
  roundingNote: string | null;  // NEW: null when no remainder cents
}
```

### roundingNote: engine construction in calculate.ts

```typescript
// After Steps 4 and 5 in calculateBill:

// Helper: identify indices that received an extra cent
function absorberNames(
  shares: number[],
  floors: number[],
  people: { name: string }[]
): string[] {
  return people
    .filter((_, i) => shares[i] > floors[i])
    .map(p => `${p.name} +$0.01`)
}

// For equal distribution, floor is the same for all:
//   floors = Array(count).fill(Math.floor(totalCents / count))
// For proportional distribution, floor per person:
//   floors = weights.map(w => Math.floor((w / weightSum) * totalCents))

// Collect absorbers from both tip and tax:
const tipAbsorbers = absorberNames(tipShares, tipFloors, people)
const taxAbsorbers = absorberNames(taxShares, taxFloors, people)
const allAbsorbers = [...tipAbsorbers, ...taxAbsorbers]
const roundingNote = allAbsorbers.length > 0
  ? `Rounding: ${allAbsorbers.join(', ')}`
  : null
```

### roundingNote: SummarySection render

```tsx
// Below the grand total <div> in SummarySection.tsx:
{result.roundingNote && (
  <p className="text-sm text-muted-foreground mt-1">
    {result.roundingNote}
  </p>
)}
```

### Clipboard copy decision (Claude's discretion)

The user did not specify whether the rounding note should appear in clipboard copy text. Recommendation: **include it**. The rounding note explains why totals differ by a cent — a user sharing the split text benefits from this context. Append the note as a final line in the clipboard text when non-null.

```typescript
// In handleCopy():
const lines = [
  'Bill split:',
  ...result.perPerson.map(pt => `${pt.name}: ${formatCents(pt.totalCents)}`),
  `Total: ${formatCents(result.grandTotalCents)}`,
  ...(result.roundingNote ? [result.roundingNote] : []),
]
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Alias unused props with `_` prefix | Use `useEffect` for prop-to-state sync when sync IS needed | Phase 4 fix | TaxSection now correctly reflects external prop resets |
| BillResult has no rounding explanation | BillResult carries `roundingNote: string \| null` | Phase 4 | SummarySection can explain the cent discrepancy without re-derivation |

**Not deprecated:** The blur-dispatch pattern is preserved. `parseDollarsToCents` is unchanged. The `distributeEqually`/`distributeProportionally` function signatures are unchanged — `roundingNote` is derived by the caller (`calculate.ts`), not by the rounding utilities themselves.

---

## Open Questions

1. **Should `distributeEqually` and `distributeProportionally` return absorber metadata directly, or should `calculate.ts` derive it externally?**
   - What we know: Both functions currently return `number[]` only. The caller has all the information needed to derive absorbers (shares array + input parameters).
   - What's unclear: Whether adding absorber metadata to the return type of rounding.ts would be cleaner long-term (Phase 7 may also need it).
   - Recommendation: Keep rounding.ts functions returning `number[]` unchanged for Phase 4. Derive absorbers in `calculate.ts` inline. Refactoring rounding.ts is a separate concern and outside this phase's scope.

2. **What if tip total is 0 (no tip) — should roundingNote mention tip absorbers?**
   - What we know: If `tipTotalCents = 0`, `distributeEqually(0, n)` returns all zeros, `remainder = 0`. No absorbers are generated.
   - What's unclear: Nothing — this case is handled automatically by the zero-remainder guard.
   - Recommendation: No special handling needed.

3. **Should the rounding note distinguish tip rounding from tax rounding?**
   - What we know: CONTEXT.md shows a single comma-separated format with no tip/tax distinction.
   - What's unclear: Whether users would find "Alice +$0.01 (tip)" more informative.
   - Recommendation: Follow locked decision format exactly: `"Rounding: Alice +$0.01"`. No tip/tax label. This is consistent with the CONTEXT.md wording.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest (configured in `vite.config.ts`) |
| Config file | `vite.config.ts` — `test.environment: 'node'`, per-file jsdom override via `// @vitest-environment jsdom` |
| Setup file | `src/test-setup.ts` — imports `@testing-library/jest-dom` |
| Quick run command | `npx vitest run src/engine/calculate.test.ts` |
| Full suite command | `npx vitest run` |

### Phase Requirements to Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| INT-01 | TaxSection `display` syncs to `''` when `taxCents` prop resets to 0 | unit (jsdom) | `npx vitest run src/components/TaxSection.test.tsx` | Yes (needs new test) |
| INT-01 | TaxSection blur still dispatches `SET_TAX_CENTS` with correct cents | unit (jsdom) | `npx vitest run src/components/TaxSection.test.tsx` | Yes (existing test) |
| SUMM-03 | `calculateBill` returns `roundingNote: null` when no remainder | unit (node) | `npx vitest run src/engine/calculate.test.ts` | Yes (needs new test) |
| SUMM-03 | `calculateBill` returns correct absorber name when remainder exists | unit (node) | `npx vitest run src/engine/calculate.test.ts` | Yes (needs new test) |
| SUMM-03 | SummarySection renders `roundingNote` text when non-null | unit (jsdom) | `npx vitest run src/components/SummarySection.test.tsx` | Yes (needs new test) |
| SUMM-03 | SummarySection renders nothing for rounding when `roundingNote` is null | unit (jsdom) | `npx vitest run src/components/SummarySection.test.tsx` | Yes (needs new test) |

### Sampling Rate

- **Per task commit:** `npx vitest run src/engine/calculate.test.ts src/components/TaxSection.test.tsx src/components/SummarySection.test.tsx`
- **Per wave merge:** `npx vitest run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps

No new test files need to be created. All test files exist. New test cases must be added to existing files:

- [ ] `src/components/TaxSection.test.tsx` — new test: prop `taxCents=0` after user typed value clears display (INT-01 prop sync)
- [ ] `src/engine/calculate.test.ts` — new tests: `roundingNote` null when no remainder; `roundingNote` names absorber when remainder exists (SUMM-03)
- [ ] `src/components/SummarySection.test.tsx` — new tests: renders `roundingNote` text when non-null; renders nothing when null (SUMM-03); update `sampleResult` fixture to include `roundingNote` field once `BillResult` type is extended

Note: The existing `sampleResult` fixture in `SummarySection.test.tsx` will need `roundingNote` added once `BillResult` interface is updated, or TypeScript will error on missing required field.

---

## Sources

### Primary (HIGH confidence)

- Direct source inspection: `src/engine/types.ts` — `BillResult` interface (no `roundingNote` field currently)
- Direct source inspection: `src/engine/calculate.ts` — full `calculateBill` implementation, Steps 1-7
- Direct source inspection: `src/engine/rounding.ts` — `distributeEqually` and `distributeProportionally` implementations
- Direct source inspection: `src/components/TaxSection.tsx` — TAX-01 bug confirmed at line 16 (`taxCents: _taxCents`)
- Direct source inspection: `src/components/SummarySection.tsx` — render structure, `formatCents` utility location, grand total `<div>` position
- Direct source inspection: `src/App.tsx` — reducer actions, `BillAction` union type, `useMemo` for `result`
- Direct source inspection: `src/engine/calculate.test.ts` — existing test patterns, `makeInput` helper
- Direct source inspection: `src/components/TaxSection.test.tsx` — existing test patterns, `// @vitest-environment jsdom` override
- Direct source inspection: `src/components/SummarySection.test.tsx` — existing fixture shape (`sampleResult`), clipboard mock pattern
- Direct source inspection: `vite.config.ts` — test configuration, environment, setupFiles
- `.planning/phases/04-baseline-fixes-and-engine-extension/04-CONTEXT.md` — locked decisions
- `.planning/research/SUMMARY.md` — TAX-01 root cause, rounding note pitfall analysis

### Secondary (MEDIUM confidence)

None required — all findings are from direct source inspection.

### Tertiary (LOW confidence)

None.

---

## Metadata

**Confidence breakdown:**
- TAX-01 fix: HIGH — root cause confirmed at source level with exact file and line; `useEffect` sync is standard React pattern
- roundingNote engine: HIGH — `rounding.ts` internals fully inspected; absorber identification is deterministic from existing arrays
- roundingNote render: HIGH — `SummarySection.tsx` structure fully inspected; insertion point is clear
- Test gaps: HIGH — all existing test files confirmed present; new test cases are additive

**Research date:** 2026-03-21
**Valid until:** 2026-04-21 (stable codebase, no external dependency changes expected)
