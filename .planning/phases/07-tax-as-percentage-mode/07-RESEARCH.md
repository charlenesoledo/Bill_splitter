# Phase 7: Tax as Percentage Mode - Research

**Researched:** 2026-03-27
**Domain:** React component state management, integer-cent arithmetic, UI mode toggling
**Confidence:** HIGH

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| TAX-03 | User can enter tax as a percentage of the bill total instead of a dollar amount | Conversion formula documented; toggle UI pattern verified from TipSection precedent; clear-on-mode-switch behavior modeled; prop threading from App.tsx analyzed |

</phase_requirements>

---

## Summary

Phase 7 adds a "% mode" to the existing TaxSection component, letting users type a tax percentage instead of a dollar amount. The toggle ($ vs %) is purely presentational state — it controls which input the user sees and which dispatch branch is used. The calculated `taxCents` integer in BillInput and the downstream engine remain untouched; all percentage math is resolved inside TaxSection (or at the App boundary) before dispatching `SET_TAX_CENTS`.

The single most important architectural constraint is stated explicitly in STATE.md: TaxSection must receive `billTotalCents` as a prop from App.tsx's last `useMemo` result. It must NOT re-derive subtotal locally. This prevents stale-data bugs and keeps TaxSection a pure display component.

The blur-dispatch pattern is already established for both TaxSection (dollar mode) and TipSection (custom %). Tax-percentage mode follows the same pattern: local display state drives the input field; on blur, convert percent → cents and dispatch `SET_TAX_CENTS`. Switching mode clears the previous display value.

**Primary recommendation:** Add a `taxInputMode` local-state toggle (`'$' | '%'`) to TaxSection, thread `billTotalCents` from App through as a new prop, apply `Math.round(taxPercent * billTotalCents / 100)` on blur in % mode, and clear display on mode switch.

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React (useState, useEffect) | 19.1.0 | Component state for local display and mode toggle | Already in use across all sections |
| Radix UI ToggleGroup | via `radix-ui` 1.4.3 | Mode selector ($ / %) | Already used for TaxSplitMode and TipSplitMode toggles in this exact component |
| shadcn Input | local component | Text input for dollar and percent entry | Already used; consistent with existing TaxSection input |
| shadcn Label | local component | Input label | Already used |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `parseDollarsToCents` (src/lib/) | local | Reuse for dollar mode blur parsing | Dollar mode — identical to current behavior |
| Vitest + @testing-library/react | vitest ^4.1.0 | Unit tests for TaxSection | All component behavior tested at the component level |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Local `taxInputMode` state | New BillInput field `taxInputMode` | Persisting mode in global reducer is unnecessary complexity; mode is a UI concern, not a bill-data concern |
| Math.round conversion in TaxSection | Conversion in App.tsx/engine | Keeps the conversion co-located with the user input; TaxSection already owns the dollar conversion via parseDollarsToCents |

**Installation:**

No new dependencies required.

---

## Architecture Patterns

### Recommended Project Structure

No new files needed for the core implementation. Changes are concentrated in:

```
src/
├── App.tsx                        # Add billTotalCents prop to TaxSection; compute from useMemo result
├── components/
│   ├── TaxSection.tsx             # Add taxInputMode local state, % input branch, billTotalCents prop
│   └── TaxSection.test.tsx        # New TAX-03 describe block
└── engine/
    └── types.ts                   # No changes needed — taxCents remains the engine contract
```

### Pattern 1: Local Mode Toggle (UI-only state)

**What:** A `useState<'$' | '%'>` local to TaxSection tracks which input mode is active. This is not persisted to BillInput. It controls which label and input variant renders, and which blur handler branch executes.

**When to use:** Any time the UI offers two input representations of the same underlying value.

**Example:**
```typescript
// Mirrors TipSection's activePreset / customDisplay split
const [taxInputMode, setTaxInputMode] = useState<'$' | '%'>('$')
const [display, setDisplay] = useState(() => taxCents === 0 ? '' : (taxCents / 100).toFixed(2))

function handleModeChange(val: string) {
  if (!val) return // Radix fires '' on deselect
  setTaxInputMode(val as '$' | '%')
  setDisplay('') // Clear stale value on mode switch (Success Criterion 4)
  dispatch({ type: 'SET_TAX_CENTS', taxCents: 0 }) // Reset engine state on mode switch
}
```

### Pattern 2: Blur-Dispatch for Percentage Conversion

**What:** On blur in % mode, parse the display string, apply `Math.round(taxPercent * billTotalCents / 100)`, dispatch `SET_TAX_CENTS` with the integer cent result.

**When to use:** Everywhere a user-typed number must be converted before being stored as integer cents.

**Example:**
```typescript
// Source: STATE.md decision — "Math.round(taxPercent * subtotalCents / 100)"
// billTotalCents comes from App.tsx useMemo result, passed as prop
function handleBlur() {
  if (taxInputMode === '%') {
    const parsed = parseFloat(display.replace(',', '.'))
    const percent = isNaN(parsed) ? 0 : Math.min(100, Math.max(0, parsed))
    const cents = Math.round(percent * billTotalCents / 100)
    dispatch({ type: 'SET_TAX_CENTS', taxCents: cents })
  } else {
    dispatch({ type: 'SET_TAX_CENTS', taxCents: parseDollarsToCents(display) })
  }
}
```

### Pattern 3: billTotalCents Prop Threading from App.tsx

**What:** App.tsx computes `billTotalCents` inside the `useMemo` result. It is currently available as `result?.billTotalCents`. TaxSection needs this value to compute the percent conversion. Pass it as a new prop.

**When to use:** Any time a child component needs a derived value that already exists in App's useMemo result.

**Example:**
```typescript
// In App.tsx — derive billTotalCents from items, pass to TaxSection
const billTotalCents = useMemo(
  () => billInput.items.reduce((sum, item) => sum + item.priceCents, 0),
  [billInput.items]
)
// OR read from result: result?.billTotalCents ?? 0

<TaxSection
  taxCents={billInput.taxCents}
  taxSplitMode={billInput.taxSplitMode}
  billTotalCents={billTotalCents}   // NEW prop
  dispatch={dispatch}
/>
```

**Note:** The STATE.md risk note is explicit: "Stale `billTotalCents` in TaxSection for % conversion — App.tsx must pass as prop from last useMemo result; TaxSection must not re-derive it locally." Do NOT recompute `billTotalCents` in TaxSection.

**Implementation choice:** Computing `billTotalCents` in a dedicated `useMemo` (separate from the full `calculateBill` call) avoids the `result?.billTotalCents ?? 0` nullability issue when no people exist yet — since `calculateBill` is only called when `people.length > 0`.

### Pattern 4: useEffect Zero-Reset (existing, preserved)

The existing `useEffect` that clears `display` when `taxCents === 0` must still function correctly after adding % mode. When mode switches, dispatch `SET_TAX_CENTS: 0`, which triggers the effect and confirms the reset. No change needed to this guard.

### Anti-Patterns to Avoid

- **Re-deriving billTotalCents inside TaxSection:** Violates the established prop contract and risks stale data. STATE.md flags this explicitly as Phase 7's primary risk.
- **Dispatching on every keystroke:** The project has an established blur-dispatch pattern (see TaxSection dollar mode and TipSection custom %). Never dispatch during `onChange`.
- **Floating-point taxCents dispatch:** `Math.round(...)` is mandatory. Never dispatch a float as `taxCents` — the engine contract requires integer cents.
- **Persisting taxInputMode in BillInput:** Mode is UI state, not bill data. Adding it to the reducer is unnecessary scope creep.
- **Using a new action type for % mode:** The engine only cares about `taxCents` in integer cents. The conversion is a UI concern. `SET_TAX_CENTS` handles both modes.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Parsing user percent input | Custom float parser | `parseFloat` + `Math.min/max` clamp | Same pattern used in TipSection custom % |
| Parsing user dollar input | Custom parser | `parseDollarsToCents` (already exists in src/lib/) | Already handles iOS comma, partial entries, NaN |
| Equal/proportional distribution of derived taxCents | Custom splitter | `distributeEqually` / `distributeProportionally` (engine/rounding.ts) | Engine handles all rounding automatically once correct integer cents are dispatched |
| Toggle UI for mode selection | Custom radio/button | Radix ToggleGroup (already used in TaxSection for split mode) | Same component, same accessibility pattern, consistent visual style |

**Key insight:** The engine already handles everything correctly once it receives integer cents. The entire Phase 7 implementation is a UI layer concern — convert the user's percentage input to integer cents and dispatch via the existing `SET_TAX_CENTS` action.

---

## Common Pitfalls

### Pitfall 1: Stale billTotalCents when no people exist

**What goes wrong:** `result` is `null` when `billInput.people.length === 0` (App.tsx guards `calculateBill` behind a people-length check). If TaxSection reads `result?.billTotalCents ?? 0`, it gets 0 when no people are added yet, even if items have been entered.

**Why it happens:** The `calculateBill` short-circuit in App.tsx is there to prevent divide-by-zero in proportional splits, not because items don't exist.

**How to avoid:** Derive `billTotalCents` in App.tsx with its own `useMemo` that sums `billInput.items` directly — independent of the full `calculateBill` call. Pass it as a prop to TaxSection.

**Warning signs:** Tax % input entered before people are added produces 0 cents (silent failure).

### Pitfall 2: Mid-type dispatch snapback in % mode

**What goes wrong:** If `onChange` dispatches `SET_TAX_CENTS`, the input value snaps back on each keystroke because the prop flows back and the component re-renders mid-type.

**Why it happens:** Controlled input with immediate dispatch creates a feedback loop.

**How to avoid:** Local `display` state drives the input. Only `handleBlur` dispatches. This is the established pattern for both TaxSection dollar mode and TipSection custom %. No deviation.

**Warning signs:** Typing "8.5" and seeing "8" or "85" appear; cursor jumping.

### Pitfall 3: Stale display after mode switch

**What goes wrong:** User enters "$8.50", switches to "%" mode — the display still shows "8.50" which is now interpreted as a tax percentage (an absurdly large value), producing incorrect totals on next blur.

**Why it happens:** The display local state isn't cleared on mode switch.

**How to avoid:** In `handleModeChange`, always `setDisplay('')` and dispatch `SET_TAX_CENTS: 0`.

**Warning signs:** Success Criterion 4 test fails — "switching between tax input modes clears the previous value".

### Pitfall 4: Radix ToggleGroup deselect fires empty string

**What goes wrong:** Clicking an already-selected mode toggle calls `onValueChange('')`. If unguarded, this sets `taxInputMode` to `''` which breaks the conditional rendering.

**Why it happens:** Radix ToggleGroup type="single" fires `onValueChange('')` when the user clicks the already-selected item (deselects it).

**How to avoid:** Guard with `if (!val) return` — identical to the existing guard in TaxSection's `onValueChange` for split mode and TipSection's `handlePresetChange`. This is documented in comments throughout the codebase.

**Warning signs:** Clicking the active mode toggle causes the input UI to disappear or render incorrectly.

### Pitfall 5: Float dispatch from parseFloat

**What goes wrong:** `parseFloat('8.5')` returns `8.5`. If this is dispatched directly as `taxCents`, the engine receives a float, breaking the integer-cent contract.

**Why it happens:** Forgetting the `Math.round(percent * billTotalCents / 100)` step.

**How to avoid:** Always compute `Math.round(percent * billTotalCents / 100)` before dispatching. This is the locked formula from STATE.md.

**Warning signs:** `taxCents` in state is a non-integer (e.g., `8.5` instead of `850`); totals show floating-point decimal errors.

---

## Code Examples

Verified patterns from existing codebase:

### Existing Radix ToggleGroup deselect guard (reuse this pattern)
```typescript
// Source: src/components/TaxSection.tsx (existing split mode toggle)
onValueChange={val => {
  if (val) dispatch({ type: 'SET_TAX_SPLIT_MODE', mode: val as TaxSplitMode })
}}

// Source: src/components/TipSection.tsx (preset selection)
function handlePresetChange(val: string) {
  if (!val) return
  setCustomDisplay('')
  dispatch({ type: 'SET_TIP_PERCENT', tipPercent: Number(val) })
}
```

### Percentage to integer cents conversion (from STATE.md decision)
```typescript
// Source: STATE.md decisions log — "Tax percentage converted to integer cents"
const taxCents = Math.round(taxPercent * billTotalCents / 100)
```

### billTotalCents derivation in App.tsx (independent useMemo)
```typescript
// Derived separately so it works even when calculateBill returns null (no people)
const billTotalCents = useMemo(
  () => billInput.items.reduce((sum, item) => sum + item.priceCents, 0),
  [billInput.items]
)
```

### Blur-dispatch pattern (from TaxSection dollar mode)
```typescript
// Source: src/components/TaxSection.tsx
function handleBlur() {
  dispatch({ type: 'SET_TAX_CENTS', taxCents: parseDollarsToCents(display) })
}
```

### Local display state with zero-reset useEffect (preserve this)
```typescript
// Source: src/components/TaxSection.tsx
const [display, setDisplay] = useState(() => taxCents === 0 ? '' : (taxCents / 100).toFixed(2))

useEffect(() => {
  if (taxCents === 0) setDisplay('')
}, [taxCents])
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| TaxSection dispatched on onChange (INT-01 bug) | Blur-dispatch with local display state | Phase 4 (INT-01 fix) | Mid-type snapback eliminated; dollar mode now reliable baseline for Phase 7 |
| tipPercent initial state = 15 | tipPercent initial state = 0 | Phase 6 | No preset is active on load; consistent with tax mode behavior |

---

## Open Questions

1. **Which UI control for the mode toggle: ToggleGroup or simple buttons?**
   - What we know: The project already uses Radix ToggleGroup for two binary toggles in TaxSection (split mode). Adding a third ToggleGroup for input mode is consistent.
   - What's unclear: Whether `type="single"` enforces that one option always remains active (preventing deselect entirely), which would eliminate the empty-string guard need.
   - Recommendation: Use ToggleGroup with the deselect guard regardless. The guard costs nothing and prevents subtle bugs.

2. **Label text for the % input**
   - What we know: Dollar mode uses label "Tax amount". The % counterpart needs a label.
   - What's unclear: Exact copy is not specified in requirements.
   - Recommendation: Use "Tax %" as the label. Matches the "Custom %" label convention from TipSection.

3. **Placeholder text for the % input**
   - What we know: Dollar mode uses "0.00". TipSection custom % uses "0".
   - Recommendation: Use "0" for the % input — percentage is typically a whole number and the "0" placeholder is already established for % inputs.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.0 |
| Config file | vite.config.ts (`test.environment: 'node'`, `// @vitest-environment jsdom` per-file override) |
| Quick run command | `npx vitest run src/components/TaxSection.test.tsx` |
| Full suite command | `npx vitest run` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| TAX-03 | Toggle between "$ Amount" and "%" modes renders correct input | unit | `npx vitest run src/components/TaxSection.test.tsx` | ❌ Wave 0 |
| TAX-03 | Dollar mode dispatches SET_TAX_CENTS via parseDollarsToCents (unchanged) | unit | `npx vitest run src/components/TaxSection.test.tsx` | ❌ Wave 0 |
| TAX-03 | % mode: typing "8.5", blur dispatches SET_TAX_CENTS = Math.round(0.085 * billTotalCents) | unit | `npx vitest run src/components/TaxSection.test.tsx` | ❌ Wave 0 |
| TAX-03 | % mode: result is integer cents (no float dispatch) | unit | `npx vitest run src/components/TaxSection.test.tsx` | ❌ Wave 0 |
| TAX-03 | Switching from $ to % clears display and dispatches SET_TAX_CENTS: 0 | unit | `npx vitest run src/components/TaxSection.test.tsx` | ❌ Wave 0 |
| TAX-03 | Switching from % to $ clears display and dispatches SET_TAX_CENTS: 0 | unit | `npx vitest run src/components/TaxSection.test.tsx` | ❌ Wave 0 |
| TAX-03 | NaN/empty % input falls back to 0 on blur | unit | `npx vitest run src/components/TaxSection.test.tsx` | ❌ Wave 0 |
| TAX-03 | % clamped to [0, 100] — "150" → 100% worth of cents | unit | `npx vitest run src/components/TaxSection.test.tsx` | ❌ Wave 0 |

### Sampling Rate

- **Per task commit:** `npx vitest run src/components/TaxSection.test.tsx`
- **Per wave merge:** `npx vitest run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps

- [ ] `src/components/TaxSection.test.tsx` — add `describe('TaxSection (TAX-03 — tax % mode)')` block covering all 8 behaviors above (file already exists, new describe block needed)

*(Existing test infrastructure is present. Only a new describe block is needed — no new files, no framework install.)*

---

## Sources

### Primary (HIGH confidence)

- `src/components/TaxSection.tsx` — current implementation, prop interface, display state pattern, zero-reset useEffect, Radix deselect guard
- `src/components/TipSection.tsx` — blur-dispatch pattern for % input, clamping logic, mode-switching pattern
- `src/engine/types.ts` — BillInput interface; `taxCents: number` is the integer-cent contract
- `src/engine/calculate.ts` — confirms engine consumes `taxCents` directly; no awareness of input mode
- `src/App.tsx` — billReducer, BillAction union, useMemo gate on people.length
- `.planning/STATE.md` decisions log — explicit Phase 7 formula (`Math.round(taxPercent * subtotalCents / 100)`) and risk note (stale billTotalCents)

### Secondary (MEDIUM confidence)

- `src/engine/rounding.ts` — distributeEqually / distributeProportionally; confirms integer-cent-in → integer-cent-out contract
- `src/lib/parseDollarsToCents.ts` — reusable for dollar mode blur handler
- `.planning/ROADMAP.md` — Success Criteria 1-4 for TAX-03

### Tertiary (LOW confidence)

- None. All findings are grounded in the existing codebase.

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — no new dependencies; entire implementation uses existing Radix, React, and shadcn patterns already in codebase
- Architecture: HIGH — both the blur-dispatch pattern and the Radix deselect guard are verified from existing code; billTotalCents prop threading is confirmed as the correct approach by STATE.md
- Pitfalls: HIGH — stale-billTotalCents risk is explicitly documented in STATE.md; all other pitfalls derived from reading existing code patterns and their comments

**Research date:** 2026-03-27
**Valid until:** 2026-05-27 (stable stack — React 19, Radix, Vitest; no fast-moving dependencies involved)
