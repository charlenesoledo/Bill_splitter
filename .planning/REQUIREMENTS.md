# Requirements: Expense Splitter

**Defined:** 2026-03-16
**Core Value:** Every person at the table gets an accurate, fair total — accounting for what they ordered, shared items, tip, and tax — in under two minutes.

## v1 Requirements

### People

- [x] **PEOP-01**: User can add people to the bill by name

### Items

- [x] **ITEM-01**: User can add items with a name and price
- [x] **ITEM-02**: User can assign an item to one specific person
- [x] **ITEM-03**: User can mark an item as shared (split equally among all people)

### Tip

- [x] **TIP-01**: User can select a tip percentage from presets (15%, 18%, 20%)
- [x] **TIP-02**: User can split tip equally among all people
- [x] **TIP-03**: User can split tip proportionally based on each person's item subtotal

### Tax

- [x] **TAX-01**: User can enter tax as a dollar amount
- [x] **TAX-02**: User can split tax proportionally based on each person's item subtotal

### Summary

- [x] **SUMM-01**: User sees per-person totals ("Sarah owes $34.50") with correct rounding that sums to bill total
- [x] **SUMM-02**: User can copy the bill summary as text

## v2 Requirements

### Items
- **ITEM-V2-01**: User can remove an item from the bill
- **ITEM-V2-02**: User can enter item quantity to avoid duplicate line entries

### People
- **PEOP-V2-01**: User can remove a person from the bill

### Tip
- **TIP-V2-01**: User can enter a custom tip percentage

### Tax
- **TAX-V2-01**: User can enter tax as a percentage

### Summary
- **SUMM-V2-01**: Rounding note shown ("Alice absorbs the extra $0.01")

## Out of Scope

| Feature | Reason |
|---------|--------|
| Receipt photo / OCR | High complexity, requires backend or third-party dependency |
| Payment links (Venmo, PayPal) | Not core to the calculation problem |
| Save and share splits | No backend in v1 |
| Bill history | No persistence in v1 |
| User accounts / auth | Adds friction; ephemeral session is sufficient |
| Partial sharing by subset | UI complexity spike — defer to v2+ |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| PEOP-01 | Phase 2 | Complete |
| ITEM-01 | Phase 2 | Complete |
| ITEM-02 | Phase 2 | Complete |
| ITEM-03 | Phase 2 | Complete |
| TIP-01 | Phase 2 | Complete |
| TIP-02 | Phase 2 | Complete |
| TIP-03 | Phase 2 | Complete |
| TAX-01 | Phase 2 | Complete |
| TAX-02 | Phase 2 | Complete |
| SUMM-01 | Phase 3 | Complete |
| SUMM-02 | Phase 3 | Complete |

**Coverage:**
- v1 requirements: 11 total
- Mapped to phases: 11
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-16*
*Last updated: 2026-03-16 after roadmap creation*
