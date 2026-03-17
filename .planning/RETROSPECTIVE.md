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

## Cross-Milestone Trends

### Process Evolution

| Milestone | Phases | Plans | Key Change |
|-----------|--------|-------|------------|
| v1.0 | 3 | 11 | Initial baseline — engine-first architecture established |

### Cumulative Quality

| Milestone | Tests | LOC | Audit Result |
|-----------|-------|-----|--------------|
| v1.0 | 62 | ~1,645 TS | gaps_found (proceeded) |

### Top Lessons (Verified Across Milestones)

1. Write SUMMARY.md and VERIFICATION.md during plan execution — not after
2. Engine-first: build and test business logic before UI
