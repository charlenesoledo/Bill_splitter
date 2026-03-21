# Architecture Research

**Domain:** Bill-splitting web app — v2.0 editing & flexible inputs
**Researched:** 2026-03-21
**Confidence:** HIGH — all findings from direct source inspection

## Integration Points

### New vs Modified

| File | Change Type | What Changes |
|------|-------------|--------------|
| `src/types.ts` | Modified | Add `taxMode`, `taxPercent` to `BillInput`; add `roundingNote` to `BillResult` |
| `src/calculate.ts` | Modified | Compute `roundingNote`; handle tax-as-percent conversion |
| `src/App.tsx` | Modified | New reducer actions; pass `billTotalCents` to TaxSection |
| `src/components/TaxSection.tsx` | Modified | Fix TAX-01 (sync taxCents prop); add tax-% mode toggle + input |
| `src/components/TipSection.tsx` | Modified | Add custom tip % text input alongside preset buttons |
| `src/components/PeopleSection.tsx` | Modified | Add remove button per person |
| `src/components/ItemsSection.tsx` | Modified | Add remove button per item |
| `src/components/SummarySection.tsx` | Modified | Render rounding note if non-null |

**No new files needed.** All v2.0 features integrate into existing files.

## State Shape Changes

### BillInput (types.ts)

```typescript
// Current
type BillInput = {
  people: Person[];
  items: Item[];
  tipPercent: number;
  tipMode: 'equal' | 'proportional';
  taxCents: number;
  taxMode: 'equal' | 'proportional';
};

// v2.0 additions
type BillInput = {
  people: Person[];
  items: Item[];
  tipPercent: number;
  tipMode: 'equal' | 'proportional';
  taxCents: number;
  taxInputMode: 'cents' | 'percent';  // NEW — which input is active
  taxPercent: number;                  // NEW — raw percentage value
  taxMode: 'equal' | 'proportional';
};
```

### BillResult (types.ts)

```typescript
// v2.0 addition
type BillResult = {
  perPerson: { personId: string; totalCents: number }[];
  grandTotalCents: number;
  roundingNote: string | null;  // NEW — e.g. "Alice absorbs the extra $0.01"
};
```

### New Reducer Actions

```typescript
{ type: 'REMOVE_PERSON'; personId: string }
{ type: 'REMOVE_ITEM'; itemId: string }
{ type: 'SET_TAX_INPUT_MODE'; mode: 'cents' | 'percent' }
{ type: 'SET_TAX_PERCENT'; percent: number }
```

## Data Flow Changes

### Tax as Percentage

```
User types "8.5" → TaxSection local display state (blur-only dispatch)
  → on blur: dispatch SET_TAX_PERCENT(8.5)
  → App state: taxPercent = 8.5, taxInputMode = 'percent'
  → calculate.ts: taxCents = Math.round(taxPercent * subtotalCents / 100)
  → engine runs with resolved taxCents (unchanged contract)
```

App.tsx must pass `billTotalCents` (from last result) to TaxSection for the % → cents conversion.

### Remove Person (critical: orphan handling)

```
User clicks X on "Sarah"
  → dispatch REMOVE_PERSON('sarah-id')
  → reducer atomically:
      people: state.people.filter(p => p.id !== personId)
      items: state.items.map(item =>
        item.assignedTo === personId
          ? { ...item, assignedTo: 'shared' }  // reassign to shared
          : item
      )
```

Orphaned items become shared — they remain visible in the UI, don't silently vanish.

### Rounding Note

```
calculate.ts: after distributing remainders via largest-remainder algorithm
  → track which person(s) received extra cent(s)
  → if any remainder was distributed:
      roundingNote = `${absorberName} absorbs the extra $0.01`
  → else: roundingNote = null
SummarySection: renders <p>{result.roundingNote}</p> if non-null
```

## Suggested Build Order

1. **Fix TAX-01** — sync `taxCents` prop into TaxSection local display state; rename `_taxCents` to `taxCents`. Isolated fix, cleans the baseline before adding more tax complexity.
2. **Engine: rounding note** — add `roundingNote` to `BillResult`, populate in calculate.ts. Engine-only, no UI dependency.
3. **SummarySection: render rounding note** — depends on Step 2.
4. **Remove Item** — simpler remove (no cascade concern). Establishes the remove-button pattern.
5. **Remove Person** — adds orphan item reassignment on top of established pattern. Build after Remove Item.
6. **Custom Tip %** — UI-only (tipPercent already typed as number). Independent of other features.
7. **Tax as %** — most UI complexity. Needs clean TaxSection from Step 1.

## Sources

- Direct inspection: `src/types.ts`, `src/calculate.ts`, `src/rounding.ts`, `src/App.tsx`, all section components

---
*Architecture research for: Expense Splitter v2.0 — Edit & Flexibility*
*Researched: 2026-03-21*
