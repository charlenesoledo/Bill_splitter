# Milestones

## v2.0 Edit & Flexibility (Shipped: 2026-03-27)

**Phases completed:** 4 phases (4-7), 8 plans
**LOC:** ~2,335 TypeScript
**Timeline:** 2026-03-21 → 2026-03-27 (6 days)

**Key accomplishments:**
- Fixed TaxSection prop drift (INT-01) — `taxCents` now initializes display state via `useEffect`, resolving broken prop contract from v1.0
- Added `roundingNote` to engine and `BillResult` type — SummarySection renders rounding explanation verbatim
- Remove person and item capabilities (ITEM-04, PEOP-02) — X buttons on badges/rows; orphaned items reassign to "shared"
- Custom tip percentage input (TIP-04) — blur-dispatch prevents snap-back; preset-custom mutual deselection; NaN/range fallback
- Tax as percentage mode (TAX-03) — `$`/`%` toggle; `billTotalCents` threaded from App.tsx; integer-cent conversion; mode switch clears stale values

**Known Gaps (accepted as tech debt):**
- SUMM-03: Rounding note logic is implemented in the engine but the requirement checkbox was not checked off — full verification not completed

---

## v1.0 MVP (Shipped: 2026-03-17)

**Phases completed:** 3 phases, 11 plans
**LOC:** ~1,645 TypeScript
**Timeline:** 2026-03-16 → 2026-03-17 (2 days)

**Key accomplishments:**
- Pure TypeScript calculation engine with integer-cent arithmetic, largest-remainder rounding, and NaN guards — all 12 tests GREEN before any UI existed
- Full input UI: people, items (assigned + shared), tip (15/18/20%, equal/proportional), tax (dollar amount, equal/proportional) — all wired to calculation engine
- Per-person summary display ("Sarah owes $34.50") with clipboard copy — SUMM-01, SUMM-02 verified
- 62 automated tests passing across 7 files; human-verified on desktop and mobile

**Known Gaps (accepted as tech debt):**
- PEOP-01, ITEM-01, ITEM-02, ITEM-03, TIP-01, TIP-02, TIP-03, TAX-01, TAX-02 — Phase 2 requirements implemented and human-verified (02-06-SUMMARY.md) but no formal 02-VERIFICATION.md produced
- TAX-01 (INT-01): TaxSection.tsx `taxCents` prop aliased to `_taxCents` and discarded — latent prop drift defect, no visible breakage in v1.0

---

