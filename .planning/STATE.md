---
gsd_state_version: 1.0
milestone: v2.0
milestone_name: Edit & Flexibility
status: planning
stopped_at: Completed 07-02-PLAN.md
last_updated: "2026-03-27T09:09:15.159Z"
last_activity: 2026-03-21 — v2.0 roadmap created; phases 4-7 defined
progress:
  total_phases: 4
  completed_phases: 4
  total_plans: 8
  completed_plans: 8
  percent: 30
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-21)

**Core value:** Every person at the table gets an accurate, fair total — accounting for what they ordered, shared items, tip, and tax — in under two minutes.
**Current focus:** Phase 4 — Baseline Fixes and Engine Extension

## Current Position

Phase: 4 of 7 (Baseline Fixes and Engine Extension)
Plan: 0 of ? in current phase
Status: Ready to plan
Last activity: 2026-03-21 — v2.0 roadmap created; phases 4-7 defined

Progress: [███░░░░░░░] 30% (3/7 phases complete — v1.0 shipped)

## Performance Metrics

**Velocity:**
- Total plans completed: 11 (v1.0)
- Average duration: —
- Total execution time: —

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| Phase 01-foundation P01 | 6 | 2 tasks | 8 files |
| Phase 01-foundation P02 | 2 | 2 tasks | 3 files |
| Phase 02-input-ui P01 | 4min | 2 tasks | 12 files |
| Phase 02-input-ui P02 | 1 | 1 tasks | 1 files |
| Phase 03-summary-and-copy P01 | 3min | 2 tasks | 2 files |
| Phase 03-summary-and-copy P02 | 1min | 1 tasks | 1 files |
| Phase 03-summary-and-copy P03 | 0 | 1 tasks | 0 files |

**Recent Trend:**
- Last 5 plans: —
- Trend: Stable

*Updated after each plan completion*
| Phase 04-baseline-fixes-and-engine-extension P01 | 2 | 2 tasks | 2 files |
| Phase 05-remove-capabilities P01 | 5 | 3 tasks | 4 files |
| Phase 05-remove-capabilities P02 | 1 | 1 tasks | 1 files |
| Phase 05-remove-capabilities P03 | 3 | 3 tasks | 2 files |
| Phase 06-flexible-tip-input P01 | 2 sessions | 3 tasks | 3 files |
| Phase 07-tax-as-percentage-mode P01 | 1 | 1 tasks | 1 files |
| Phase 07-tax-as-percentage-mode P02 | 15 | 2 tasks | 2 files |

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- [v2.0 research]: Remove person cascade — orphaned items reassigned to 'shared', not deleted. Confirmed 2026-03-21.
- [v2.0 research]: TAX-01 (INT-01) must ship in Phase 4 before TAX-03 is built — building tax-as-% on unresolved prop drift would compound the bug.
- [v2.0 research]: Blur-dispatch pattern for custom tip % — prevents mid-type input snapback; mirrors existing TaxSection approach.
- [v2.0 research]: Tax percentage converted to integer cents using `Math.round(taxPercent * subtotalCents / 100)` before distribution — preserves integer-cent contract.
- [Phase 03-summary-and-copy]: Phase 03 fully approved by human verification — no issues found.
- [Phase 04-01]: Only zero-reset sync in TaxSection — useEffect guards on taxCents===0 only to prevent mid-session input snapback
- [Phase 04-01]: useState lazy initializer for prop-derived initial display state — avoids extra effect cycle on first render
- [Phase 05-01]: Used @ts-expect-error to suppress TypeScript errors on unknown action types — allows test files to parse while still failing RED at runtime
- [Phase 05-01]: billReducer exported from App.tsx with no new reducer cases — export-only change so tests can import it while still failing RED
- [Phase 05-02]: REMOVE_PERSON returns people and items in one object spread to prevent intermediate render with dangling person ids causing NaN in proportional split calculations
- [Phase 05-02]: Used 'shared' as const in orphan remap to satisfy assignedTo: string | 'shared' without type widening
- [Phase 05-03]: type='button' is non-negotiable on ItemsSection remove button — items list inside the add-item form, omitting it triggers handleSubmit
- [Phase 05-03]: key prop moved from Badge to outer wrapper div in PeopleSection — React keys must sit on outermost element in map
- [Phase 06-01]: customDisplay local state drives custom tip input — dispatches only on blur, preventing mid-type snapback (mirrors TaxSection pattern)
- [Phase 06-01]: activePreset = PRESETS.includes(tipPercent) && customDisplay === '' — preset visually inactive when custom field has text
- [Phase 06-01]: tipPercent initial state changed from 15 to 0 — no preset selected on load, custom input is the default entry path
- [Phase 07-01]: All TAX-03 render calls use billTotalCents=10000 — makes math verifiable: 8.5% = exactly 850 cents, 150% clamped = exactly 10000 cents
- [Phase 07-01]: Used @ts-expect-error on TAX-03 render calls — TaxSection does not yet accept billTotalCents prop; suppresses type error without breaking existing tests
- [Phase 07-02]: billTotalCents derived from billInput.items directly (not calculateBill result) — calculateBill returns null before people are added, causing silent failures in tax % entry
- [Phase 07-02]: taxInputMode kept as local state in TaxSection — no need to persist in reducer; switching modes dispatches SET_TAX_CENTS: 0 and clears display to prevent stale value re-interpretation

### Pending Todos

None yet.

### Blockers/Concerns

- [Phase 5 risk]: REMOVE_PERSON must atomically reassign orphaned items to 'shared' — if not, engine silently drops them and totals are wrong.
- [Phase 7 risk]: Stale `billTotalCents` in TaxSection for % conversion — App.tsx must pass as prop from last useMemo result; TaxSection must not re-derive it locally.

## Session Continuity

Last session: 2026-03-27T09:09:15.157Z
Stopped at: Completed 07-02-PLAN.md
Resume file: None
