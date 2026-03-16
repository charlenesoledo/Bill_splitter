# Domain Pitfalls: Expense Splitter

**Domain:** Bill splitting / restaurant expense calculator (frontend-only)
**Researched:** 2026-03-16
**Confidence:** HIGH for math/rounding pitfalls; MEDIUM for UX/mobile pitfalls

---

## Critical Pitfalls

### Pitfall 1: Floating-Point Arithmetic Producing Incorrect Totals
`0.1 + 0.2 === 0.30000000000000004` in JavaScript. Running tip × personSubtotal / billTotal in a loop accumulates error. Per-person totals won't sum to the bill total.

**Prevention:** Work in integer cents throughout all calculations. Only convert to dollars at display time.
**Phase:** Calculation engine (Phase 1) — changing numeric representation later is a painful refactor.

### Pitfall 2: Rounding Distribution That Doesn't Sum to Bill Total
Dividing 1000 cents / 3 people = 333.33... Rounding each independently to 333 loses 1 cent. The sum is 999, not 1000.

**Prevention:** Use the largest remainder method — compute exact shares, truncate to cents, distribute remaining cents to people with the largest fractional remainders. Add an invariant assertion: `sum(perPersonTotals) === billTotal + tip + tax`.
**Phase:** Calculation engine (Phase 1).

### Pitfall 3: Shared Item Split Logic That Double-Counts or Excludes
"Shared" means "split among everyone" — but if shared splits are computed at item-entry time rather than summary time, the person count is stale. Adding/removing a person after items are entered produces wrong shares.

**Prevention:** Always compute shared item splits at summary/output time. "Everyone" = all people currently in the bill at calculation time.
**Phase:** Data model design (Phase 1, before UI).

### Pitfall 4: Tip and Tax Applied to the Wrong Subtotal Base
Tip calculated on `subtotal + tax` means users are tipping on the tax. A careful user who checks by hand will get a different number and consider the app broken.

**Prevention:** Define the formula explicitly: tip is always calculated on the pre-tax subtotal (standard US practice). `person_total = person_items + person_tip_share + person_tax_share`. Document and test this formula as an invariant.
**Phase:** Requirements/design (before Phase 1).

---

## Moderate Pitfalls

### Pitfall 5: Mobile Number Input UX That Blocks Decimal Entry
`type="number"` suppresses the decimal point on some iOS locales. Users at a restaurant table in a hurry are stopped cold.

**Prevention:** Use `<input type="text" inputmode="decimal" pattern="[0-9]*\.?[0-9]{0,2}">`. Test on real iOS Safari and Android Chrome — DevTools emulation does not replicate keyboard behavior.
**Phase:** UI/component layer.

### Pitfall 6: State That Breaks When Items Are Deleted or Edited
Items referenced by array index break when an earlier item is deleted — all subsequent indices shift. Item assignments become corrupted silently.

**Prevention:** Assign each item a stable UUID at creation (`crypto.randomUUID()`). Store all assignments by item ID, not array position.
**Phase:** Data model (Phase 1). Retrofitting stable IDs into an array-based model is a painful refactor.

### Pitfall 7: Proportional Split That Silently Divides by Zero
`personTip = tip * (personSubtotal / billSubtotal)`. If `billSubtotal === 0`, this produces `NaN`, which propagates to every downstream value — the entire summary shows "NaN".

**Prevention:** Guard every division. Fall back to equal split when subtotal is zero. Add a post-calculation check that throws if any per-person total is NaN or Infinity.
**Phase:** Calculation engine (Phase 1).

### Pitfall 8: Overengineering State for a Single-Session App
Reaching for Redux/Zustand entangles the calculation logic with UI state, making the math hard to test in isolation.

**Prevention:** Keep the calculation engine as pure functions: `calculateSplit(people, items, tip, tax) → { perPerson: {...} }`. No external store needed for v1.
**Phase:** Architecture decision (before Phase 1).

---

## Minor Pitfalls

- **Pitfall 9: Negative totals** — Discounts or comps can produce "Sarah owes -$5.00." Clamp to $0 or explain credits explicitly.
- **Pitfall 10: Colliding person names** — Two people named "Alex" keyed by name merge into one. Key by ID, display by name.
- **Pitfall 11: Invalid tip/tax inputs** — "20%" instead of "20", or a tip of 200%. Validate and clamp all numeric inputs.
- **Pitfall 12: Partial reset** — "Start Over" clears items but leaves tip/tax from the previous session. Reset every state field explicitly.

---

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|---|---|---|
| Calculation engine | Floating-point drift | Integer cents throughout |
| Calculation engine | Totals don't sum to bill | Largest remainder; sum invariant assertion |
| Shared items | Stale person list at entry time | Compute shared splits at summary time |
| Tip/tax order | Tipping on tax | Document formula; test the order explicitly |
| Price input components | Mobile keyboard blocks decimals | `inputmode="decimal"`; test on real devices |
| Item data model | Broken refs after delete | UUID-keyed items from day one |
| Proportional split | NaN cascade on zero subtotal | Guard all divisions; test empty-bill state |
| State architecture | Math entangled with UI state | Pure calculation function pattern |
