# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

## Milestone: v1.0 — MVP

**Shipped:** 2026-03-17
**Phases:** 3 | **Plans:** 11 | **Timeline:** 2 days

### What Was Built
- Tested TypeScript calculation engine: integer-cent arithmetic, largest-remainder rounding, NaN guard — all 12 tests green before any UI
- Full input UI: people, items (assigned + shared), tip (3 presets, 2 split modes), tax (dollar, 2 split modes) wired to engine
- Per-person summary with clipboard copy — human-verified desktop and mobile

### What Worked
- Building the calculation engine in complete isolation (Phase 1) before any React — correctness problems surfaced and resolved before UI complexity was introduced
- TDD discipline: writing RED test stubs before implementation kept behavior well-defined
- Integer-cent arithmetic decision eliminated float edge cases entirely — rounding invariant holds by construction
- Per-file jsdom override in Vitest avoided global config contamination between node and browser test environments

### What Was Inefficient
- Phase 2 executed without producing SUMMARY.md for plans 02-04 and 02-05 — left 9 of 11 requirements orphaned in the audit despite full implementation
- No 02-VERIFICATION.md produced for the largest phase (9 requirements) — this was the primary blocker at milestone audit
- TaxSection.tsx prop drift (taxCents aliased to `_taxCents`) introduced a latent defect that wasn't caught until audit

### Patterns Established
- Engine-first architecture: build and test calculation logic in pure TypeScript before React components
- Integer-cent arithmetic as the default for all money values
- Largest-remainder algorithm for split distributions (guarantees no lost cents)
- Per-file `// @vitest-environment jsdom` for UI tests — keeps engine tests in Node environment

### Key Lessons
1. **Document while executing, not after** — Plans 02-04 and 02-05 were executed but SUMMARY.md was never written, causing audit gaps that required a re-audit cycle
2. **Produce VERIFICATION.md per phase, not retroactively** — the largest phase (Phase 2) had no verification record; this is the single most impactful process gap to close in v2
3. **Fix latent prop bugs immediately when identified** — the TaxSection.tsx prop drift was identified during implementation but deferred; it remains as known tech debt

### Cost Observations
- Model mix: primarily Sonnet 4.6 (balanced profile)
- Sessions: multiple short sessions over 2 days
- Notable: 2-day turnaround from project init to shipped v1.0 — engine-first approach enabled confident UI development

---

## Milestone: v2.0 — Edit & Flexibility

**Shipped:** 2026-03-27
**Phases:** 4 (Phases 4-7) | **Plans:** 8 | **Timeline:** 6 days (2026-03-21 → 2026-03-27)

### What Was Built
- Fixed TaxSection prop drift (INT-01) — `taxCents` now initializes display state; `useEffect` zero-reset guard prevents mid-session snapback
- `roundingNote` added to `BillResult` type and engine — SummarySection renders verbatim (engine-computed, not re-derived in UI)
- Remove person and item capabilities — X buttons on person badges and item rows; orphaned items atomically reassigned to 'shared' in single reducer dispatch
- Custom tip % input with blur-dispatch pattern, preset-custom mutual deselection, and NaN/range fallback
- Tax as percentage toggle mode — `billTotalCents` prop threaded from App.tsx useMemo; integer-cent conversion; mode switch dispatches SET_TAX_CENTS:0 and clears display

### What Worked
- Blur-dispatch pattern established in Phase 4 (TaxSection) successfully reused in Phase 6 (TipSection) and Phase 7 (TaxSection %) without modification — good pattern propagation
- TDD RED-then-GREEN discipline: writing failing tests before implementation kept each plan's scope tight and prevented scope creep
- Atomic REMOVE_PERSON reducer (people + items in one state update) prevented intermediate render with dangling person IDs causing NaN in proportional splits
- Deriving `billTotalCents` from `billInput.items` (not from `calculateBill` result) correctly handled the case where `calculateBill` returns null before any people are added
- `@ts-expect-error` on RED-phase test stubs allowed tests to parse and run while still failing — clean TDD flow without breaking existing tests

### What Was Inefficient
- SUMM-03 requirement checkbox not updated despite the feature being fully implemented (engine + UI + tests) — minor process gap at plan completion time
- Phase 4 ROADMAP.md progress row not updated after completion — led to "1/2 In Progress" inconsistency that surfaced at milestone archival
- No v2.0 milestone audit run before completion — proceeded without formal cross-phase integration verification

### Patterns Established
- Blur-dispatch pattern for all numeric percentage inputs — prevents mid-type jank without full controlled input complexity
- Local `taxInputMode` state for UI-only mode toggles — keeps `BillState` engine-focused, mode is display concern
- `billTotalCents` as prop (not re-derived in child) — single source of truth in App.tsx useMemo
- Atomic reducer updates when removing entities with relationships (people + items in single dispatch)

### Key Lessons
1. **Check off requirement checkboxes at plan completion time** — SUMM-03 was built but left unchecked, triggering a "known gap" flag at archival
2. **Update ROADMAP.md progress rows at phase completion** — stale rows create misleading status (Phase 4 showed "1/2 In Progress" despite both plans complete on disk)
3. **Run `/gsd:audit-milestone` before completing a milestone** — cross-phase integration check catches gaps that phase-level verification misses

### Cost Observations
- Model mix: primarily Sonnet 4.6 (balanced profile)
- Sessions: multiple sessions over 6 days
- Notable: blur-dispatch pattern discovered in Phase 4 and reused across Phases 6-7 without rework — pattern recognition across phases is high-value

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Phases | Plans | Key Change |
|-----------|--------|-------|------------|
| v1.0 | 3 | 11 | Initial baseline — engine-first architecture established |
| v2.0 | 4 | 8 | Blur-dispatch pattern, atomic reducer for entity removal, prop-threading for derived values |

### Cumulative Quality

| Milestone | Tests | LOC | Audit Result |
|-----------|-------|-----|--------------|
| v1.0 | 62 | ~1,645 TS | gaps_found (proceeded) |
| v2.0 | 80+ | ~2,335 TS | no formal audit (proceeded) |

### Top Lessons (Verified Across Milestones)

1. Write SUMMARY.md and VERIFICATION.md during plan execution — not after
2. Engine-first: build and test business logic before UI
3. Check requirement checkboxes off at plan completion — don't batch at the end
4. Update ROADMAP.md progress rows at phase completion, not milestone completion
