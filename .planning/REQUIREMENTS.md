# Requirements: Expense Splitter

**Defined:** 2026-03-21
**Core Value:** Every person at the table gets an accurate, fair total — accounting for what they ordered, shared items, tip, and tax — in under two minutes.

## v2.0 Requirements

Requirements for milestone v2.0 Edit & Flexibility. Each maps to roadmap phases.

### Edit Capabilities

- [x] **PEOP-02**: User can remove a person from the bill (orphaned items reassign to 'shared')
- [x] **ITEM-04**: User can remove an item from the bill

### Tip

- [x] **TIP-04**: User can enter a custom tip percentage alongside the preset options

### Tax

- [x] **INT-01**: Tax amount entered by user correctly propagates to all person totals (resolves TaxSection prop drift)
- [ ] **TAX-03**: User can enter tax as a percentage of the bill total instead of a dollar amount

### Summary

- [ ] **SUMM-03**: User sees a rounding note when one person absorbs extra cents (e.g., "Alice absorbs the extra $0.01")

## v3+ Requirements

Deferred to future releases. Tracked but not in current roadmap.

### Edit Capabilities

- **EDIT-01**: User can edit an item inline without delete-and-re-add
- **EDIT-02**: User can rename a person without cascade delete
- **EDIT-03**: User can undo a remove action

### Items

- **ITEM-05**: User can enter item quantity (e.g., 3x Burger @ $12)

### Sharing

- **SHARE-01**: User can assign an item to a subset of people (partial sharing)

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Confirmation dialogs on remove | Adds friction; re-add is trivial in a session-only app |
| Undo stack | Command pattern complexity not justified for single-screen ephemeral app |
| Inline item editing | Deferred — delete-and-re-add is sufficient for v2.0 |
| Rename a person | Deferred — cascade complexity; remove-and-re-add is sufficient for v2.0 |
| Receipt photo / OCR | High complexity, requires backend or third-party dependency |
| Venmo / payment links | Not core to the calculation problem |
| Save and share splits | No backend; ephemeral session sufficient |
| Bill history | No persistence needed |
| User accounts / auth | Adds friction, out of scope |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| INT-01 | Phase 4 | Complete |
| SUMM-03 | Phase 4 | Pending |
| ITEM-04 | Phase 5 | Complete |
| PEOP-02 | Phase 5 | Complete |
| TIP-04 | Phase 6 | Complete |
| TAX-03 | Phase 7 | Pending |

**Coverage:**
- v2.0 requirements: 6 total
- Mapped to phases: 6
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-21*
*Last updated: 2026-03-21 after v2.0 roadmap creation*
