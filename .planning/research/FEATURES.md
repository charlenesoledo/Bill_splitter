# Feature Landscape

**Domain:** Bill-splitting / expense-splitting web app (frontend-only, restaurant context)
**Researched:** 2026-03-21
**Milestone:** v2.0 — editing capabilities and flexible tip/tax inputs
**Overall confidence:** MEDIUM-HIGH

---

## Context: What v1.0 Already Has

Built and shipped: add people, add items (assigned/shared), tip % selection (15/18/20), tip split mode (equal/proportional), tax as dollar amount, tax split mode (equal/proportional), per-person summary with correct rounding, clipboard copy.

**v2.0 adds:** remove person, remove item, custom tip %, tax as %, rounding note display, fix TAX-01 prop drift.

---

## Table Stakes

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Remove a person | No remove = must refresh and start over. Breaks the "under 2 min" promise. | Medium | Cascade required: removed person's items must be handled (delete or reassign to shared — open product decision) |
| Remove an item | Items entered with wrong price/name require a full restart otherwise. | Low | Self-contained, no cascade. |
| Custom tip % | 15/18/20% doesn't cover all cases. Restaurants increasingly suggest 18/20/22%. | Low-Medium | Engine already accepts `tipPercent: number` — UI-only change. |
| Tax as % | Many US receipts show tax as %. Computing dollar amount requires mental math. | Low-Medium | Mode toggle ($ vs %). Engine still receives taxCents — conversion happens before dispatch. |
| Rounding note | Largest-remainder assigns extra cent to one person arbitrarily. Without explanation, trust breaks. | Low | Engine already tracks the absorber — just needs to surface it in BillResult. |

---

## Differentiators (Deferred)

| Feature | Value | Complexity | Decision |
|---------|-------|------------|----------|
| Inline item editing | Edit without delete-and-re-add | High | Defer v3+ |
| Rename a person | Fix typo without cascade | Medium | Defer v3+ |
| Quantity per item | "3x Burger @ $12" | Medium | Explicitly deferred in PROJECT.md |

---

## Anti-Features

| Avoid | Why |
|-------|-----|
| Confirmation dialog on remove | Adds friction; session-only app, re-add is trivial |
| Undo stack | Command pattern complexity not justified for single-screen ephemeral app |
| Animated removal transitions | Utility tool used in a hurry — no transitions needed |

---

## Feature Dependencies

```
Remove person
  └── Cascade required on state.items
      Open question: delete orphaned items OR reassign to 'shared'?
      Recommendation: reassign to 'shared' — items remain visible and auditable
      Reducer: REMOVE_PERSON filters people[] and remaps items[]

Remove item
  └── No cascade. REMOVE_ITEM filters items[] by id.

Custom tip %
  └── Engine: no changes (tipPercent: number already)
      UI: add "Custom" option to ToggleGroup, reveal text input below
      Dispatch SET_TIP_PERCENT on blur only (not onChange)

Tax as %
  └── Engine: no changes (still receives taxCents)
      State: add taxInputMode: 'cents' | 'percent' and taxPercent: number to BillInput
      Computation: taxCents = Math.round(taxPercent * subtotalCents / 100)
      Fix TAX-01 simultaneously — same file, same refactor

Rounding note
  └── Engine: add roundingNote: string | null to BillResult
      UI: SummarySection renders it below per-person breakdown when non-null
```

---

## UX Behavior Specifications

### Remove Person
- X button beside each person's name badge in PeopleSection
- 44px minimum tap target (matches existing `min-h-11` convention)
- Immediate removal, no confirmation dialog
- Orphaned items reassigned to 'shared' (not silently deleted)

### Remove Item
- X button beside each item row in ItemsSection
- 44px minimum tap target
- Immediate removal, no cascade

### Custom Tip %
- Add "Custom" as fourth option in existing ToggleGroup (15% / 18% / 20% / Custom)
- When selected: reveal text input below the toggle
- `inputMode="decimal"`, dispatch on blur only, clamp to [0, 100]

### Tax as %
- Toggle control: "$ Amount" | "% of subtotal" — default stays "$ Amount"
- % mode: text input, dispatch computed taxCents on blur
- TAX-01 fix: sync taxCents prop into local display state (remove `_taxCents` alias)

### Rounding Note
- Location: below per-person breakdown, above grand total
- Text: "[Name] absorbs the extra $0.01"
- Style: `text-sm text-muted-foreground`
- Only shown when engine returns non-null roundingNote

---

## Build Order Recommendation

1. Remove item (no cascade, lowest risk, establishes pattern)
2. Remove person (cascade on items, medium complexity)
3. Custom tip % (UI-only, independent)
4. Tax as % + fix TAX-01 (bundle — same file, related concerns)
5. Rounding note (small engine change + trivial UI)

---

## Open Questions

- **Remove person cascade:** delete orphaned items vs. reassign to 'shared'. Research recommends reassign-to-shared — items remain visible and no data is silently lost. Product decision.

---

*Feature research for: Expense Splitter v2.0 — Edit & Flexibility*
*Researched: 2026-03-21*
