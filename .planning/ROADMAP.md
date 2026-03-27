# Roadmap: Expense Splitter

## Milestones

- ✅ **v1.0 MVP** — Phases 1-3 (shipped 2026-03-17)
- ✅ **v2.0 Edit & Flexibility** — Phases 4-7 (shipped 2026-03-27)
- 🚧 **v3.0 Go Public** — Phases 8-9 (in progress)

## Phases

<details>
<summary>✅ v1.0 MVP (Phases 1-3) — SHIPPED 2026-03-17</summary>

- [x] Phase 1: Foundation (2/2 plans) — completed 2026-03-17
- [x] Phase 2: Input UI (6/6 plans) — completed 2026-03-17
- [x] Phase 3: Summary and Copy (3/3 plans) — completed 2026-03-17

Full archive: `.planning/milestones/v1.0-ROADMAP.md`

</details>

<details>
<summary>✅ v2.0 Edit & Flexibility (Phases 4-7) — SHIPPED 2026-03-27</summary>

- [x] Phase 4: Baseline Fixes and Engine Extension (2/2 plans) — completed 2026-03-21
- [x] Phase 5: Remove Capabilities (3/3 plans) — completed 2026-03-21
- [x] Phase 6: Flexible Tip Input (1/1 plan) — completed 2026-03-26
- [x] Phase 7: Tax as Percentage Mode (2/2 plans) — completed 2026-03-27

Full archive: `.planning/milestones/v2.0-ROADMAP.md`

</details>

### 🚧 v3.0 Go Public (In Progress)

**Milestone Goal:** Remove confusing UI noise and deploy the app live for anyone to use.

- [x] **Phase 8: Remove Rounding Note** - Strip rounding note from summary display and clipboard copy (completed 2026-03-27)
- [x] **Phase 9: Deploy to Vercel** - Configure production build and publish the app publicly (completed 2026-03-27)

## Phase Details

### Phase 8: Remove Rounding Note
**Goal**: The summary screen and clipboard output are clean — no rounding implementation detail exposed to users
**Depends on**: Phase 7
**Requirements**: SUMM-04
**Success Criteria** (what must be TRUE):
  1. The summary panel shows no "Rounding: [person] +$0.01" line for any bill scenario
  2. Copying the summary to clipboard produces text with no rounding note line
  3. Per-person totals still sum correctly to the bill total (engine math unchanged)
**Plans**: 1 plan

Plans:
- [ ] 08-01-PLAN.md — Replace SUMM-03 tests with SUMM-04 tests (RED), then delete both rounding-note display sites from SummarySection.tsx (GREEN)

### Phase 9: Deploy to Vercel
**Goal**: Anyone with the URL can open and use the app from their phone or browser
**Depends on**: Phase 8
**Requirements**: DEPLOY-01, DEPLOY-02
**Success Criteria** (what must be TRUE):
  1. The app loads at a public Vercel URL without errors
  2. All assets (JS, CSS, fonts) load correctly — no 404s on static resources
  3. The app works end-to-end on mobile (add people, items, see totals) at the live URL
  4. Production build output matches what Vercel serves (Vite base path configured correctly)
**Plans**: 1 plan

Plans:
- [ ] 09-01-PLAN.md — Prepare deployment config files (.gitignore, vercel.json, index.html title), push to GitHub, import to Vercel and verify live URL

## Progress

**Execution Order:**
Phases execute in numeric order: 8 → 9

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. Foundation | v1.0 | 2/2 | Complete | 2026-03-17 |
| 2. Input UI | v1.0 | 6/6 | Complete | 2026-03-17 |
| 3. Summary and Copy | v1.0 | 3/3 | Complete | 2026-03-17 |
| 4. Baseline Fixes and Engine Extension | v2.0 | 2/2 | Complete | 2026-03-21 |
| 5. Remove Capabilities | v2.0 | 3/3 | Complete | 2026-03-21 |
| 6. Flexible Tip Input | v2.0 | 1/1 | Complete | 2026-03-26 |
| 7. Tax as Percentage Mode | v2.0 | 2/2 | Complete | 2026-03-27 |
| 8. Remove Rounding Note | v3.0 | 1/1 | Complete | 2026-03-27 |
| 9. Deploy to Vercel | 1/1 | Complete   | 2026-03-27 | - |
