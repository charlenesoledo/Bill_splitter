# Project Research Summary

**Project:** Expense Splitter
**Domain:** Frontend-only restaurant bill splitting web app
**Researched:** 2026-03-16
**Confidence:** HIGH

## Executive Summary

This is a single-screen, frontend-only bill splitting calculator aimed at the end-of-dinner moment when a group needs to divide a restaurant check. The well-established competitive landscape (Splitwise, Tab, Divvy, Billr) confirms a stable, well-understood feature set. The recommended approach is a lean React + Vite + TypeScript stack with zero external state library, built around a centralized pure calculation engine that drives a summary view via unidirectional data flow. The project scope is explicitly constrained: no backend, no auth, no receipt OCR, no payment integration — this is a calculation tool, not a platform.

The single most important architectural decision is to isolate the calculation engine as a pure function (`calculate(state) => results`) and build it first, before any UI exists. All the hardest correctness problems — floating-point drift, rounding distribution, proportional tip/tax, shared item splits — are calculation engine problems. Getting them right in isolation, with tests, before UI complexity is introduced is the highest-leverage early investment. Everything downstream of the calculation engine is comparatively simple.

The primary risk is arithmetic correctness. Users check restaurant math by hand. If a per-person total is off by even one cent, or if totals don't sum to the bill, trust collapses. All three mitigation strategies — integer-cent arithmetic, the largest-remainder rounding method, and an invariant assertion that per-person totals sum to grand total — must be in place from day one of the calculation engine. They cannot be retrofitted.

## Key Findings

### Recommended Stack

The appropriate stack for this scope is deliberately minimal. React 19 with Vite 6 and TypeScript 5 is the standard 2025 setup and requires no justification. Tailwind CSS v4 is the current stable version but has breaking changes from v3: configuration is CSS-first, the plugin is `@tailwindcss/vite`, and there is no `tailwind.config.js`. Vitest 3 and `@testing-library/react` 16 cover unit and component testing without additional tooling.

What to avoid is as important as what to use. No Redux, Zustand, React Router, decimal.js, or any backend dependency. `useReducer` is sufficient for single-screen state. Integer-cent arithmetic in a utility module handles precision; no arbitrary-precision library is needed.

**Core technologies:**
- **React 19.2.1** — UI rendering — current stable, `useActionState` reduces third-party state needs
- **Vite 6.x** — build tool — fast HMR, zero config, official Tailwind v4 integration path
- **TypeScript 5.x** — type safety — essential for the calculation engine data model
- **Tailwind CSS v4.2** — styling — CSS-first config (`@import "tailwindcss"`), `@tailwindcss/vite` plugin
- **Vitest 3.x + @testing-library/react 16.x** — testing — native Vite integration, fast feedback

### Expected Features

The feature set is well-established. Every competing product has the same table stakes. The differentiators that matter most for v1 are proportional tip/tax splitting (fairer than equal, builds trust with careful users) and explicit rounding remainder attribution (transparency is a feature here, not a nice-to-have).

Partial sharing by subset of people (e.g., "shared by 2 of 5") is explicitly deferred. It is the single largest complexity spike in the feature set — it requires multi-select UI and significantly complicates the data model — and is not required for a useful v1.

**Must have (table stakes):**
- Add people by name — core identity for per-person output
- Add line items with price and assignment — the data input model users understand
- Shared items split equally among all diners — universal for appetizers and shared dishes
- Tip input with presets (15/18/20%) and custom amount — every restaurant bill has one
- Tax input as dollar amount or percentage — every restaurant bill has one
- Tip and tax split mode: equal or proportional — proportional is the fair default
- Per-person total summary with correct rounding — the entire point of the product
- Mobile-first UI — users are at the table on their phones

**Should have (competitive):**
- Running subtotal visible per person during entry — live recalculation on every change
- Rounding remainder attribution — "Alice absorbs the extra $0.01" builds trust
- Share/copy summary as text — low effort, natural next step after calculation
- Item quantity field — avoids duplicate line entries for common cases

**Defer (v2+):**
- Partial sharing by subset — high complexity spike, not needed for v1
- Receipt OCR — out of scope, requires backend or third-party dependency
- Payment integration — out of scope, requires backend and compliance surface
- Bill history / persistence — out of scope for v1; localStorage is a future path

### Architecture Approach

The architecture is a centralized state store driving a pure calculation engine, with strictly unidirectional data flow: `User Action → State Store → Calculation Engine (pure) → Summary View`. The calculation engine is the architectural centerpiece — a pure function with no UI dependency and no side effects, independently testable before any UI is built. The Summary View renders only from calculation engine output and never reads raw state directly.

The data model stores all prices as integer cents. Shared item splits are always computed at summary time (not at item-entry time) to avoid stale person-list bugs. UUIDs are assigned to people and items at creation to prevent reference corruption on deletion.

**Major components:**
1. **People Manager** — manages `people[]` in state; no dependencies on other components
2. **Items Manager** — manages `items[]`; reads `people[]` for assignment UI
3. **Settings Panel** — manages `tipConfig` and `taxConfig`; tip/tax amounts and split modes
4. **Calculation Engine** — pure function `calculate(state) => CalculationResult`; handles shared splits, proportional distribution, largest-remainder rounding
5. **Summary View** — renders from `CalculationResult` only; never touches raw state

### Critical Pitfalls

1. **Floating-point arithmetic** — `0.1 + 0.2 !== 0.3` in JavaScript. Store everything as integer cents from day one. Convert to dollars only at display boundaries. Retrofitting this later is painful.

2. **Rounding that doesn't sum to bill total** — truncating each person's share independently loses cents. Use the largest-remainder method and assert `sum(perPersonTotals) === grandTotal` as a hard invariant.

3. **Tip calculated on the wrong base** — tip on `subtotal + tax` means users are tipping on tax. Correct formula: `person_total = person_items + person_tip_share + person_tax_share` where tip is always calculated on the pre-tax subtotal. Document and test this explicitly.

4. **Shared item splits using stale person count** — if "shared" means "split among all people currently in the bill," computing that at item-entry time (rather than at summary time) means adding or removing a person later silently corrupts all shared splits.

5. **NaN cascade from proportional split on zero subtotal** — `personTip = tip * (personSubtotal / 0)` produces NaN, which propagates to every downstream value. Guard every division; fall back to equal split when subtotal is zero.

## Implications for Roadmap

Based on research, the dependency graph and pitfall phases point clearly to a 3-phase structure.

### Phase 1: Foundation — Data Model and Calculation Engine

**Rationale:** All correctness problems live here. The calculation engine is the highest-risk component and has no UI dependencies. Building and testing it in complete isolation, before any UI exists, eliminates the most common failure mode: discovering arithmetic bugs after UI complexity makes debugging difficult. The pitfall research is unambiguous — floating-point, rounding distribution, tip/tax formula, shared item split logic, and NaN guards all belong in Phase 1.

**Delivers:** Fully tested calculation engine; TypeScript interfaces for all state and result types; confirmed correct behavior for all edge cases (zero bill, single person, all shared items, proportional split on equal subtotals).

**Addresses:** Mathematical correctness (the product's core value proposition)

**Avoids:**
- Floating-point arithmetic errors (integer cents from day one)
- Rounding distribution failures (largest-remainder method implemented and tested)
- Tip/tax base formula errors (formula documented and tested as invariant)
- Shared item stale-count bug (compute at summary time, not at entry time)
- NaN cascade (guard all divisions)
- UUID-keyed items to prevent reference corruption

### Phase 2: Core UI — Input Components and State Wiring

**Rationale:** With a tested calculation engine, UI work is low-risk. This phase builds the input surfaces (People Manager, Items Manager, Settings Panel) and wires them to the state store via `useReducer`. The calculation engine is already correct; this phase is about making it accessible.

**Delivers:** Functional single-screen UI — users can add people, add items, assign items, set tip/tax, and see per-person totals update live.

**Uses:** React 19 `useReducer`, Tailwind CSS v4, Vite HMR for fast iteration

**Implements:** People Manager, Items Manager, Settings Panel, Summary View (wired to calculation engine)

**Avoids:**
- Mobile input keyboard bug — use `inputmode="decimal"` not `type="number"` on all price inputs; test on real iOS Safari
- Array-index reference corruption — UUIDs already in place from Phase 1 data model

### Phase 3: Polish and Differentiators

**Rationale:** With a correct, functional UI in place, this phase adds the features that distinguish the product from a basic calculator: live running subtotals per person, rounding remainder attribution, share/copy summary, item quantity fields. These are low-risk additions that require the full calculation pipeline to already be working.

**Delivers:** Production-ready UI with differentiating features; mobile-tested; "Start Over" with full state reset.

**Addresses:** Running subtotals, rounding transparency, share/copy summary, item quantity

**Avoids:**
- Partial reset bug — "Start Over" must reset every state field including tip/tax config
- Negative total edge cases — clamp to $0 or explain credits explicitly
- Name collision — key by UUID, display by name (already in data model)
- Invalid tip/tax inputs — validate and clamp all numeric inputs

### Phase Ordering Rationale

- Phase 1 before Phase 2 is mandatory: the calculation engine has no UI dependencies and must be correct before UI complexity is added. Discovering a rounding bug after the UI is built is significantly harder to debug and fix.
- Phase 2 before Phase 3: differentiating features (running subtotals, rounding notes, share/copy) all depend on the full calculation pipeline being wired to the UI. They cannot be built in isolation.
- The architecture research explicitly states this build order: data types → calculation engine → state store → input components → summary view. The phase structure follows this dependency chain.

### Research Flags

Phases with standard patterns (research-phase not needed):
- **Phase 1:** Calculation engine patterns for bill splitting are well-documented; largest-remainder method is standard. No novel integration work.
- **Phase 2:** React `useReducer` + Tailwind CSS v4 + Vite is a standard, well-documented stack combination. No novel integration work.
- **Phase 3:** Clipboard API and share sheet are standard browser APIs. No novel integration work.

No phases require deeper research during planning. The domain is well-understood, the stack is mainstream, and the pitfalls are fully enumerated.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | React, Vite, TypeScript versions confirmed from official docs; Tailwind v4 breaking changes confirmed from tailwindcss.com |
| Features | MEDIUM | Based on competitive analysis of 6 products (Splitwise, Tab, Divvy, Billr, SplitBill, Spliddit); core feature set is stable |
| Architecture | HIGH | Well-established patterns for calculation-heavy frontend apps; unidirectional data flow and pure calculation engine are standard |
| Pitfalls | HIGH (math), MEDIUM (UX/mobile) | Floating-point and rounding pitfalls are deterministic and well-documented; UX/mobile pitfalls are consensus-based |

**Overall confidence:** HIGH

### Gaps to Address

- **Mobile input UX:** DevTools emulation does not replicate real iOS Safari/Android Chrome keyboard behavior. Actual device testing is required to validate the `inputmode="decimal"` fix before shipping. Flag this as a required testing step in Phase 2.
- **Tailwind v4 tooling maturity:** v4 is recently stable. If unexpected CSS-first config issues arise during Phase 2 scaffolding, v3 is a fallback with no feature loss for this project scope.
- **Partial sharing deferral:** The decision to defer subset sharing to v2 is based on complexity assessment, not user research. If the target audience commonly splits items between subsets of the party (e.g., couples at a group dinner), this deferral should be revisited before finalizing v1 scope.

## Sources

### Primary (HIGH confidence)
- react.dev — React 19.2.1 version confirmation, `useActionState` API
- vitejs.dev — Vite 6.x current stable
- tailwindcss.com — Tailwind CSS v4.2, CSS-first config, `@tailwindcss/vite` plugin, breaking changes from v3
- vitest.dev — Vitest 3.x current stable

### Secondary (MEDIUM confidence)
- Competitive analysis: Splitwise, Tab, Divvy, Billr, SplitBill, Spliddit — feature set and table stakes
- Community consensus — largest-remainder method as standard rounding approach for bill splitting

### Tertiary (LOW confidence)
- Mobile input behavior — `inputmode="decimal"` fix is widely cited but requires real-device validation per research notes

---
*Research completed: 2026-03-16*
*Ready for roadmap: yes*
