# Pitfalls Research

**Domain:** Bill-splitting web app — v2.0 editing & flexible inputs
**Researched:** 2026-03-21
**Confidence:** HIGH — all findings grounded in actual v1.0 source code

## Critical Pitfalls

### 1. Remove Person Leaves Orphaned Items (HIGHEST RISK)

**The trap:** `calculateBill` silently skips items where `assignedTo` is no longer in `state.people`. The item stays visible in the UI, contributes $0 to the total, and the bill is quietly wrong.

**Root cause:** `calculate.ts` line ~34: `if (subtotals[item.assignedTo] !== undefined)` — a missing person ID results in the item being skipped without error.

**Prevention:** The `REMOVE_PERSON` reducer case must atomically handle `state.items`:
```typescript
items: state.items.map(item =>
  item.assignedTo === personId
    ? { ...item, assignedTo: 'shared' }
    : item
)
```
Reassign to shared rather than delete — items remain auditable in the UI.

**Phase:** Must be addressed in the REMOVE_PERSON reducer implementation.

---

### 2. TAX-01 Must Ship Before Tax-as-% Is Built

**The trap:** TaxSection already ignores its `taxCents` prop (aliased as `_taxCents`). Building tax-as-% mode switching on top of this unresolved prop drift would layer a second display-state bug on the first, making both impossible to isolate.

**Prevention:** Fix TAX-01 first — sync `taxCents` prop into TaxSection's local display state, remove the `_` prefix. Verify the existing dollar-amount flow works correctly before adding percentage mode.

**Phase:** Must be the first change in v2.0.

---

### 3. Custom Tip % Mid-Type Float Jank

**The trap:** If the custom tip input dispatches `SET_TIP_PERCENT` on every keystroke, typing "18." dispatches `18` immediately, snapping the input mid-type. Typing "1" then "8" would flash tip=1% before settling on 18%.

**Prevention:** Mirror TaxSection's blur-dispatch pattern — keep display string in local component state, dispatch only on blur. Also:
- Clamp to [0, 100]
- NaN fallback to previous valid value (or 0)
- Don't call `parseDollarsToCents` — parse as float with `parseFloat`

**Phase:** TipSection implementation.

---

### 4. Tax as % — Stale `billTotalCents` in Component

**The trap:** TaxSection cannot compute `Math.round(taxPercent * billTotalCents / 100)` if it derives `billTotalCents` locally — it would go stale after any item or person change.

**Prevention:** App.tsx passes `billTotalCents` (from last `useMemo` result) to TaxSection as a new prop. TaxSection uses it only on blur for the % → cents conversion.

**Phase:** TaxSection tax-as-% implementation.

---

### 5. Rounding Note Absorber Identity

**The trap:** The engine distributes remainder cents by array index position. If the UI tries to re-derive which person received them (e.g., by re-running distribution logic), it may use a different sort order and name the wrong person.

**Prevention:** The engine returns the absorber identity directly in `BillResult`:
```typescript
roundingNote: string | null  // e.g. "Alice absorbs the extra $0.01"
```
The engine constructs the note using the person's name at the time of distribution. SummarySection renders it verbatim — no re-derivation.

**Phase:** Engine `BillResult` type change and calculate.ts update.

---

### 6. Integer Arithmetic for Tax Percentage

**The trap:** `taxPercent * billTotalCents / 100` using floats risks sub-cent precision errors that break the rounding invariant.

**Prevention:** `Math.round(taxPercent * billTotalCents / 100)` — one Math.round call resolves to an integer before any further distribution. Never use `taxPercent / 100 * billTotalCents` without rounding.

**Phase:** Engine tax-as-% computation.

## Summary by Risk Level

| Pitfall | Risk | Phase to Address |
|---------|------|-----------------|
| Remove-person orphaned items | CRITICAL | REMOVE_PERSON reducer |
| TAX-01 before tax-as-% | HIGH | First change in v2.0 |
| Custom tip % mid-type jank | MEDIUM | TipSection implementation |
| Stale billTotalCents in TaxSection | MEDIUM | TaxSection tax-% implementation |
| Rounding note absorber identity | MEDIUM | Engine BillResult changes |
| Integer arithmetic for tax % | LOW | Engine tax-% computation |

## Sources

- Direct inspection: `src/calculate.ts`, `src/rounding.ts`, `src/types.ts`, `src/components/TaxSection.tsx`, `src/components/TipSection.tsx`

---
*Pitfalls research for: Expense Splitter v2.0 — Edit & Flexibility*
*Researched: 2026-03-21*
