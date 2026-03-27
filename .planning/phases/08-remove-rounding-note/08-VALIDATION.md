---
phase: 8
slug: remove-rounding-note
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-27
---

# Phase 8 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.1.0 |
| **Config file** | `vite.config.ts` (test block, environment: node; jsdom override per-file) |
| **Quick run command** | `npx vitest run src/components/SummarySection.test.tsx` |
| **Full suite command** | `npx vitest run` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run src/components/SummarySection.test.tsx`
- **After every plan wave:** Run `npx vitest run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 8-01-01 | 01 | 0 | SUMM-04 | unit | `npx vitest run src/components/SummarySection.test.tsx` | Wave 0: replace SUMM-03 block | ⬜ pending |
| 8-01-02 | 01 | 1 | SUMM-04 | unit | `npx vitest run src/components/SummarySection.test.tsx` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/components/SummarySection.test.tsx` — delete `describe('SummarySection (SUMM-03 — rounding note)', ...)` block (3 tests); add `describe('SummarySection (SUMM-04 — no rounding note)', ...)` block (3 tests asserting note never renders or copies)

*Existing test infrastructure is sufficient — only the SUMM-03 describe block needs replacing.*

---

## Manual-Only Verifications

*None — All phase behaviors have automated verification.*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
