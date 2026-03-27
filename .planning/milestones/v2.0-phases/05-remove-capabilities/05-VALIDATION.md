---
phase: 5
slug: remove-capabilities
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-21
---

# Phase 5 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.1 |
| **Config file** | `vite.config.ts` (`test` key, `environment: 'node'`) |
| **Quick run command** | `npx vitest run src/engine/calculate.test.ts src/components/PeopleSection.test.tsx src/components/ItemsSection.test.tsx` |
| **Full suite command** | `npx vitest run` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run src/engine/calculate.test.ts src/components/PeopleSection.test.tsx src/components/ItemsSection.test.tsx`
- **After every plan wave:** Run `npx vitest run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** ~5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 5-01-W0 | 01 | 0 | ITEM-04, PEOP-02 | unit (reducer) | `npx vitest run src/engine/calculate.test.ts` | ❌ W0 | ⬜ pending |
| 5-01-W0 | 01 | 0 | PEOP-02 | unit (component) | `npx vitest run src/components/PeopleSection.test.tsx` | ✅ add cases | ⬜ pending |
| 5-01-W0 | 01 | 0 | ITEM-04 | unit (component) | `npx vitest run src/components/ItemsSection.test.tsx` | ✅ add cases | ⬜ pending |
| 5-01-01 | 01 | 1 | ITEM-04, PEOP-02 | unit (reducer) | `npx vitest run src/engine/calculate.test.ts` | ✅ after W0 | ⬜ pending |
| 5-02-01 | 02 | 1 | PEOP-02 | unit (component) | `npx vitest run src/components/PeopleSection.test.tsx` | ✅ | ⬜ pending |
| 5-02-02 | 02 | 1 | ITEM-04 | unit (component) | `npx vitest run src/components/ItemsSection.test.tsx` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/engine/calculate.test.ts` — add ITEM-04 and PEOP-02 reducer behavior test cases (REMOVE_ITEM filter, REMOVE_PERSON atomic orphan reassignment, post-removal totals sum)
- [ ] `src/components/PeopleSection.test.tsx` — add PEOP-02 remove button render and dispatch cases
- [ ] `src/components/ItemsSection.test.tsx` — add ITEM-04 remove button render, dispatch cases, and `type="button"` form-submit prevention

*(All test files exist. No new framework config needed. Wave 0 is adding test cases only.)*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Remove button is visually recognizable and accessible | ITEM-04, PEOP-02 | Visual UX check | Render app, verify X icons appear next to each person badge and item row; confirm icon size and contrast |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
