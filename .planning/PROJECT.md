# Expense Splitter

## What This Is

A web app for splitting restaurant bills fairly among friends. Users add people, assign items (including shared ones like appetizers), choose tip and tax options, and get a clear per-person total at the end. Built for the end-of-dinner moment when everyone wants to know what they owe.

## Core Value

Every person at the table gets an accurate, fair total — accounting for what they ordered, shared items, tip, and tax — in under two minutes.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Add people to the bill by name
- [ ] Add items with prices and assign them to one person or mark as shared
- [ ] Shared items split equally among all people
- [ ] Choose tip percentage (15%, 18%, 20%, or custom)
- [ ] Choose how tip is split: equal across everyone OR proportional to what each person ordered
- [ ] Enter tax as amount or percentage
- [ ] Choose how tax is split: equal OR proportional
- [ ] Final summary showing each person's total ("Sarah owes $34.50")
- [ ] Correct rounding so totals add up to the bill total

### Out of Scope

- Receipt photo / OCR — complexity, v2
- Venmo / payment links — not core to the math problem
- Save and share splits — no backend needed for v1
- History of past splits — no persistence in v1

## Context

- Pure frontend app, no backend required
- Users are at a restaurant, likely on mobile
- The math is the product — rounding and shared-item logic must be correct
- Edge cases: one person, everyone shares everything, $0 items

## Constraints

- **Tech**: Frontend only (no backend, no auth, no database)
- **Scope**: v1 is the calculation engine + UI, not a social/payments product
- **Math**: Rounding must be handled precisely — totals must sum to bill total

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Frontend-only | No backend complexity needed for bill splitting math | — Pending |
| Per-person totals as primary output | User's stated goal — "Sarah owes $34.50" | — Pending |

---
*Last updated: 2026-03-16 after initialization*
