# Phase 2: Input UI - Research

**Researched:** 2026-03-16
**Domain:** React 19 + useReducer state management; shadcn/ui component patterns; mobile keyboard UX (iOS Safari, Android Chrome); dollar-to-cents input conversion
**Confidence:** HIGH

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| PEOP-01 | User can add people to the bill by name | ADD_PERSON reducer action + controlled name input + state array of Person objects |
| ITEM-01 | User can add items with a name and price | ADD_ITEM reducer action + dual-field form (name: text, price: dollar string) + cents conversion on submit |
| ITEM-02 | User can assign an item to one specific person | Item form includes person selector (select or toggle) that sets assignedTo to a person id |
| ITEM-03 | User can mark an item as shared | assignedTo = 'shared' radio/toggle option in item assignment UI; pre-existing engine type supports it |
| TIP-01 | User can select a tip percentage from presets (15%, 18%, 20%) | ToggleGroup type="single" with three values dispatching SET_TIP_PERCENT |
| TIP-02 | User can split tip equally among all people | TipSplitMode toggle equal/proportional dispatching SET_TIP_SPLIT_MODE |
| TIP-03 | User can split tip proportionally based on each person's item subtotal | Same split mode toggle as TIP-02; engine already handles the calculation |
| TAX-01 | User can enter tax as a dollar amount | Dollar input field with inputmode="decimal" converting to cents; dispatches SET_TAX_CENTS |
| TAX-02 | User can split tax proportionally based on each person's item subtotal | TaxSplitMode toggle equal/proportional dispatching SET_TAX_SPLIT_MODE |
</phase_requirements>

---

## Summary

Phase 2 wires a single-screen mobile-first input UI to the Phase 1 calculation engine. The architecture centers on a single `useReducer` in `App.tsx` that owns the complete `BillInput` state. Every input component receives state slices and dispatch — no prop drilling beyond one level, no external state library. The calculation engine is called inline on every render (or in a `useMemo`) to produce live results.

The primary UI complexity in this phase is not layout — it's dollar-to-cents input conversion and mobile keyboard behavior. Users type dollars ("12.50"), the app must store cents (1250), and the conversion must survive paste, backspace, iOS numeric keyboard quirks, and Android Chrome's viewport resize on keyboard open. The recommended pattern is: store the display string in local component state, parse to cents only on blur or form submit, and dispatch the integer cents value to the reducer.

For tip preset selection (TIP-01) and split mode toggles (TIP-02/03, TAX-02), use shadcn ToggleGroup with `type="single"`. This gives keyboard accessibility, correct ARIA roles, and Radix UI's roving tabindex focus management with zero custom code.

**Primary recommendation:** Single `useReducer` in App.tsx owning the full `BillInput`; dollar inputs use `inputmode="decimal"` with local display string state and parse-on-blur; tip presets and split mode selectors use shadcn ToggleGroup.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| react | 19.1.x | UI framework + hooks | Already installed; locked decision |
| typescript | 5.8.x | Type safety | Already installed; locked decision |
| tailwindcss | 4.2.x | Utility CSS | Already installed; CSS-first config |
| shadcn/ui | 4.x (CLI) | Accessible UI primitives | Already scaffolded; button.tsx present |
| lucide-react | 0.577.x | Icons | Already installed |

### Supporting (New in Phase 2)
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @testing-library/react | ^16.x | Component interaction tests | Required for Phase 2 component tests |
| @testing-library/user-event | ^14.x | Realistic user interaction simulation | Replaces fireEvent for typing, clicking |
| @testing-library/jest-dom | ^6.x | DOM assertion matchers | toBeInTheDocument, toHaveValue, etc. |
| jsdom | ^25.x | DOM environment for Vitest | Required: current vite.config.ts uses environment: 'node' — must change to 'jsdom' for component tests |

### shadcn Components to Add
| Component | Install Command | Use |
|-----------|----------------|-----|
| toggle-group | `npx shadcn@latest add toggle-group` | Tip preset selector (15/18/20%), split mode toggles |
| input | `npx shadcn@latest add input` | Name fields, price fields, tax field |
| label | `npx shadcn@latest add label` | Form labels for accessibility |
| badge | `npx shadcn@latest add badge` | Person chips in the people list |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| ToggleGroup for tip presets | three radio inputs | ToggleGroup handles roving tabindex, ARIA, keyboard nav automatically; radios require custom styling |
| parse-on-blur pattern | react-currency-input-field | Library adds ~10KB bundle; the app needs only simple dollar-to-cents conversion; hand-rolled is sufficient here |
| jsdom | happy-dom | jsdom is the established standard; happy-dom is faster but less compliant; jsdom is correct choice for form testing |

**Installation (new dependencies only):**
```bash
npm install -D @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom
npx shadcn@latest add toggle-group input label badge
```

---

## Architecture Patterns

### Recommended Project Structure
```
src/
├── engine/
│   ├── types.ts          # BillInput, BillResult, Person, BillItem (Phase 1 - do not modify)
│   ├── calculate.ts      # calculateBill() (Phase 1 - do not modify)
│   └── rounding.ts       # distributeEqually/Proportionally (Phase 1 - do not modify)
├── components/
│   ├── ui/               # shadcn primitives (button.tsx already exists)
│   │   ├── toggle-group.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   └── badge.tsx
│   ├── PeopleSection.tsx  # PEOP-01: add people by name
│   ├── ItemsSection.tsx   # ITEM-01/02/03: add items, assign or mark shared
│   ├── TipSection.tsx     # TIP-01/02/03: tip preset + split mode
│   └── TaxSection.tsx     # TAX-01/02: tax dollar input + split mode
├── lib/
│   └── utils.ts          # cn() helper (Phase 1 - already exists)
└── App.tsx               # useReducer, BillInput state, calculateBill call
```

### Pattern 1: Single useReducer Owning BillInput
**What:** One reducer in App.tsx manages the entire `BillInput` state. Child components receive state slices + dispatch via props.
**When to use:** Single-screen app with related state; no external state library needed (confirmed in STATE.md decisions).

```typescript
// src/App.tsx
// Source: react.dev/reference/react/useReducer + project types.ts

import { useReducer, useMemo } from 'react'
import type { BillInput, Person, BillItem } from '@/engine/types'
import { calculateBill } from '@/engine/calculate'

type Action =
  | { type: 'ADD_PERSON'; name: string }
  | { type: 'ADD_ITEM'; item: Omit<BillItem, 'id'> }
  | { type: 'SET_TIP_PERCENT'; tipPercent: number }
  | { type: 'SET_TIP_SPLIT_MODE'; mode: BillInput['tipSplitMode'] }
  | { type: 'SET_TAX_CENTS'; taxCents: number }
  | { type: 'SET_TAX_SPLIT_MODE'; mode: BillInput['taxSplitMode'] }

const initialState: BillInput = {
  people: [],
  items: [],
  tipPercent: 15,
  tipSplitMode: 'equal',
  taxCents: 0,
  taxSplitMode: 'proportional',
}

function billReducer(state: BillInput, action: Action): BillInput {
  switch (action.type) {
    case 'ADD_PERSON': {
      const id = crypto.randomUUID()
      return { ...state, people: [...state.people, { id, name: action.name }] }
    }
    case 'ADD_ITEM': {
      const id = crypto.randomUUID()
      return { ...state, items: [...state.items, { id, ...action.item }] }
    }
    case 'SET_TIP_PERCENT':
      return { ...state, tipPercent: action.tipPercent }
    case 'SET_TIP_SPLIT_MODE':
      return { ...state, tipSplitMode: action.mode }
    case 'SET_TAX_CENTS':
      return { ...state, taxCents: action.taxCents }
    case 'SET_TAX_SPLIT_MODE':
      return { ...state, taxSplitMode: action.mode }
    default:
      return state
  }
}

export default function App() {
  const [billInput, dispatch] = useReducer(billReducer, initialState)
  const result = useMemo(
    () => billInput.people.length > 0 ? calculateBill(billInput) : null,
    [billInput]
  )
  // pass dispatch and slices to child sections
}
```

### Pattern 2: Dollar Input with Local Display State + Parse on Blur
**What:** Price/tax inputs store a display string in local component state. Integer cents are extracted and dispatched only on blur or form submit.
**When to use:** Any input that accepts dollar amounts (item price, tax amount).

```typescript
// Source: verified pattern from CSS-Tricks inputmode article + cents arithmetic

function PriceInput({ onCommit }: { onCommit: (cents: number) => void }) {
  const [display, setDisplay] = React.useState('')

  function parseToCents(value: string): number {
    // Remove non-numeric/decimal chars, parse float, multiply to cents
    const numeric = parseFloat(value.replace(/[^0-9.]/g, ''))
    if (isNaN(numeric)) return 0
    return Math.round(numeric * 100)  // avoids float drift: 12.99 * 100 = 1299
  }

  return (
    <input
      type="text"
      inputMode="decimal"   // numeric keyboard on iOS/Android with decimal point
      value={display}
      onChange={e => setDisplay(e.target.value)}
      onBlur={e => onCommit(parseToCents(e.target.value))}
      placeholder="0.00"
    />
  )
}
```

**Why `type="text"` not `type="number"`**: `type="number"` rejects non-numeric characters including partially-typed values like "1." — this breaks UX mid-typing. Use `type="text"` + `inputMode="decimal"` to get the mobile numeric keyboard while allowing any string in the input.

### Pattern 3: ToggleGroup for Tip Presets and Split Mode
**What:** shadcn ToggleGroup with `type="single"` for mutually exclusive selections.
**When to use:** TIP-01 (15/18/20% preset), TIP-02/03 (equal/proportional), TAX-02 (equal/proportional).

```typescript
// Source: ui.shadcn.com/docs/components/radix/toggle-group
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

// Tip preset selector (TIP-01)
<ToggleGroup
  type="single"
  value={String(tipPercent)}
  onValueChange={val => {
    if (val) dispatch({ type: 'SET_TIP_PERCENT', tipPercent: Number(val) })
  }}
>
  <ToggleGroupItem value="15">15%</ToggleGroupItem>
  <ToggleGroupItem value="18">18%</ToggleGroupItem>
  <ToggleGroupItem value="20">20%</ToggleGroupItem>
</ToggleGroup>

// Split mode toggle (TIP-02/03 and TAX-02)
<ToggleGroup
  type="single"
  value={tipSplitMode}
  onValueChange={val => {
    if (val) dispatch({ type: 'SET_TIP_SPLIT_MODE', mode: val as TipSplitMode })
  }}
>
  <ToggleGroupItem value="equal">Equal</ToggleGroupItem>
  <ToggleGroupItem value="proportional">Proportional</ToggleGroupItem>
</ToggleGroup>
```

**onValueChange guard:** Radix ToggleGroup calls `onValueChange('')` when the user clicks the already-selected item (deselecting). Guard with `if (val)` to prevent resetting to empty.

### Pattern 4: Person Selector for Item Assignment (ITEM-02/03)
**What:** When adding an item, user picks one person or "Shared" from the list of people. A `<select>` element is appropriate for mobile because it uses the native OS picker, which is touch-optimized.

```typescript
<select
  value={assignedTo}
  onChange={e => setAssignedTo(e.target.value)}
>
  <option value="shared">Shared</option>
  {people.map(p => (
    <option key={p.id} value={p.id}>{p.name}</option>
  ))}
</select>
```

**Why native `<select>` not shadcn Select:** The shadcn Select is a custom popover that does not use the OS picker. On mobile, the native `<select>` triggers the native scrollable picker, which is far more touch-friendly than a custom overlay. Use native select here.

### Anti-Patterns to Avoid
- **Storing derived state:** Never store the `BillResult` in reducer state. It is derived from `BillInput` via `calculateBill`. Compute it with `useMemo`.
- **Dispatching on every keystroke for dollar inputs:** Never call `SET_TAX_CENTS` on every character typed. Parse on blur/submit only.
- **`type="number"` for price inputs:** Breaks mid-typing UX (browser rejects "12." as invalid). Use `type="text"` + `inputMode="decimal"`.
- **Generating IDs outside the reducer:** Call `crypto.randomUUID()` inside the reducer `ADD_PERSON`/`ADD_ITEM` cases, not in the dispatch call site, to keep the reducer pure (note: `crypto.randomUUID` is pure in this context; however, for strict testability, accept an `id` in the action payload instead).

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Accessible toggle button groups | Custom CSS button group with click handlers | shadcn ToggleGroup (Radix) | Roving tabindex, ARIA `role="group"`, keyboard navigation, deselect guard — all handled |
| Unique IDs for people and items | timestamp-based IDs, Math.random() | `crypto.randomUUID()` | Built-in browser API, guaranteed unique, no dependency, works in all modern browsers including iOS Safari |
| Mobile numeric keyboard | Custom virtual keyboard overlay | `inputMode="decimal"` on `type="text"` input | Native OS keyboard, zero JS, correct decimal point on all locales |

**Key insight:** The shadcn/Radix components are worth the install for toggle groups specifically — the Radix ToggleGroup handles keyboard accessibility (arrow keys cycle through options) which is non-trivial to replicate correctly.

---

## Common Pitfalls

### Pitfall 1: iOS Safari decimal keyboard shows comma, not period
**What goes wrong:** On some iOS locales, `inputMode="decimal"` shows a comma (`,`) as the decimal separator instead of a period. Parsing with `parseFloat` on a string like "12,50" returns 12, losing the cents.
**Why it happens:** `inputMode="decimal"` respects the device locale for the decimal separator.
**How to avoid:** Before parsing, normalize the separator: `value.replace(',', '.')` before calling `parseFloat`.
**Warning signs:** Tax and price entries appear as whole numbers only on non-English iOS devices.

### Pitfall 2: ToggleGroup deselect fires onValueChange('')
**What goes wrong:** Clicking an already-selected toggle item calls `onValueChange` with an empty string, resetting the tip percentage or split mode to undefined.
**Why it happens:** Radix ToggleGroup allows deselection by design.
**How to avoid:** Guard every `onValueChange` handler with `if (val)` before dispatching.
**Warning signs:** Tip percent disappears after double-tapping a preset.

### Pitfall 3: Android Chrome viewport resize on keyboard open
**What goes wrong:** When a text input is focused near the bottom of the page on Android Chrome, the virtual keyboard opens and the input scrolls off-screen or is covered.
**Why it happens:** Since Chrome 108 (Nov 2022), the visual viewport resizes but the layout viewport does not. Content can be obscured.
**How to avoid:** Add `scrollIntoView` on input focus, wrapped in `setTimeout(fn, 300)` to let the keyboard finish animating. Keep the layout simple (single-column scroll) so inputs above the fold.
**Warning signs:** User can't see what they're typing on Android.

### Pitfall 4: Vitest environment is 'node', not 'jsdom'
**What goes wrong:** Component tests crash with "document is not defined" or "window is not defined".
**Why it happens:** `vite.config.ts` currently has `environment: 'node'` — correct for Phase 1 pure function tests, incorrect for Phase 2 DOM tests.
**How to avoid:** Change `vite.config.ts` test environment to `'jsdom'` and install `jsdom` as a dev dependency. Or use per-file environment comments: `// @vitest-environment jsdom` at the top of component test files to avoid changing the global config.
**Warning signs:** Any component test throws DOM API errors on first run.

### Pitfall 5: Assigning items before people exist
**What goes wrong:** The item form shows a person selector, but if people list is empty, the select has no options and the item gets assignedTo an empty value.
**How to avoid:** Disable the "Add Item" form (or the submit button) until at least one person exists. Show an empty-state prompt: "Add at least one person first."
**Warning signs:** Items with invalid `assignedTo` values silently drop out of the calculation.

---

## Code Examples

Verified patterns from official/project sources:

### Vitest environment override per file
```typescript
// @vitest-environment jsdom
// Source: vitest.dev/guide/environment
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import PeopleSection from '@/components/PeopleSection'
```

### Testing a component that dispatches
```typescript
// Source: testing-library.com docs + vitest guide
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

it('dispatches ADD_PERSON when form is submitted', async () => {
  const dispatch = vi.fn()
  render(<PeopleSection people={[]} dispatch={dispatch} />)
  await userEvent.type(screen.getByPlaceholderText('Name'), 'Alice')
  await userEvent.click(screen.getByRole('button', { name: /add/i }))
  expect(dispatch).toHaveBeenCalledWith({ type: 'ADD_PERSON', name: 'Alice' })
})
```

### Dollar input parse-on-blur
```typescript
// Converts "12.99" → 1299, "12,99" → 1299, "abc" → 0
function parseDollarsToCents(raw: string): number {
  const normalized = raw.replace(',', '.').replace(/[^0-9.]/g, '')
  const value = parseFloat(normalized)
  return isNaN(value) ? 0 : Math.round(value * 100)
}
```

### crypto.randomUUID() in reducer
```typescript
// Source: MDN Web Docs — crypto.randomUUID() supported in all modern browsers
case 'ADD_PERSON': {
  return {
    ...state,
    people: [...state.people, { id: crypto.randomUUID(), name: action.name }]
  }
}
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Redux for single-screen state | useReducer (built-in) | React 16.8 (Hooks) | No external dependency; direct TypeScript typing |
| `type="number"` for currency | `type="text"` + `inputMode="decimal"` | Widespread adoption ~2020 | Avoids browser step-counter, allows partial input |
| uuid npm package for IDs | `crypto.randomUUID()` | Browser support: 2021+ (all targets) | No dependency; built-in; cryptographically unique |
| jQuery-style DOM scroll manipulation | `scrollIntoView()` + Chrome VirtualKeyboard API | Chrome 94+ | Native API handles keyboard overlap |

**Deprecated/outdated:**
- `pattern="[0-9]*"` for numeric keyboard: unreliable cross-browser; superseded by `inputMode="decimal"`.
- `type="number"` for price inputs: avoid in forms where partial entry must be valid mid-type.

---

## Open Questions

1. **Item assignment UI — select vs toggle buttons when people list grows large**
   - What we know: Native `<select>` is correct for mobile when list is small; becomes unwieldy at 6+ people
   - What's unclear: Max expected people count for v1 use case (restaurant table = typically 2-8)
   - Recommendation: Use native `<select>` for v1; it handles up to ~8 names comfortably. Flag in plan as a v2 consideration.

2. **Empty state before people are added**
   - What we know: Item form requires at least one person; tip/tax sections can be filled before people exist
   - What's unclear: Whether to show tip/tax sections disabled until people exist, or always show them
   - Recommendation: Show tip/tax sections always (they don't depend on people); disable "Add Item" button until at least one person exists.

3. **Live calculation display in Phase 2 vs Phase 3**
   - What we know: Phase 3 owns the full summary display (SUMM-01); Phase 2 goal is inputs only
   - What's unclear: Whether a minimal "running total" should appear in Phase 2 or is deferred entirely to Phase 3
   - Recommendation: Defer per-person display to Phase 3 per the roadmap. Phase 2 can show a simple grand total preview (optional, low-cost).

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.x |
| Config file | `vite.config.ts` (test section — currently `environment: 'node'`) |
| Quick run command | `npx vitest run` |
| Full suite command | `npx vitest run --reporter=verbose` |

**Wave 0 change required:** `vite.config.ts` must set `environment: 'jsdom'` for component tests, OR component test files must include `// @vitest-environment jsdom` as a file-level comment. The per-file approach is lower risk (does not affect existing Phase 1 pure-function tests).

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PEOP-01 | Add person by name → appears in people list | unit (component) | `npx vitest run src/components/PeopleSection.test.tsx` | No — Wave 0 |
| ITEM-01 | Add item with name + price → appears in items list | unit (component) | `npx vitest run src/components/ItemsSection.test.tsx` | No — Wave 0 |
| ITEM-02 | Assign item to specific person → assignedTo = personId | unit (component) | `npx vitest run src/components/ItemsSection.test.tsx` | No — Wave 0 |
| ITEM-03 | Mark item shared → assignedTo = 'shared' | unit (component) | `npx vitest run src/components/ItemsSection.test.tsx` | No — Wave 0 |
| TIP-01 | Select 15/18/20% preset → tipPercent dispatched correctly | unit (component) | `npx vitest run src/components/TipSection.test.tsx` | No — Wave 0 |
| TIP-02 | Toggle equal split mode → tipSplitMode = 'equal' | unit (component) | `npx vitest run src/components/TipSection.test.tsx` | No — Wave 0 |
| TIP-03 | Toggle proportional split mode → tipSplitMode = 'proportional' | unit (component) | `npx vitest run src/components/TipSection.test.tsx` | No — Wave 0 |
| TAX-01 | Enter dollar tax → taxCents dispatched as integer cents | unit (component) | `npx vitest run src/components/TaxSection.test.tsx` | No — Wave 0 |
| TAX-02 | Toggle tax split mode → taxSplitMode dispatched | unit (component) | `npx vitest run src/components/TaxSection.test.tsx` | No — Wave 0 |

### Sampling Rate
- **Per task commit:** `npx vitest run` (all tests, fast)
- **Per wave merge:** `npx vitest run --reporter=verbose`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `src/components/PeopleSection.test.tsx` — covers PEOP-01
- [ ] `src/components/ItemsSection.test.tsx` — covers ITEM-01, ITEM-02, ITEM-03
- [ ] `src/components/TipSection.test.tsx` — covers TIP-01, TIP-02, TIP-03
- [ ] `src/components/TaxSection.test.tsx` — covers TAX-01, TAX-02
- [ ] Install: `npm install -D @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom`
- [ ] Add to `vite.config.ts` or per test file: jsdom environment
- [ ] `src/lib/parseDollarsToCents.test.ts` — unit test for dollar→cents conversion edge cases (comma decimal, NaN, empty string)

---

## Sources

### Primary (HIGH confidence)
- `src/engine/types.ts` — BillInput, Person, BillItem, TipSplitMode, TaxSplitMode interfaces (project source of truth)
- `src/engine/calculate.ts` — calculateBill function signature and behavior (project source of truth)
- `package.json` — Installed dependencies (react 19.1, tailwindcss 4.2, shadcn 4.x, vitest 4.1, lucide-react 0.577)
- `vite.config.ts` — Vitest config: `environment: 'node'` (confirms Wave 0 gap)
- [react.dev/reference/react/useReducer](https://react.dev/reference/react/useReducer) — useReducer TypeScript discriminated union pattern
- [ui.shadcn.com/docs/components/radix/toggle-group](https://ui.shadcn.com/docs/components/radix/toggle-group) — ToggleGroup installation + usage pattern
- [radix-ui.com/primitives/docs/components/toggle-group](https://www.radix-ui.com/primitives/docs/components/toggle-group) — Radix ToggleGroup onValueChange deselect behavior

### Secondary (MEDIUM confidence)
- [CSS-Tricks — Everything You Ever Wanted to Know About inputmode](https://css-tricks.com/everything-you-ever-wanted-to-know-about-inputmode/) — inputMode="decimal" on iOS Safari behavior, confirmed by multiple developer sources
- [Ben Nadel — Dynamically Swapping Input Keyboard InputMode On iOS](https://www.bennadel.com/blog/4484-dynamically-swapping-input-keyboard-inputmode-on-ios.htm) — iOS keyboard switching behavior

### Tertiary (LOW confidence — flag for validation on device)
- Android Chrome keyboard overlap: search results indicate `scrollIntoView` + 300ms `setTimeout` pattern; real-device testing is required (flagged in STATE.md blockers)
- iOS locale decimal comma issue: reported in community sources; should be validated on a non-English iOS device

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — existing package.json confirmed; shadcn docs verified
- Architecture: HIGH — useReducer pattern verified via react.dev; types.ts examined directly
- Mobile input patterns: MEDIUM — inputMode="decimal" is well-documented; real-device behavior requires manual QA
- Pitfalls: MEDIUM — ToggleGroup deselect and Android viewport resize verified via official/semi-official sources

**Research date:** 2026-03-16
**Valid until:** 2026-04-16 (stable libraries; mobile browser behavior may shift sooner)
