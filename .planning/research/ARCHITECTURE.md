# Architecture Research: Expense Splitter

**Domain:** Frontend-only bill splitting web app
**Researched:** 2026-03-16
**Confidence:** HIGH — well-established patterns for calculation-heavy frontend apps

---

## Architecture Pattern

**Centralized state store driving a pure calculation engine, with unidirectional data flow.**

```
User Action → State Store → Calculation Engine (pure) → Summary View
```

No cycles. No side effects in the calculation layer.

## Major Components

### 1. People Manager
- Manages `people[]` in state
- Add / remove people by name
- No dependencies on other components

### 2. Items Manager
- Manages `items[]` in state
- Reads `people[]` for assignment UI
- Each item: `{ id, name, priceCents, assignedTo: personId | 'shared' }`

### 3. Settings Panel
- Manages `tipConfig` and `taxConfig` in state
- Tip: percentage (preset or custom) + split mode (equal | proportional)
- Tax: amount or percentage + split mode (equal | proportional)

### 4. Calculation Engine (CRITICAL)
- **Pure function:** `calculate(state) => results`
- No side effects, no UI dependency, no state mutation
- Inputs: people, items, tipConfig, taxConfig
- Outputs: per-person breakdown + totals
- Must be independently testable before any UI is built
- Handles: shared item splitting, proportional tip/tax, rounding (largest-remainder method)

### 5. Summary View
- Renders only from Calculation Engine output
- Never reads raw state directly
- Displays per-person totals: "Sarah owes $34.50"

## Data Model

```typescript
interface State {
  people: Person[]           // { id, name }
  items: Item[]              // { id, name, priceCents, assignedTo: string | 'shared' }
  tipConfig: TipConfig       // { mode: 'percent' | 'amount', value: number, split: 'equal' | 'proportional' }
  taxConfig: TaxConfig       // { mode: 'percent' | 'amount', value: number, split: 'equal' | 'proportional' }
}

interface CalculationResult {
  perPerson: {
    personId: string
    name: string
    itemsCents: number
    tipCents: number
    taxCents: number
    totalCents: number
  }[]
  grandTotalCents: number
  roundingNote?: string      // "Alice absorbs the extra $0.01"
}
```

## Build Order (dependencies flow down)

1. **Data types / interfaces** — define shapes before writing logic
2. **Calculation Engine** — pure function, test in isolation with no UI
3. **State Store** — wire up `useReducer` with actions
4. **People Manager** — no dependencies except state
5. **Items Manager** — depends on people list for assignment
6. **Settings Panel** — depends on nothing except state
7. **Summary View** — depends on Calculation Engine output

## Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| Pure calculation engine | Testable in isolation; logic bugs caught before UI complicates debugging |
| Integer cents throughout | Eliminates floating-point rounding errors |
| Largest-remainder rounding | Ensures per-person totals sum exactly to grand total |
| No routing | Single-screen app; no URL state needed |
| No external state library | `useReducer` sufficient; avoids boilerplate for this scope |
