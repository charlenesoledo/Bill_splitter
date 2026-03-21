---
phase: 4
slug: baseline-fixes-and-engine-extension
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-21
---

# Phase 4 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest ^3.x |
| **Config file** | `vite.config.ts` |
| **Quick run command** | `npx vitest run src/engine/calculate.test.ts src/components/TaxSection.test.tsx src/components/SummarySection.test.tsx` |
| **Full suite command** | `npx vitest run` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run src/engine/calculate.test.ts src/components/TaxSection.test.tsx src/components/SummarySection.test.tsx`
- **After every plan wave:** Run `npx vitest run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** ~5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 4-A-01 | A | 1 | INT-01 | unit (jsdom) | `npx vitest run src/components/TaxSection.test.tsx` | ✅ | ⬜ pending |
| 4-A-02 | A | 1 | INT-01 | unit (jsdom) | `npx vitest run src/components/TaxSection.test.tsx` | ✅ | ⬜ pending |
| 4-B-01 | B | 2 | SUMM-03 | unit (node) | `npx vitest run src/engine/calculate.test.ts` | ✅ | ⬜ pending |
| 4-B-02 | B | 2 | SUMM-03 | unit (node) | `npx vitest run src/engine/calculate.test.ts` | ✅ | ⬜ pending |
| 4-B-03 | B | 2 | SUMM-03 | unit (jsdom) | `npx vitest run src/components/SummarySection.test.tsx` | ✅ | ⬜ pending |
| 4-B-04 | B | 2 | SUMM-03 | unit (jsdom) | `npx vitest run src/components/SummarySection.test.tsx` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

No new test files need to be created. All test files exist. New test cases must be added to existing files:

- [ ] `src/components/TaxSection.test.tsx` — new test: prop `taxCents=0` after user typed value clears display (INT-01 prop sync)
- [ ] `src/engine/calculate.test.ts` — new tests: `roundingNote` null when no remainder; `roundingNote` names absorber when remainder exists (SUMM-03)
- [ ] `src/components/SummarySection.test.tsx` — new tests: renders `roundingNote` text when non-null; renders nothing when null (SUMM-03); update `sampleResult` fixture to include `roundingNote` field once `BillResult` type is extended

*Existing infrastructure covers all phase requirements — no new files or framework installs needed.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Rounding note visually appears below grand total in correct style | SUMM-03 | Visual positioning/spacing | Open app, create a bill where tip doesn't divide evenly (e.g., 3 people, $1.00 tip), verify note appears below total in muted small text |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
