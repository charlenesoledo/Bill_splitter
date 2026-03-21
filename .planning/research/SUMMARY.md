# Project Research Summary

**Project:** Expense Splitter v2.0 — Edit & Flexibility
**Domain:** Frontend-only restaurant bill splitting web app
**Researched:** 2026-03-21
**Confidence:** HIGH

## Executive Summary

Expense Splitter v2.0 is a targeted feature release that adds editing capabilities and flexible tip/tax inputs to an already-shipped v1.0. Research confirms the entire feature set is implementable within the existing stack — React 19, TypeScript 5, Vite 6, Tailwind v4, shadcn/ui — with zero new dependencies. The architecture is well-understood from direct codebase inspection: all five v2.0 features slot into existing files via incremental modifications to types, reducer actions, and component UI. No new files are required.

The recommended build approach is strict dependency ordering, not feature-by-feature delivery. TAX-01 (a pre-existing prop drift bug in TaxSection) must ship first, before any further tax complexity is introduced. Rounding note engine changes follow as a pure addition, then the two remove features (item before person, because person has cascade complexity), then custom tip %, and finally tax-as-% mode. This order ensures each change builds on a verified baseline and limits blast radius at every step.

The single highest-risk area is the REMOVE_PERSON reducer: if orphaned items are not atomically reassigned to 'shared', the calculation engine silently drops them and the bill total is quietly wrong. Every other pitfall is medium or low risk and is mitigated by the blur-dispatch pattern already established in the codebase. The engine's integer-cent arithmetic contract must be maintained throughout — float arithmetic on tax percentage conversion will break the rounding invariant.

## Key Findings

### Recommended Stack

The stack is fixed at v1.0 levels. No new packages, no version changes. All v2.0 features are implementable within the current install. The one library that was installed but previously unused is `lucide-react` (already a dependency at ^0.577.0), which provides the X icon needed for remove buttons in PeopleSection and ItemsSection.

**Core technologies:**
- React 19: UI framework — already installed, no change
- TypeScript 5: Type safety — already installed, no change
- Vite 6: Build tool — already installed, no change
- Tailwind CSS v4: Styling — already installed; no change
- shadcn/ui: UI components — already installed; ToggleGroup pattern established for tip modes, reused for tax mode toggle
- Vitest + jsdom: Testing — per-file jsdom override pattern already established
- lucide-react: X icon for remove buttons — already installed, previously unused

**What NOT to add:** no state management library (useReducer is sufficient for a single-screen app), no validation library (parseDollarsToCents pattern already handles numeric inputs), no float arithmetic for tax percentage (use `Math.round(taxPercent * subtotalCents / 100)`).

### Expected Features

v1.0 delivered: add people, add items (assigned/shared), tip % presets (15/18/20%), tip split modes (equal/proportional), tax as dollar amount, tax split modes (equal/proportional), per-person summary with correct rounding, clipboard copy.

**Must have (table stakes for v2.0):**
- Remove a person — without this, any input error requires a full page refresh, breaking the "under 2 min" promise
- Remove an item — same problem for item errors; simpler than remove person (no cascade)
- Custom tip % — presets don't cover real receipts; engine already accepts `tipPercent: number`, so this is UI-only
- Tax as % — many receipts show tax as %, requiring mental math to convert; engine unchanged (still receives taxCents)
- Rounding note — the largest-remainder algorithm assigns an extra cent arbitrarily; without explanation, users distrust the output

**Defer to v3+:**
- Inline item editing — edit without delete-and-re-add
- Rename a person — fix typo without cascade
- Quantity per item ("3x Burger @ $12") — explicitly deferred in PROJECT.md
- Undo stack — command pattern complexity not justified for a single-screen ephemeral app
- Confirmation dialogs on remove — adds friction; re-add is trivial in a session-only app

**Open product decision:** when removing a person, orphaned items should be reassigned to 'shared' (research recommendation) rather than silently deleted. Items remain visible and auditable. Confirm as product intent before implementation.

### Architecture Approach

All v2.0 changes are surgical modifications to existing files. No new components are introduced. State shape gains two new fields on `BillInput` (`taxInputMode: 'cents' | 'percent'`, `taxPercent: number`) and one new field on `BillResult` (`roundingNote: string | null`). Four new reducer actions are added: `REMOVE_PERSON`, `REMOVE_ITEM`, `SET_TAX_INPUT_MODE`, `SET_TAX_PERCENT`. The engine's integer-cent contract is preserved — tax percentage is converted to cents by the engine before any distribution logic runs.

**Files modified (no new files):**
1. `src/types.ts` — add `taxInputMode`, `taxPercent` to `BillInput`; add `roundingNote` to `BillResult`
2. `src/calculate.ts` — populate `roundingNote`; handle tax-as-percent to cents conversion
3. `src/App.tsx` — new reducer actions; pass `billTotalCents` to TaxSection
4. `src/components/TaxSection.tsx` — fix TAX-01 (sync taxCents prop); add tax-% mode toggle and input
5. `src/components/TipSection.tsx` — add Custom option to ToggleGroup; add blur-dispatch text input
6. `src/components/PeopleSection.tsx` — X button per person with REMOVE_PERSON dispatch
7. `src/components/ItemsSection.tsx` — X button per item with REMOVE_ITEM dispatch
8. `src/components/SummarySection.tsx` — render `roundingNote` if non-null

### Critical Pitfalls

1. **Remove person leaves orphaned items silently dropping from total (CRITICAL)** — `calculate.ts` skips items where `assignedTo` is not in `state.people`. The `REMOVE_PERSON` reducer must atomically remap those items to `assignedTo: 'shared'`. Deleting them is wrong — they must remain visible and auditable.

2. **TAX-01 must ship before tax-as-% is built (HIGH)** — TaxSection already ignores its `taxCents` prop (aliased as `_taxCents`). Building mode-switching on top of this unresolved prop drift would layer a second display-state bug on the first. Fix TAX-01 first, verify the dollar-amount flow, then add percent mode.

3. **Custom tip % mid-type float jank (MEDIUM)** — dispatching `SET_TIP_PERCENT` on every keystroke causes input snapback mid-type (e.g., typing "18." dispatches 18 before the decimal is complete). Use blur-dispatch pattern, clamp to [0, 100], NaN fallback to 0.

4. **Stale `billTotalCents` in TaxSection for % conversion (MEDIUM)** — TaxSection cannot derive `billTotalCents` locally without going stale after any item or person change. App.tsx must pass it as a prop from the last `useMemo` result; TaxSection uses it only on blur.

5. **Rounding note absorber identity via re-derivation (MEDIUM)** — the engine distributes remainder cents by array index; any UI attempt to re-derive the absorber may use a different sort order and name the wrong person. The engine must return `roundingNote` directly in `BillResult`, constructed at distribution time. SummarySection renders it verbatim.

## Implications for Roadmap

Research supports a 4-phase structure ordered by dependency and risk, not by user-visible feature.

### Phase 1: Baseline Fixes and Engine Extension

**Rationale:** TAX-01 is a pre-existing bug that must be resolved before any further tax work — building tax-as-% on top of unresolved prop drift compounds the bug and makes both impossible to isolate. Rounding note is a pure engine addition (new field on `BillResult`) with no UI dependency; shipping it here means the type contract exists before SummarySection needs it. Both changes are low-risk and establish a clean, verified baseline for all subsequent phases.

**Delivers:** Correct TaxSection dollar-amount display (TAX-01 fixed), `roundingNote` in engine output, rounding note rendered in SummarySection. No new UI surfaces beyond the note.

**Addresses:** TAX-01 bug fix (unblocks Phase 4), rounding note (table stakes)

**Avoids:** Layering tax-as-% UI on top of unresolved TAX-01 prop drift; rounding note re-derivation bug (engine constructs the note, SummarySection renders verbatim)

### Phase 2: Remove Capabilities

**Rationale:** Remove item is the simplest possible remove feature — no cascade, no orphan handling, just `REMOVE_ITEM` filters `items[]` by id. It establishes the remove-button pattern: 44px tap target, lucide-react X icon, immediate dispatch, no confirmation dialog. Remove person follows immediately in the same phase — it reuses the established pattern and adds only the orphan-reassignment logic on top. Building both together isolates all "destructive input" UX decisions in one phase.

**Delivers:** Users can correct input mistakes without restarting. Satisfies the two highest-value table-stakes features.

**Addresses:** Remove item (table stakes), remove person (table stakes)

**Avoids:** Orphan item silent drop — atomic reassign-to-shared in REMOVE_PERSON reducer (critical pitfall, must be implemented correctly or totals are silently wrong)

### Phase 3: Flexible Tip Input

**Rationale:** Custom tip % is UI-only — the engine already accepts `tipPercent: number`. It is entirely independent of all other v2.0 changes and carries only one implementation risk (mid-type jank). Isolating it in its own phase keeps the scope narrow and the risk contained.

**Delivers:** Custom tip % alongside preset buttons. Users on receipts with non-standard gratuity percentages no longer need to guess.

**Addresses:** Custom tip % (table stakes)

**Avoids:** Mid-type dispatch jank — blur-dispatch pattern (mirror TaxSection's existing approach), NaN fallback, clamp [0, 100]

### Phase 4: Tax as % Mode

**Rationale:** Tax-as-% has the most UI complexity of any v2.0 feature: mode toggle, new text input, prop threading (`billTotalCents` from App.tsx), and integer arithmetic conversion. It depends on the clean TaxSection baseline from Phase 1. Building it last means every other feature is verified before the most complex change ships.

**Delivers:** Users can enter tax as a percentage from the receipt without mental math. Mode toggle defaults to existing "$ Amount" behavior — zero regression risk.

**Addresses:** Tax as % (table stakes)

**Avoids:** Stale `billTotalCents` — passed as prop from App.tsx; float arithmetic — `Math.round(taxPercent * subtotalCents / 100)` resolves to integer before any distribution

### Phase Ordering Rationale

- TAX-01 fix before any tax UI: prevents compounding bugs in the same file; Phase 4 depends on this
- Rounding note engine before SummarySection UI: `BillResult` type must exist before the component references it
- Remove item before remove person: establishes the button/dispatch pattern without cascade complexity, then person reuses it
- Custom tip before tax as %: independent and simpler; tax-as-% benefits from everything else being stable
- Zero new dependencies across all phases: no install or version risk at any point

### Research Flags

All phases have standard, well-specified implementation paths. No phase requires a `/gsd:research-phase` call during planning.

**Skip research-phase:**
- **Phase 1:** Well-understood bug fix (TAX-01 root cause identified at source level) plus additive engine field. Implementation path is fully explicit.
- **Phase 2:** Remove button pattern is established by research; cascade logic (orphan reassignment) is fully specified in reducer pseudocode.
- **Phase 3:** Blur-dispatch pattern already exists in TaxSection. Custom tip mirrors it exactly.
- **Phase 4:** Most complex but fully specified: prop threading, conversion formula, TAX-01 pre-condition, and integer arithmetic guard all documented.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Direct codebase inspection of package.json; zero new dependencies confirmed |
| Features | MEDIUM-HIGH | Features clearly scoped from v1.0 audit; one open product decision (orphan handling on remove-person) |
| Architecture | HIGH | Direct source inspection of all modified files; type changes and reducer actions fully specified |
| Pitfalls | HIGH | All pitfalls grounded in actual v1.0 source code; root causes identified with file and line references |

**Overall confidence:** HIGH

### Gaps to Address

- **Remove person cascade decision:** Research recommends reassigning orphaned items to 'shared' rather than deleting them (items remain auditable, no silent data loss). This is the right call technically, but should be confirmed as product intent before implementation. If the decision reverses to "delete orphaned items", the reducer logic changes but the critical pitfall (silent total drop) is equally avoided by either approach — the key is that the reducer handles it atomically.

- **Rounding note plural absorbers:** Research specifies `"[Name] absorbs the extra $0.01"` for a single absorber. If multiple people absorb remainder cents (edge case: several items each with a one-cent remainder), the note format needs to handle plural absorbers. The engine should be designed to handle this gracefully even if the v2.0 UI only renders a single-absorber message.

## Sources

### Primary (HIGH confidence)
- Direct codebase inspection: `src/types.ts`, `src/calculate.ts`, `src/rounding.ts`, `src/App.tsx` — state shape, engine contract, reducer patterns, rounding implementation
- Direct codebase inspection: `src/components/TaxSection.tsx`, `src/components/TipSection.tsx`, `src/components/PeopleSection.tsx`, `src/components/ItemsSection.tsx`, `src/components/SummarySection.tsx` — existing component patterns and TAX-01 root cause
- Direct codebase inspection: `package.json` — confirmed zero new dependencies required for v2.0

---
*Research completed: 2026-03-21*
*Ready for roadmap: yes*
