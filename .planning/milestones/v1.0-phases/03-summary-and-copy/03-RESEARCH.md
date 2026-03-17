# Phase 3: Summary and Copy - Research

**Researched:** 2026-03-17
**Domain:** React display component, Clipboard API, integer-cent formatting
**Confidence:** HIGH

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Per-Person Row Layout**
- Always show full breakdown per person (not collapsed/expandable)
- Each row: person name, then indented lines for Items / Tip / Tax / Total
- "Items" line shows the combined subtotal (assigned + share of shared items) — not split into assigned vs. shared
- Grand total line shown at the bottom of the summary (sum of all per-person totals)

**Summary Placement & Flow**
- SummarySection renders below TaxSection in the same single-column scroll flow — consistent with existing section pattern
- Section is always visible (no conditional hiding based on data presence)
- Section heading label displayed (e.g., "Summary") — consistent with People, Items, Tip, Tax sections

**Copy Text Format**
- Copied plain text: names + totals only (no breakdown)
  ```
  Bill split:
  Sarah: $34.50
  Marcus: $28.00
  Priya: $41.25
  Total: $103.75
  ```
- Copy button lives at the bottom of the Summary section
- After tapping Copy: button label changes to "Copied!" for ~2 seconds, then reverts to original label

**Empty & Edge States**
- Empty state (no people/items): show simple placeholder text — e.g., "Add people and items above to see the split"
- Person with $0 in items: show them in the summary with $0.00 total — no one is hidden
- Copy button: disabled (not hidden) when there is no data to copy (no people or no items)

### Claude's Discretion
- Exact section heading text ("Summary" vs. "What everyone owes" etc.)
- Exact empty state copy wording
- Styling details (dividers between rows, font weights, spacing)
- Error handling for clipboard API failure

### Deferred Ideas (OUT OF SCOPE)

None — discussion stayed within phase scope.
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| SUMM-01 | User sees per-person totals ("Sarah owes $34.50") with correct rounding that sums to bill total | `BillResult.perPerson` (PersonTotal[]) already carries all needed fields; formatting is `(cents/100).toFixed(2)`; grandTotalCents is pre-validated by engine |
| SUMM-02 | User can copy the bill summary as text | `navigator.clipboard.writeText()` is the standard Web API; confirmed available in all target browsers (Chrome, Safari, Firefox on HTTPS); no library needed |
</phase_requirements>

---

## Summary

Phase 3 is a pure presentation phase. The calculation engine is complete; `BillResult` with `perPerson: PersonTotal[]` and `grandTotalCents` is already computed in `App.tsx` and available as `result`. This phase's only job is to build one new component (`SummarySection`) that renders the results and offers a clipboard copy action.

The component is strictly read-only — no new reducer actions, no new state at the app level. The only local state needed is the `copied` boolean flag for the 2-second button feedback. No new library installations are required; `navigator.clipboard.writeText()` is a standard Web API present in all supported browsers, and the existing shadcn `Button` component handles the copy button.

The UI-SPEC is fully finalized and detailed. The planner has a precise visual contract (typography, spacing, color tokens, copy strings) and should follow it exactly rather than making additional design decisions.

**Primary recommendation:** Build `SummarySection` as a read-only section component mirroring the existing `<section>` pattern, consume `BillResult | null` from App, and wire it with `navigator.clipboard.writeText()` for SUMM-02.

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React (useState) | 19 (already installed) | `copied` state for button feedback | Established project stack |
| navigator.clipboard | Web API (no version) | Write plain text to clipboard | Standard API, no library needed, works in all modern browsers on HTTPS |
| Tailwind CSS v4 | v4 (already installed) | Styling via utility classes | Established project stack — CSS-first, no config file |
| shadcn Button | Already installed in `src/components/ui/button.tsx` | Copy button UI | Already present, matches existing section style |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@testing-library/react` + `@testing-library/user-event` | Already installed | Component tests for SummarySection | Phase test suite |
| vitest | Already installed | Test runner | All tests in this project use vitest |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `navigator.clipboard.writeText()` | `document.execCommand('copy')` | `execCommand` is deprecated; clipboard API is the current standard |
| Local `useState` for copied flag | External state / reducer | Purely ephemeral UI state — local state is correct, reducer is overkill |

**Installation:** No new packages needed. All dependencies are already installed.

---

## Architecture Patterns

### Recommended File Structure

```
src/
├── components/
│   ├── SummarySection.tsx        # new — this phase
│   └── SummarySection.test.tsx   # new — this phase
│   └── (PeopleSection, ItemsSection, TipSection, TaxSection — existing)
└── App.tsx                       # modified — wire SummarySection, remove `void result`
```

### Pattern 1: Read-Only Section Component

**What:** A React component that receives typed props, renders derived display data, and uses no dispatch.
**When to use:** When a section only consumes state (never mutates it) — SummarySection is a pure output component.
**Example (mirrors existing TaxSection structure, minus dispatch):**

```typescript
// Mirrors PeopleSection / TaxSection structure exactly
interface SummarySectionProps {
  result: BillResult | null
  people: Person[]
}

export default function SummarySection({ result, people }: SummarySectionProps) {
  // ...
  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">Summary</h2>
      {/* content */}
    </section>
  )
}
```

### Pattern 2: Ephemeral Feedback State

**What:** A single `useState<boolean>` flag controls button label swap; `setTimeout` reverts it after 2000ms.
**When to use:** Short-lived UI feedback that does not need to persist or be shared.

```typescript
const [copied, setCopied] = useState(false)

async function handleCopy() {
  const text = buildCopyText(result)
  try {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  } catch {
    // fail silently — per CONTEXT.md discretion decision
  }
}
```

### Pattern 3: Integer-Cent Display Formatting

**What:** All monetary values are stored as integer cents; display format converts at render time only.
**When to use:** Every monetary value displayed to the user.

```typescript
// Established project pattern from Phase 1 and Phase 2
function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`
}
// 3450 → "$34.50"
// 0    → "$0.00"
```

### Pattern 4: App.tsx Integration

**What:** Replace the `void result` placeholder with `<SummarySection result={result} people={billInput.people} />`.
**When to use:** After SummarySection is built and tested.

```typescript
// App.tsx — inside <div className="space-y-8">
<SummarySection result={result} people={billInput.people} />
```

The `result` is already computed via `useMemo` in App.tsx. The `people` prop is needed for the disabled-state check when `result === null` but people exist, and vice versa. Note: the disabled condition is `result === null` (no people added), which already covers the "no items" case since `calculateBill` is only called when `people.length > 0`.

### Anti-Patterns to Avoid

- **Adding reducer actions for SummarySection:** This component is read-only. No `BillAction` dispatch needed.
- **Float arithmetic for display:** Never `price / 100 * 100`. Always store cents as integers and divide only at display time.
- **Hiding $0 persons:** Per locked decision, every person appears in the list regardless of their total.
- **Using toast or modal for copy feedback:** Per CONTEXT.md, button label swap only — no toast, no modal.
- **Using `execCommand('copy')`:** Deprecated. Use `navigator.clipboard.writeText()`.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Clipboard write | Custom cross-browser clipboard shim | `navigator.clipboard.writeText()` | Standard API, already handles async, already handles permission model |
| Monetary display | Custom number formatter | `(cents / 100).toFixed(2)` prefixed with `$` | Single-line, established pattern throughout this project |
| Button component | Custom styled button element | shadcn `Button` (already installed) | Handles variant, disabled state, touch target sizing |

**Key insight:** This phase has no complex algorithmic problems. The calculation is done. The only engineering is rendering and a clipboard write — both solved by the platform/existing stack.

---

## Common Pitfalls

### Pitfall 1: Copy Button Disabled Condition

**What goes wrong:** Copy button is enabled when `result === null` (no people), leading to a copy of an empty/broken string.
**Why it happens:** Forgetting that `result` is `null` when `people.length === 0` (see App.tsx `useMemo`).
**How to avoid:** Disabled when `result === null`. The `people` prop is available for this check but `result === null` is the simpler guard.
**Warning signs:** Test with no people added — button should be visually muted and non-interactive.

### Pitfall 2: Stale `copied` State on Unmount

**What goes wrong:** `setTimeout` fires after component unmounts, causing a React state update on an unmounted component (React 18 no longer throws, but it's still a leak).
**Why it happens:** The `setTimeout` reference is not cleaned up.
**How to avoid:** Store the timeout ref and clear it in a cleanup function, or use a `useEffect` return value.

```typescript
const timeoutRef = useRef<ReturnType<typeof setTimeout>>(null)

function handleCopy() {
  // ...
  if (timeoutRef.current) clearTimeout(timeoutRef.current)
  timeoutRef.current = setTimeout(() => setCopied(false), 2000)
}
```

### Pitfall 3: Clipboard API in Non-Secure Context

**What goes wrong:** `navigator.clipboard.writeText()` throws in `http://` contexts or when the browser denies clipboard permission.
**Why it happens:** The Clipboard API requires a secure context (HTTPS or localhost) and user gesture.
**How to avoid:** Wrap in try/catch. Per locked decision in CONTEXT.md, fail silently (no error UI shown). This is acceptable — production deployment will be HTTPS; local dev runs on `localhost` which is a secure context.

### Pitfall 4: Grand Total Does Not Match Sum

**What goes wrong:** Grand total displayed in UI differs from sum of per-person totals by a cent.
**Why it happens:** Recalculating grand total in the component instead of using `result.grandTotalCents` directly.
**How to avoid:** Always use `result.grandTotalCents` from the engine. The engine guarantees this invariant by construction (see STATE.md: "grandTotalCents derived from perPerson.reduce()").

### Pitfall 5: Test File Missing `@vitest-environment jsdom` Directive

**What goes wrong:** DOM render tests fail in the default Node environment.
**Why it happens:** Project decision (STATE.md) to use per-file jsdom override rather than global config.
**How to avoid:** Every component test file MUST start with `// @vitest-environment jsdom`.

---

## Code Examples

Verified patterns from existing codebase:

### Section Component Shell (matches PeopleSection / TaxSection exactly)

```typescript
// Source: src/components/TaxSection.tsx, src/components/PeopleSection.tsx
export default function SummarySection({ result, people }: SummarySectionProps) {
  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">Summary</h2>
      {/* content */}
    </section>
  )
}
```

### Empty State (matches PeopleSection pattern)

```typescript
// Source: src/components/PeopleSection.tsx — `people.length === 0` branch
<p className="text-sm text-muted-foreground">Add people and items above to see the split</p>
```

### Per-Person Breakdown Row (from UI-SPEC)

```typescript
// Source: 03-UI-SPEC.md Layout Contract
<div className="space-y-6">
  {result.perPerson.map(pt => (
    <div key={pt.personId}>
      <p className="text-base font-semibold">{pt.name}</p>
      <div className="pl-4 mt-1 space-y-0.5">
        <div className="flex text-sm">
          <span className="w-12 text-muted-foreground">Items</span>
          <span className="tabular-nums">{formatCents(pt.subtotalCents)}</span>
        </div>
        <div className="flex text-sm">
          <span className="w-12 text-muted-foreground">Tip</span>
          <span className="tabular-nums">{formatCents(pt.tipCents)}</span>
        </div>
        <div className="flex text-sm">
          <span className="w-12 text-muted-foreground">Tax</span>
          <span className="tabular-nums">{formatCents(pt.taxCents)}</span>
        </div>
        <div className="flex text-sm font-semibold">
          <span className="w-12">Total</span>
          <span className="tabular-nums">{formatCents(pt.totalCents)}</span>
        </div>
      </div>
    </div>
  ))}
</div>
```

### Grand Total Row (from UI-SPEC)

```typescript
// Source: 03-UI-SPEC.md Layout Contract
<hr className="border-border my-4" />
<div className="flex text-base font-semibold">
  <span>Total</span>
  <span className="ml-auto tabular-nums">{formatCents(result.grandTotalCents)}</span>
</div>
```

### Copy Button (from UI-SPEC + Interaction Contract)

```typescript
// Source: 03-UI-SPEC.md Interaction Contract
<Button
  className="w-full min-h-11 mt-4"
  disabled={result === null}
  onClick={handleCopy}
>
  {copied ? 'Copied!' : 'Copy Summary'}
</Button>
```

### Clipboard Write + Feedback State

```typescript
// Source: navigator.clipboard Web API (MDN standard)
const [copied, setCopied] = useState(false)
const timeoutRef = useRef<ReturnType<typeof setTimeout>>(null)

async function handleCopy() {
  if (!result) return
  const lines = [
    'Bill split:',
    ...result.perPerson.map(pt => `${pt.name}: ${formatCents(pt.totalCents)}`),
    `Total: ${formatCents(result.grandTotalCents)}`,
  ]
  try {
    await navigator.clipboard.writeText(lines.join('\n'))
    setCopied(true)
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => setCopied(false), 2000)
  } catch {
    // fail silently
  }
}
```

### Test File Header (established project pattern)

```typescript
// Source: src/components/TaxSection.test.tsx, PeopleSection.test.tsx
// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
```

### Mocking Clipboard in Tests

```typescript
// Standard vitest pattern for clipboard API mocking
beforeEach(() => {
  Object.assign(navigator, {
    clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
  })
})
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `document.execCommand('copy')` | `navigator.clipboard.writeText()` | Deprecated ~2020 | Async, permission-aware, no hidden textarea hack needed |
| Tailwind config JS file | Tailwind v4 CSS-first (`@import "tailwindcss"` in CSS) | v4 release 2024 | No `tailwind.config.js` in this project — do NOT create one |

**Deprecated/outdated:**
- `document.execCommand('copy')`: deprecated in all major browsers; replaced by Clipboard API
- `tailwind.config.js`: not used in this project (v4 CSS-first) — adding one would break the setup

---

## Open Questions

1. **People prop necessity on SummarySection**
   - What we know: `result === null` when `people.length === 0`; the disabled condition for Copy can be derived from `result === null` alone
   - What's unclear: Whether `people` prop is needed at all, or if just `result: BillResult | null` is sufficient
   - Recommendation: Pass only `result`. The App.tsx CONTEXT.md integration note mentions `people={billInput.people}` but the disabled condition `result === null` already covers all empty cases. Planner should decide whether to include `people` for forward-compatibility or omit for simplicity. Lean toward omitting — YAGNI.

2. **`useRef` for timeout cleanup vs. simple `useState` + raw setTimeout**
   - What we know: React 18+ does not throw on state update after unmount, but it is still a leak
   - What's unclear: Whether this app's lifecycle makes unmount-during-timeout realistically possible (single-screen app, component is always mounted)
   - Recommendation: Use the `useRef` cleanup pattern anyway — it is a 3-line addition and is the correct pattern regardless of runtime risk.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest (already configured) |
| Config file | `vite.config.ts` (vitest config inline) |
| Quick run command | `npx vitest run src/components/SummarySection.test.tsx` |
| Full suite command | `npx vitest run` |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| SUMM-01 | Renders per-person breakdown with correct cent-to-dollar formatting | unit | `npx vitest run src/components/SummarySection.test.tsx` | Wave 0 |
| SUMM-01 | Grand total row shows `grandTotalCents` value | unit | `npx vitest run src/components/SummarySection.test.tsx` | Wave 0 |
| SUMM-01 | Person with $0 total is rendered (not hidden) | unit | `npx vitest run src/components/SummarySection.test.tsx` | Wave 0 |
| SUMM-01 | Empty state shown when result is null | unit | `npx vitest run src/components/SummarySection.test.tsx` | Wave 0 |
| SUMM-02 | Copy button calls `navigator.clipboard.writeText` with correct plain text | unit | `npx vitest run src/components/SummarySection.test.tsx` | Wave 0 |
| SUMM-02 | Button label changes to "Copied!" after click | unit | `npx vitest run src/components/SummarySection.test.tsx` | Wave 0 |
| SUMM-02 | Copy button is disabled when result is null | unit | `npx vitest run src/components/SummarySection.test.tsx` | Wave 0 |

### Sampling Rate

- **Per task commit:** `npx vitest run src/components/SummarySection.test.tsx`
- **Per wave merge:** `npx vitest run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps

- [ ] `src/components/SummarySection.test.tsx` — covers SUMM-01 and SUMM-02 (created in Wave 1 task)
- [ ] No framework install needed — vitest and @testing-library already installed

---

## Sources

### Primary (HIGH confidence)

- Codebase direct inspection — `src/engine/types.ts`: `BillResult`, `PersonTotal` shapes confirmed
- Codebase direct inspection — `src/App.tsx`: `result` (BillResult | null) confirmed available, `void result` placeholder confirmed
- Codebase direct inspection — `src/components/TaxSection.tsx`, `PeopleSection.tsx`: section component pattern confirmed
- Codebase direct inspection — `src/components/TaxSection.test.tsx`: test pattern (`// @vitest-environment jsdom`, vi.fn(), userEvent) confirmed
- `.planning/phases/03-summary-and-copy/03-CONTEXT.md`: all locked decisions, integration points, and clipboard API decision confirmed
- `.planning/phases/03-summary-and-copy/03-UI-SPEC.md`: visual/interaction contract fully specified

### Secondary (MEDIUM confidence)

- MDN Web Docs (Clipboard API) — `navigator.clipboard.writeText()` returns a Promise, requires secure context, standard in Chrome 66+, Firefox 63+, Safari 13.1+

### Tertiary (LOW confidence)

None.

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all libraries already installed and in use; no new dependencies
- Architecture: HIGH — component pattern fully established by 4 prior section components; data shapes confirmed from source
- Pitfalls: HIGH — derived from direct codebase inspection (STATE.md decisions, existing test patterns, UI-SPEC clipboard contract)

**Research date:** 2026-03-17
**Valid until:** 2026-04-17 (stable — no new library introductions)
