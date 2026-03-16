# Phase 1: Foundation - Research

**Researched:** 2026-03-16
**Domain:** React 19 + Vite 6 + TypeScript 5 + Tailwind CSS v4 scaffold; pure calculation engine design; integer-cent arithmetic; largest-remainder rounding
**Confidence:** HIGH (stack verified via official docs; algorithm patterns verified via multiple sources)

---

## Summary

Phase 1 is purely about two things: standing up the project scaffold and writing a correctly tested calculation engine with no UI. The entire correctness guarantee of the product lives here — floating-point precision, rounding distribution, proportional splits, and NaN guards must all be solved before any UI is built.

The project's locked decisions — React 19, Vite 6, TypeScript 5, Tailwind CSS v4 — are all well-supported in 2026. Notably, Vite is at v8 as of March 2026, so pinning to v6 requires explicit version targeting (`npm create vite@6`). Vite 6 still receives security patches (supported branch) so the choice is valid, just intentional.

The calculation engine must work entirely in integer cents to avoid IEEE 754 floating-point errors. All user-facing dollar inputs are parsed into cents on entry, all arithmetic operates on integers, and values are formatted back to dollars only at display time. The largest-remainder method is the correct algorithm for distributing indivisible cents so that all per-person totals sum exactly to the bill total. This is not optional complexity — a naive `Math.round()` approach will silently fail the rounding invariant for many real inputs.

**Primary recommendation:** Scaffold with `npm create vite@6 -- --template react-ts`, install Tailwind v4 via `@tailwindcss/vite` plugin, add Vitest for the pure-function calculation engine tests, and write and test the engine in complete isolation before touching any UI code.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| react | 19.2.x | UI framework | Locked project decision; current stable |
| react-dom | 19.2.x | DOM renderer | Pairs with react |
| vite | 6.x | Build tool / dev server | Locked project decision; v6 is security-maintained |
| typescript | 5.x | Type safety | Locked project decision; bundled via Vite |
| tailwindcss | 4.x | Utility CSS | Locked project decision; CSS-first, no config file |
| @tailwindcss/vite | 4.x | Tailwind Vite plugin | Required for Tailwind v4 integration |

### Supporting (Testing)
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| vitest | 4.x | Test runner | Phase 1 primary test tool — pure function tests |
| @types/react | 19.x | TypeScript types for React | Required for TS compilation |
| @types/react-dom | 19.x | TypeScript types for ReactDOM | Required for TS compilation |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| integer-cent arithmetic | Decimal.js / Big.js | Libraries add bundle weight; for a simple bill splitter, hand-rolled integer-cent math is sufficient and has zero dependencies |
| Vitest | Jest | Jest requires more config in a Vite project; Vitest reuses Vite config, has Jest-compatible API, is faster |
| Tailwind v4 CSS-first | Tailwind v3 (tailwind.config.js) | v3 is a no-feature-loss fallback if v4 tooling issues arise (noted as a contingency in STATE.md) |

**Installation:**
```bash
# Scaffold (pin to Vite 6 explicitly)
npm create vite@6 my-app -- --template react-ts
cd my-app

# Tailwind v4
npm install tailwindcss @tailwindcss/vite

# Testing
npm install -D vitest

# React types (if not included by scaffold)
npm install @types/react@^19 @types/react-dom@^19
```

---

## Architecture Patterns

### Recommended Project Structure
```
src/
├── engine/            # Pure calculation logic (no React imports)
│   ├── types.ts       # Shared data types (BillInput, PersonTotal, etc.)
│   ├── calculate.ts   # Main calculation engine function
│   └── rounding.ts    # Largest-remainder rounding utility
├── engine.test.ts     # Vitest tests for the engine (lives next to src/ or in src/)
├── App.tsx            # Root React component (stub in Phase 1)
├── main.tsx           # Vite entry point
└── index.css          # @import "tailwindcss" (Tailwind v4 entry)
```

The `src/engine/` directory must have zero React dependencies. This enforces testability and makes the engine fully portable.

### Pattern 1: Integer-Cent Arithmetic
**What:** All monetary values are stored and computed as integer cents (e.g., $12.50 = 1250). Parsing happens at input boundaries; formatting happens only at output boundaries.
**When to use:** Always — this is the only correct approach for money arithmetic in JavaScript without a precision library.
**Why:** JavaScript's IEEE 754 doubles cannot represent most decimal fractions exactly. `0.1 + 0.2 === 0.30000000000000004`. Working in integers eliminates this entire class of bug.
**Example:**
```typescript
// Parse at input boundary
function parseDollars(value: string): number {
  return Math.round(parseFloat(value) * 100); // returns integer cents
}

// Format at output boundary
function formatCents(cents: number): string {
  return (cents / 100).toFixed(2); // "12.50"
}

// All arithmetic in between uses integer cents
const subtotal = item1Cents + item2Cents; // pure integer addition
```

### Pattern 2: Largest-Remainder Rounding
**What:** When distributing N cents among K people where N is not evenly divisible by K, floor-divide first, then award the remaining cents one-by-one to the people with the largest fractional remainders.
**When to use:** Any proportional split (shared items, proportional tip, proportional tax) where the sum of per-person shares must exactly equal the total.
**Why:** Naive `Math.round()` on each person's share can produce a total that is off by ±1 cent. The largest-remainder method guarantees the invariant: `sum(perPersonTotals) === billTotal`.

**Example (integer cents throughout):**
```typescript
// Source: adapted from standard largest-remainder algorithm
// All values in cents (integers)
function distributeProportionally(
  totalCents: number,
  weights: number[] // e.g., each person's subtotal in cents
): number[] {
  const weightSum = weights.reduce((a, b) => a + b, 0);

  if (weightSum === 0) {
    // Edge case: zero-subtotal (e.g., everyone has $0 items)
    // Fall back to equal split
    return distributeEqually(totalCents, weights.length);
  }

  // Step 1: floor each person's share
  const shares = weights.map(w => Math.floor((w / weightSum) * totalCents));
  const allocated = shares.reduce((a, b) => a + b, 0);
  let remainder = totalCents - allocated;

  // Step 2: compute fractional remainders for largest-remainder sort
  const fractionals = weights.map((w, i) => ({
    index: i,
    frac: (w / weightSum) * totalCents - shares[i],
  }));
  fractionals.sort((a, b) => b.frac - a.frac);

  // Step 3: award remaining cents to those with largest fractional parts
  for (let i = 0; i < remainder; i++) {
    shares[fractionals[i].index] += 1;
  }

  return shares;
}

function distributeEqually(totalCents: number, count: number): number[] {
  const base = Math.floor(totalCents / count);
  const remainder = totalCents - base * count;
  return Array.from({ length: count }, (_, i) =>
    i < remainder ? base + 1 : base
  );
}
```

### Pattern 3: NaN Guard for Zero-Subtotal Edge Case
**What:** When computing proportional shares, if the total subtotal is zero (all $0 items or empty), division produces NaN. Must guard explicitly.
**When to use:** All proportional distribution functions.
```typescript
// Always check before proportional division
if (totalSubtotalCents === 0) {
  // Fall back to equal split — all persons have $0 items, split equally
  return distributeEqually(totalToDistribute, personCount);
}
```

### Pattern 4: Calculation Engine Function Signature
**What:** One pure function that takes the full bill state and returns per-person totals.
**When to use:** This is the entire engine contract. Phase 2 wires inputs to this function; Phase 3 reads its output.
```typescript
// src/engine/types.ts
export interface BillItem {
  id: string;
  name: string;
  priceCents: number; // integer cents
  assignedTo: string | "shared"; // person id or "shared"
}

export interface Person {
  id: string;
  name: string;
}

export type TipSplitMode = "equal" | "proportional";
export type TaxSplitMode = "equal" | "proportional";

export interface BillInput {
  people: Person[];
  items: BillItem[];
  tipPercent: number; // e.g., 15 for 15%
  tipSplitMode: TipSplitMode;
  taxCents: number; // integer cents
  taxSplitMode: TaxSplitMode;
}

export interface PersonTotal {
  personId: string;
  name: string;
  subtotalCents: number;
  tipCents: number;
  taxCents: number;
  totalCents: number;
}

export interface BillResult {
  perPerson: PersonTotal[];
  billTotalCents: number; // sum of all item prices (pre-tip, pre-tax)
  tipTotalCents: number;
  taxTotalCents: number;
  grandTotalCents: number; // sum of perPerson[].totalCents — must === billTotal + tip + tax
}
```

### Anti-Patterns to Avoid
- **Storing prices as floats:** Never store `price: 12.50` — always store `priceCents: 1250`. Floats in storage means errors accumulate silently.
- **Rounding each person's share independently with Math.round():** This breaks the rounding invariant. Use the largest-remainder method instead.
- **Spreading calculation logic across React components:** All math lives in `src/engine/`. Components call the engine function; they never compute totals themselves.
- **Computing percentages as: `Math.round(subtotal * tipPercent / 100)`:** This rounds prematurely. Compute all persons' tip allocations together, apply largest-remainder over the lot.
- **Importing React in engine files:** Engine is pure TypeScript. If a file in `src/engine/` imports from React, that's a design error.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Test runner / assertions | Custom test harness | Vitest | Vitest is native to the Vite ecosystem, zero config needed, Jest-compatible API |
| CSS tooling / purging | Manual CSS | Tailwind v4 via `@tailwindcss/vite` | Auto content detection, no config file needed |
| TypeScript compilation for tests | Babel + ts-jest config | Vitest (handles TS natively via Vite/Oxc) | No separate compile step; uses same tsconfig |

**Key insight:** The calculation engine itself should be hand-rolled (no money library needed at this scale), but everything surrounding it — testing, build tooling, CSS — should use the established ecosystem tools.

---

## Common Pitfalls

### Pitfall 1: Vite Version Drift
**What goes wrong:** `npm create vite@latest` installs Vite 8 (March 2026 latest), not Vite 6 as specified.
**Why it happens:** `@latest` always resolves to the newest major.
**How to avoid:** Use `npm create vite@6 -- --template react-ts` explicitly.
**Warning signs:** `vite --version` reports 7.x or 8.x.

### Pitfall 2: Tailwind v4 CSS Entry Point Wrong
**What goes wrong:** Using `@tailwind base; @tailwind components; @tailwind utilities;` directives (v3 syntax) instead of v4 syntax. Results in build errors or unstyled output.
**Why it happens:** Most tutorials and Stack Overflow answers still show v3 syntax.
**How to avoid:** Tailwind v4 CSS entry must be exactly `@import "tailwindcss";` — one line, no directives.
**Warning signs:** Build errors mentioning unknown @tailwind directive; styles not applying.

### Pitfall 3: Float Precision in Input Parsing
**What goes wrong:** User enters "12.99" → `parseFloat("12.99")` → `12.99` → arithmetic errors accumulate.
**Why it happens:** `parseFloat` returns a float. `12.99 * 100 = 1298.9999999999998`, so `Math.floor(12.99 * 100) = 1298` (off by one cent).
**How to avoid:** Always use `Math.round(parseFloat(value) * 100)` for dollar-to-cents conversion (not floor).
**Warning signs:** Test cases with prices like $12.99 or $4.57 produce wrong totals.

### Pitfall 4: NaN Propagation from Zero-Subtotal Division
**What goes wrong:** If all people have $0 in assigned/shared items, their subtotals are 0. Proportional tip/tax calculation does `0 / 0 = NaN`. NaN then propagates through all downstream arithmetic silently.
**Why it happens:** JavaScript division `0 / 0 = NaN` and `NaN + anything = NaN`.
**How to avoid:** Guard every proportional distribution function with a zero-total check; fall back to equal split.
**Warning signs:** Test for the "zero-price items" edge case explicitly; outputs of `NaN` in totals.

### Pitfall 5: Rounding Invariant Violation (Silent)
**What goes wrong:** `Math.round()` applied to each person's share independently. Three people splitting $10.00 equally: each gets `Math.round(10.00/3 * 100) / 100 = $3.33`, total = $9.99.
**Why it happens:** Naive rounding does not account for the cent that "disappears."
**How to avoid:** Use the largest-remainder algorithm for all splits (equal and proportional).
**Warning signs:** Rounding invariant test `sum(perPerson) === grandTotal` fails intermittently.

### Pitfall 6: Vitest Not Finding Test Files
**What goes wrong:** Tests exist but `vitest run` reports 0 tests found.
**Why it happens:** Vitest defaults to finding files matching `**/*.{test,spec}.{ts,tsx,js,jsx}`. If tests are outside `src/` without config, they may be missed.
**How to avoid:** Keep tests at `src/engine/calculate.test.ts` or configure `include` in `vitest.config.ts`.
**Warning signs:** `vitest run` exits with "no test files found."

---

## Code Examples

Verified patterns from official sources and cross-referenced implementations:

### Vite + React + TypeScript + Tailwind v4 Scaffold
```bash
# Source: vite.dev official docs + tailwindcss.com official docs
npm create vite@6 expense-splitter -- --template react-ts
cd expense-splitter
npm install
npm install tailwindcss @tailwindcss/vite
npm install -D vitest
```

### vite.config.ts with Tailwind v4 and Vitest
```typescript
// Source: tailwindcss.com/docs + vitest.dev/guide
/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  test: {
    environment: 'node', // engine tests are pure — no DOM needed
    globals: true,
  },
})
```

### src/index.css (Tailwind v4 entry)
```css
/* Source: tailwindcss.com official docs */
@import "tailwindcss";
```

### tsconfig.app.json recommended settings
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true
  }
}
```

### Vitest test structure for the calculation engine
```typescript
// src/engine/calculate.test.ts
import { describe, it, expect } from 'vitest'
import { calculateBill } from './calculate'

describe('calculateBill', () => {
  it('single person, single item, no tip/tax', () => {
    const result = calculateBill({
      people: [{ id: 'a', name: 'Alice' }],
      items: [{ id: '1', name: 'Burger', priceCents: 1200, assignedTo: 'a' }],
      tipPercent: 0,
      tipSplitMode: 'equal',
      taxCents: 0,
      taxSplitMode: 'equal',
    })
    expect(result.perPerson[0].totalCents).toBe(1200)
    expect(result.grandTotalCents).toBe(1200)
  })

  it('rounding invariant: sum of perPerson equals grandTotal', () => {
    // Three people, shared item that doesn't divide evenly
    const result = calculateBill({
      people: [
        { id: 'a', name: 'Alice' },
        { id: 'b', name: 'Bob' },
        { id: 'c', name: 'Carol' },
      ],
      items: [{ id: '1', name: 'App', priceCents: 1000, assignedTo: 'shared' }],
      tipPercent: 0,
      tipSplitMode: 'equal',
      taxCents: 0,
      taxSplitMode: 'equal',
    })
    const sum = result.perPerson.reduce((acc, p) => acc + p.totalCents, 0)
    expect(sum).toBe(result.grandTotalCents)
  })

  it('no NaN when all items are zero-price', () => {
    const result = calculateBill({
      people: [{ id: 'a', name: 'Alice' }, { id: 'b', name: 'Bob' }],
      items: [{ id: '1', name: 'Free', priceCents: 0, assignedTo: 'a' }],
      tipPercent: 20,
      tipSplitMode: 'proportional',
      taxCents: 100,
      taxSplitMode: 'proportional',
    })
    result.perPerson.forEach(p => {
      expect(p.totalCents).not.toBeNaN()
    })
  })
})
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `tailwind.config.js` + PostCSS | `@tailwindcss/vite` plugin, `@import "tailwindcss"` in CSS | Tailwind v4 (Dec 2024) | No config file needed; eliminate `content` array |
| `@tailwind base/components/utilities` directives | Single `@import "tailwindcss"` | Tailwind v4 | Simpler, fewer lines |
| Jest + Babel for TS testing | Vitest (native TS via Vite) | 2023-2024 | Zero extra config for TS; reuses Vite pipeline |
| `create-react-app` scaffold | `npm create vite@latest -- --template react-ts` | 2022; CRA deprecated | CRA is unmaintained; Vite is the standard |
| Vite 6 (project default) | Vite 8 is current latest (March 2026) | Vite 7: mid-2025; Vite 8: late 2025 | Vite 6 still receives security patches; project pinned to v6 intentionally |

**Deprecated/outdated:**
- `create-react-app`: Unmaintained, do not use
- Tailwind v3 `tailwind.config.js`: Still works but v4 project should not use it
- Jest with ts-jest for Vite projects: Replaced by Vitest

---

## Open Questions

1. **Vite 6 vs Vite 8 for new project**
   - What we know: Vite 8 is current stable (March 2026); Vite 6 receives security patches but is not the latest major. Project decisions explicitly specify Vite 6.
   - What's unclear: Whether there's a specific reason for the v6 pin vs a general preference for "Vite 6 era" patterns
   - Recommendation: Honor the locked decision. Use `npm create vite@6`. Note this in the plan — if issues arise, v7 or v8 is an upgrade path, not a rework.

2. **Vitest environment for engine tests**
   - What we know: The calculation engine has zero DOM dependencies — it's pure math. Tests can run in `environment: 'node'`, which is faster.
   - What's unclear: Whether Phase 2 tests (React components) will need `jsdom` — if so, a separate `vitest.config.ts` or workspace config may be needed
   - Recommendation: For Phase 1, use `environment: 'node'`. Document that Phase 2 will need `environment: 'jsdom'` added.

3. **React 19 features used in Phase 1**
   - What we know: Phase 1 has no UI. React 19 is installed but only the project scaffold uses it.
   - What's unclear: Nothing — no React features are exercised in Phase 1 engine code.
   - Recommendation: No research needed. React 19 features (Actions, use() hook, etc.) are relevant only in Phase 2+.

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.x |
| Config file | `vitest.config.ts` (or inline in `vite.config.ts`) — Wave 0 creates this |
| Quick run command | `npx vitest run src/engine` |
| Full suite command | `npx vitest run` |

### Phase Requirements to Test Map

Phase 1 has no formal requirement IDs (pure foundation). The success criteria map directly to test cases:

| Success Criterion | Behavior | Test Type | Automated Command | File Exists? |
|---|---|---|---|---|
| SC-1: Project builds | `vite build` exits 0 | smoke | `npm run build` | Wave 0 |
| SC-2: Correct per-person totals | Items assigned correctly to people and shared | unit | `npx vitest run src/engine` | Wave 0 |
| SC-3: Rounding invariant | `sum(perPerson) === grandTotal` for all inputs | unit | `npx vitest run src/engine` | Wave 0 |
| SC-4: Proportional tip/tax, no NaN | Proportional split with zero-subtotal guard | unit | `npx vitest run src/engine` | Wave 0 |
| SC-5: Edge cases | Single person, all shared, $0 items, equal subtotals | unit | `npx vitest run src/engine` | Wave 0 |

### Sampling Rate
- **Per task commit:** `npx vitest run src/engine`
- **Per wave merge:** `npx vitest run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `src/engine/calculate.test.ts` — covers SC-2 through SC-5
- [ ] `vite.config.ts` — includes Vitest test config block
- [ ] Framework install: `npm install -D vitest` — if not present after scaffold

---

## Sources

### Primary (HIGH confidence)
- [vite.dev/guide](https://vite.dev/guide/) — Vite version requirements, scaffold command, Node.js requirements
- [tailwindcss.com/docs](https://tailwindcss.com/docs) — Tailwind v4 Vite installation, CSS-first config
- [vitest.dev/guide](https://vitest.dev/guide/) — Vitest 4.x stable, installation, TypeScript config
- [react.dev/versions](https://react.dev/versions) — React 19.2 current stable confirmed

### Secondary (MEDIUM confidence)
- [thecandidstartup.org: Upgrading to Vitest 3, Vite 6 and React 19](https://www.thecandidstartup.org/2025/03/31/vitest-3-vite-6-react-19.html) — practical upgrade notes from 2025; Vite 6 / React 19 combination verified as working
- [dev.to/woovi: Largest Remainder in JavaScript](https://dev.to/woovi/how-to-calculate-the-largest-remainder-with-javascript-4d47) — algorithm implementation reference; cross-referenced with Wikipedia definition
- [frontstuff.io: How to Handle Monetary Values in JavaScript](https://frontstuff.io/how-to-handle-monetary-values-in-javascript) — integer-cent pattern; consistent with multiple other sources

### Tertiary (LOW confidence)
- None — all critical claims verified with official docs or multiple independent sources.

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all versions verified via official docs and npm
- Architecture: HIGH — integer-cent arithmetic and largest-remainder are standard, well-documented patterns
- Pitfalls: HIGH — all pitfalls verified via official docs (Tailwind v4 syntax) or reproducible math (float precision, NaN)
- Vitest version: HIGH — vitest.dev/guide confirmed v4.1.0 current stable

**Research date:** 2026-03-16
**Valid until:** 2026-04-16 (stable ecosystem; Tailwind/Vite move fast but the installed versions are pinned)
