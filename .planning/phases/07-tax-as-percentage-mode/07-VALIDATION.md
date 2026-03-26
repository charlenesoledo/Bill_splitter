---
phase: 7
slug: tax-as-percentage-mode
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-27
---

# Phase 7 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.1.0 |
| **Config file** | `vite.config.ts` (`test.environment: 'node'`, `// @vitest-environment jsdom` per-file override) |
| **Quick run command** | `npx vitest run src/components/TaxSection.test.tsx` |
| **Full suite command** | `npx vitest run` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run src/components/TaxSection.test.tsx`
- **After every plan wave:** Run `npx vitest run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** ~5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 7-01-01 | 01 | 0 | TAX-03 | unit | `npx vitest run src/components/TaxSection.test.tsx` | ❌ W0 | ⬜ pending |
| 7-01-02 | 01 | 1 | TAX-03 | unit | `npx vitest run src/components/TaxSection.test.tsx` | ❌ W0 | ⬜ pending |
| 7-01-03 | 01 | 1 | TAX-03 | unit | `npx vitest run src/components/TaxSection.test.tsx` | ❌ W0 | ⬜ pending |
| 7-01-04 | 01 | 1 | TAX-03 | unit | `npx vitest run src/components/TaxSection.test.tsx` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/components/TaxSection.test.tsx` — add `describe('TaxSection (TAX-03 — tax % mode)')` block covering all 8 behaviors (file already exists; new describe block needed)

*Existing test infrastructure is present. Only a new describe block is needed — no new files, no framework install.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Mode toggle renders correct label/placeholder in browser | TAX-03 | Visual rendering not covered by unit tests | Toggle between "$ Amount" and "%" modes in the running app; confirm label reads "Tax amount" vs "Tax %" and placeholder reads "0.00" vs "0" |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
