# Expense Splitter

## What This Is

A web app for splitting restaurant bills fairly among friends. Users add people, assign items (including shared ones like appetizers), choose tip and tax options (including custom tip % and tax %), remove mistakes without restarting, and get a clear per-person total. Built for the end-of-dinner moment when everyone wants to know what they owe. Shipped as a pure frontend React app with a tested calculation engine at its core.

## Core Value

Every person at the table gets an accurate, fair total — accounting for what they ordered, shared items, tip, and tax — in under two minutes.

## Requirements

### Validated

- ✓ Add people to the bill by name — v1.0
- ✓ Add items with prices and assign them to one person or mark as shared — v1.0
- ✓ Shared items split equally among all people — v1.0
- ✓ Choose tip percentage (15%, 18%, 20%) — v1.0
- ✓ Choose how tip is split: equal OR proportional to each person's subtotal — v1.0
- ✓ Enter tax as dollar amount — v1.0
- ✓ Choose how tax is split: equal OR proportional — v1.0
- ✓ Final summary showing each person's total ("Sarah owes $34.50") with correct rounding — v1.0
- ✓ Copy the bill summary as plain text — v1.0
- ✓ Remove a person from the bill (orphaned items reassign to shared) — v2.0
- ✓ Remove an item from the bill — v2.0
- ✓ Custom tip percentage input alongside presets — v2.0
- ✓ Enter tax as a percentage of the bill total — v2.0
- ✓ Fix TaxSection.tsx prop drift (TAX-01/INT-01) — v2.0

### Active

- [ ] Remove rounding note from UI (confuses users; engine math stays correct) — v3.0
- [ ] Deploy app publicly on Vercel (free subdomain) — v3.0

### Out of Scope

- Enter item quantity — deferred to v3+
- Receipt photo / OCR — high complexity, requires backend or third-party dependency
- Venmo / payment links — not core to the calculation problem
- Save and share splits — no backend in v1; ephemeral session sufficient
- Bill history — no persistence needed
- User accounts / auth — adds friction, out of scope
- Partial sharing by subset of people — UI complexity spike, defer to v3+
- Rounding note display — removed in v3.0 (confuses end users; implementation detail not useful at the dinner table)

## Context

Shipped v2.0 with ~2,335 LOC TypeScript.
Tech stack: React 19, Vite 6, TypeScript 5, Tailwind CSS v4, Vitest, shadcn/ui.
All tests passing. Human-verified on desktop and mobile.
Known tech debt: no 02-VERIFICATION.md (Phase 2 v1.0). Rounding note removed from UI in v3.0 (was implemented but product decision reversed — confuses end users).

## Constraints

- **Tech**: Frontend only (no backend, no auth, no database)
- **Scope**: Calculation engine + UI, not a social/payments product
- **Math**: Rounding must be handled precisely — totals must sum to bill total

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Frontend-only | No backend complexity needed for bill splitting math | ✓ Good — shipped with zero backend friction |
| Per-person totals as primary output | User's stated goal — "Sarah owes $34.50" | ✓ Good — core use case delivered |
| Integer-cent arithmetic throughout engine | Eliminates float rounding errors at the source | ✓ Good — rounding invariant holds in all test cases |
| Largest-remainder algorithm for all splits | Guarantees sum(perPerson) === grandTotal | ✓ Good — no lost cents across all scenarios |
| grandTotalCents derived from perPerson.reduce() | Rounding invariant by construction, not by assertion | ✓ Good — mathematically correct |
| NaN guard: zero-weightSum falls back to distributeEqually | Prevents crash when all items are $0 | ✓ Good — edge case handled cleanly |
| Build engine in isolation before UI (Phase 1 first) | Correctness problems live in engine; solve before UI complexity | ✓ Good — all 12 engine tests green before first React component |
| useReducer for state (no external library) | Single-screen app doesn't need Redux/Zustand overhead | ✓ Good — minimal and sufficient |
| Tailwind CSS v4 CSS-first config | Bet on v4 tooling; no tailwind.config.js needed | ✓ Good — worked cleanly |
| Per-file jsdom override in Vitest | Preserve Phase 1 Node environment; only UI tests use jsdom | ✓ Good — avoids global config side effects |
| parseDollarsToCents replaces comma before stripping non-numeric | iOS decimal comma (12,99) handled correctly | ✓ Good — mobile input works correctly |
| Blur-dispatch pattern for numeric inputs (tip %, tax %) | Prevents mid-type snap-back / jank | ✓ Good — smooth UX without controlled input complexity |
| Orphaned items reassign to "shared" on person remove | Items stay in bill; user decides what to do next | ✓ Good — no data loss, predictable behavior |
| billTotalCents threaded as prop to TaxSection | Tax % mode needs subtotal reference; derived in App.tsx useMemo | ✓ Good — single source of truth, clean prop contract |
| taxInputMode local state ('$' \| '%') in TaxSection | Mode is display concern, not bill state | ✓ Good — keeps BillState engine-focused |
| Mode switch clears display and engine value | Stale dollar amount shouldn't persist when switching to % | ✓ Good — prevents confusing stale calculations |

## Current Milestone: v3.0 Go Public

**Goal:** Remove confusing UI noise and deploy the app live for anyone to use.

**Target features:**
- Remove rounding note from UI
- Deploy publicly on Vercel (free subdomain)

---
*Last updated: 2026-03-27 after v3.0 milestone start*
