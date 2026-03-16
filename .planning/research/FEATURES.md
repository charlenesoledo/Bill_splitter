# Features Research: Expense Splitter

**Domain:** Restaurant bill splitting / expense splitting web app
**Researched:** 2026-03-16
**Confidence:** MEDIUM — findings based on analysis of Splitwise, Tab, Divvy, Billr, SplitBill, and Spliddit. Core feature set is stable and well-established.

---

## Table Stakes (must have or users leave)

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Add people by name | Core identity for per-person output | Low | Names only; no accounts |
| Add line items with price | The data input model every user understands | Low | Name + dollar amount |
| Assign item to one person | Most items belong to one person | Low | Single-select assignment |
| Mark item as shared (split equally) | Appetizers, shared dishes are universal | Medium | Must split across all sharers, not just all diners |
| Tip input (% or custom) | Every restaurant bill has a tip | Low | Common presets: 15/18/20/25%; custom dollar amount |
| Tax input (% or amount) | Every restaurant bill has tax | Low | Dollar amount is most reliable (read directly off receipt) |
| Per-person total summary | The whole point — "Sarah owes $34.50" | Medium | Requires correct accumulation |
| Totals must sum to bill total | Mathematical correctness IS the product | High | Rounding error kills user trust — must be handled explicitly |
| Mobile-friendly UI | Users are at the table on their phones | Medium | Touch targets, readable in dim lighting |

## Differentiators (competitive advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Tip split: proportional vs equal | Equal tip punishes light eaters; proportional is fairer | Medium | Requires per-person subtotal as intermediate step |
| Tax split: proportional vs equal | Same argument — proportional is mathematically fairer | Medium | Shared dependency with tip split mode |
| Partial sharing (subset of people) | Some items are shared by 2 of 5, not all 5 | High | Multi-select UI; biggest complexity spike in this tier |
| Running subtotal visible per person | Users want to see the math build as items are added | Medium | Live recalculation on every change |
| Rounding remainder attribution | Show who absorbs the extra penny — transparency builds trust | Medium | e.g., "Alice pays the extra $0.01" |
| Share/copy summary as text | Natural next step: send totals to the group chat | Low | Clipboard API / share sheet; no backend needed |
| Item quantity field | Ordering two of the same item is common | Low | Avoids duplicate line entry |

## Anti-Features (deliberately NOT building)

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| Receipt OCR / photo import | High complexity, error-prone, requires backend or third-party dependency | Manual item entry — fast enough for a 6-8 item restaurant bill |
| Payment integration (Venmo, Zelle) | OAuth, API keys, backend, compliance surface | Show the amounts; users settle however they choose |
| User accounts / authentication | No backend in v1; auth adds friction at the table | Ephemeral session; splitting is a one-time calculation |
| Bill history / persistence | No backend in v1; splits are never revisited | localStorage is a future path; don't architect for it now |
| Group management / recurring splits | That's Splitwise's product. Different use case entirely | Stay focused on the end-of-dinner moment |
| Currency conversion | API dependency and international edge cases | Single currency; display whatever the user inputs |

## Feature Dependencies

```
Tip split mode (proportional)   → Per-person subtotal calculation
Tax split mode (proportional)   → Per-person subtotal calculation
Per-person subtotal calculation → Item assignment (who owns what)
Item assignment                 → Add people + Add items
Partial sharing (subset)        → Add people + Add items (multi-select UI)
Rounding remainder attribution  → Per-person total calculation
Share/copy summary              → Per-person total summary
```

Key insight: proportional tip and tax splitting both depend on knowing each person's item subtotal BEFORE tip/tax are applied. The data model must store per-person item totals as an intermediate step.

## MVP Recommendation

**Include in v1:**
1. Add people by name
2. Add items with price, assign to one person or mark as shared (all diners)
3. Tip input with presets (15/18/20%) and custom
4. Tax input as dollar amount or percentage
5. Tip and tax split mode: equal OR proportional
6. Per-person total summary with correct rounding
7. Mobile-first UI

**Defer to v2:**
- Partial sharing by subset (UI complexity spike)
- Receipt OCR (explicitly out of scope per PROJECT.md)
- Payment links (explicitly out of scope per PROJECT.md)
- History/persistence (explicitly out of scope per PROJECT.md)
- Share/copy summary (include if time allows — low effort)
