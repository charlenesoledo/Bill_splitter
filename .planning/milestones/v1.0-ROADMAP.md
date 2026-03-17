# Roadmap: Expense Splitter

## Overview

Three phases build from the inside out: a fully tested calculation engine first (the product's correctness foundation), then the input UI that feeds it, then the summary output that displays results. The calculation engine is built in isolation before any UI exists because all critical correctness problems — floating-point precision, rounding distribution, proportional splits, NaN guards — live there. Getting them right with tests before UI complexity is introduced is the highest-leverage early investment.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Foundation** - Project scaffold and tested calculation engine (no UI)
- [ ] **Phase 2: Input UI** - All input surfaces wired to the calculation engine
- [x] **Phase 3: Summary and Copy** - Per-person output display and share/copy feature (completed 2026-03-17)

## Phase Details

### Phase 1: Foundation
**Goal**: The calculation engine is correct, tested, and ready to power a UI
**Depends on**: Nothing (first phase)
**Requirements**: None (pure architectural foundation enabling all downstream phases)
**Success Criteria** (what must be TRUE):
  1. The project builds and runs with React 19, Vite 6, TypeScript 5, and Tailwind CSS v4
  2. The calculation engine correctly computes per-person totals for any combination of assigned and shared items
  3. Per-person totals always sum exactly to the bill total (rounding invariant holds in all test cases)
  4. Proportional tip and tax distribution produces correct per-person shares with no NaN for zero-subtotal edge cases
  5. All edge cases pass: single person, all items shared, zero-price items, everyone with equal subtotals
**Plans**: 2 plans

Plans:
- [ ] 01-01-PLAN.md — Scaffold project with Vite 6 + Tailwind v4 + shadcn + Vitest; write RED test stubs
- [ ] 01-02-PLAN.md — Implement calculation engine (types, rounding, calculateBill); turn all tests GREEN

### Phase 2: Input UI
**Goal**: Users can enter people, items, tip, and tax and see the calculation engine respond
**Depends on**: Phase 1
**Requirements**: PEOP-01, ITEM-01, ITEM-02, ITEM-03, TIP-01, TIP-02, TIP-03, TAX-01, TAX-02
**Success Criteria** (what must be TRUE):
  1. User can add people to the bill by name and they appear in the UI
  2. User can add a line item with a name and price, then assign it to one person or mark it as shared
  3. User can select a tip percentage (15%, 18%, or 20%) and choose equal or proportional split mode
  4. User can enter tax as a dollar amount and choose equal or proportional split mode
  5. All inputs work correctly on a mobile device (iOS Safari and Android Chrome keyboard behavior is correct)
**Plans**: 6 plans

Plans:
- [ ] 02-01-PLAN.md — Install test infrastructure (testing-library, jsdom, shadcn components), implement parseDollarsToCents utility, write RED Wave 0 test stubs
- [ ] 02-02-PLAN.md — Implement App.tsx useReducer with complete BillInput state machine and section layout skeleton
- [ ] 02-03-PLAN.md — Implement PeopleSection component and wire into App.tsx (PEOP-01)
- [ ] 02-04-PLAN.md — Implement ItemsSection component and wire into App.tsx (ITEM-01/02/03)
- [ ] 02-05-PLAN.md — Implement TipSection and TaxSection components and wire into App.tsx (TIP-01/02/03, TAX-01/02)
- [ ] 02-06-PLAN.md — Human verification checkpoint: all four sections on desktop and mobile

### Phase 3: Summary and Copy
**Goal**: Users see accurate per-person totals and can share the result
**Depends on**: Phase 2
**Requirements**: SUMM-01, SUMM-02
**Success Criteria** (what must be TRUE):
  1. User sees a clear per-person total for every person on the bill (e.g., "Sarah owes $34.50")
  2. All displayed per-person totals sum to the full bill total — no cent is lost or doubled
  3. User can copy the full bill summary as plain text for sharing via any messaging app
**Plans**: 3 plans

Plans:
- [ ] 03-01-PLAN.md — Build and test SummarySection.tsx (TDD: write failing tests, implement to GREEN) — SUMM-01, SUMM-02
- [ ] 03-02-PLAN.md — Wire SummarySection into App.tsx (remove void result placeholder, pass result prop)
- [ ] 03-03-PLAN.md — Human verification checkpoint: Summary section on desktop and mobile

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 0/2 | Not started | - |
| 2. Input UI | 1/6 | In Progress|  |
| 3. Summary and Copy | 3/3 | Complete   | 2026-03-17 |
