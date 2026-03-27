# Roadmap: Expense Splitter

## Milestones

- ✅ **v1.0 MVP** — Phases 1-3 (shipped 2026-03-17)
- 🚧 **v2.0 Edit & Flexibility** — Phases 4-7 (in progress)

## Phases

<details>
<summary>✅ v1.0 MVP (Phases 1-3) — SHIPPED 2026-03-17</summary>

- [x] Phase 1: Foundation (2/2 plans) — completed 2026-03-17
- [x] Phase 2: Input UI (6/6 plans) — completed 2026-03-17
- [x] Phase 3: Summary and Copy (3/3 plans) — completed 2026-03-17

Full archive: `.planning/milestones/v1.0-ROADMAP.md`

</details>

### 🚧 v2.0 Edit & Flexibility (In Progress)

**Milestone Goal:** Let users fix mistakes and customize tip/tax inputs so a dinner split can be completed without starting over.

- [ ] **Phase 4: Baseline Fixes and Engine Extension** - Fix TAX-01 prop drift and add rounding note to engine and summary
- [x] **Phase 5: Remove Capabilities** - Users can remove items and people from the bill (completed 2026-03-21)
- [x] **Phase 6: Flexible Tip Input** - Users can enter a custom tip percentage (completed 2026-03-26)
- [x] **Phase 7: Tax as Percentage Mode** - Users can enter tax as a percentage of the bill total (completed 2026-03-27)

## Phase Details

### Phase 4: Baseline Fixes and Engine Extension
**Goal**: The calculation engine is correct and trustworthy — TAX-01 prop drift is fixed and rounding is explained to users
**Depends on**: Phase 3 (v1.0 complete)
**Requirements**: INT-01, SUMM-03
**Success Criteria** (what must be TRUE):
  1. User enters a tax dollar amount and the correct value flows through to every person's total (TAX-01 no longer discards the prop)
  2. User sees a rounding note in the summary when one person absorbs an extra cent (e.g., "Alice absorbs the extra $0.01")
  3. The rounding note is produced by the engine at distribution time — SummarySection renders it verbatim, not re-derived
**Plans**: 2 plans

Plans:
- [ ] 04-01-PLAN.md — Fix TAX-01 prop drift in TaxSection (INT-01)
- [ ] 04-02-PLAN.md — Add roundingNote to engine and render in SummarySection (SUMM-03)

### Phase 5: Remove Capabilities
**Goal**: Users can correct input mistakes by removing a person or item without restarting the whole bill
**Depends on**: Phase 4
**Requirements**: ITEM-04, PEOP-02
**Success Criteria** (what must be TRUE):
  1. User can remove an item from the bill and the totals immediately recalculate without that item
  2. User can remove a person from the bill and that person no longer appears in the summary
  3. When a person is removed, any items assigned to them are reassigned to shared — they remain visible in the items list and are included in the total
  4. After removing a person or item, all remaining per-person totals are still correct and sum to the grand total
**Plans**: 3 plans

Plans:
- [ ] 05-01-PLAN.md — Wave 0: Add failing tests for REMOVE_ITEM and REMOVE_PERSON (ITEM-04, PEOP-02)
- [ ] 05-02-PLAN.md — Extend BillAction union and billReducer with REMOVE_ITEM + REMOVE_PERSON cases
- [ ] 05-03-PLAN.md — Add remove buttons to PeopleSection and ItemsSection with human verify checkpoint

### Phase 6: Flexible Tip Input
**Goal**: Users can enter any tip percentage, not just the three presets, to match what is printed on their receipt
**Depends on**: Phase 5
**Requirements**: TIP-04
**Success Criteria** (what must be TRUE):
  1. User can type a custom tip percentage alongside the 15/18/20% preset buttons and the totals recalculate on blur
  2. Entering a custom tip percentage does not cause mid-type input snapback or jank
  3. Non-numeric or out-of-range custom tip input falls back gracefully (no crash, no NaN in totals)
**Plans**: 1 plan

Plans:
- [ ] 06-01-PLAN.md — Add custom tip % input to TipSection with blur-dispatch and preset-custom interaction (TIP-04)

### Phase 7: Tax as Percentage Mode
**Goal**: Users can enter tax as a percentage from the receipt so they do not need to do mental math to convert it to a dollar amount
**Depends on**: Phase 4 (clean TaxSection baseline from INT-01 fix)
**Requirements**: TAX-03
**Success Criteria** (what must be TRUE):
  1. User can toggle between "$ Amount" and "%" tax input modes — the existing dollar-amount mode behaves identically to before
  2. User enters a tax percentage and each person's total reflects the correct tax amount derived from the bill subtotal
  3. Tax percentage is converted to integer cents before distribution — no floating-point rounding errors appear in totals
  4. Switching between tax input modes clears the previous value so stale data does not persist
**Plans**: 2 plans

Plans:
- [ ] 07-01-PLAN.md — Wave 0: Write failing TAX-03 tests for % mode behaviors (TDD RED phase)
- [ ] 07-02-PLAN.md — Thread billTotalCents prop and implement % mode in TaxSection (GREEN phase + human verify)

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. Foundation | v1.0 | 2/2 | Complete | 2026-03-17 |
| 2. Input UI | v1.0 | 6/6 | Complete | 2026-03-17 |
| 3. Summary and Copy | v1.0 | 3/3 | Complete | 2026-03-17 |
| 4. Baseline Fixes and Engine Extension | 1/2 | In Progress|  | - |
| 5. Remove Capabilities | 3/3 | Complete   | 2026-03-21 | - |
| 6. Flexible Tip Input | 1/1 | Complete   | 2026-03-26 | - |
| 7. Tax as Percentage Mode | 2/2 | Complete   | 2026-03-27 | - |
