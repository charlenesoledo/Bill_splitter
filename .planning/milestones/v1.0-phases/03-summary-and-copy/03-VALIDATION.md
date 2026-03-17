---
phase: 3
slug: summary-and-copy
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-17
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (already configured) |
| **Config file** | `vite.config.ts` (vitest config inline) |
| **Quick run command** | `npx vitest run src/components/SummarySection.test.tsx` |
| **Full suite command** | `npx vitest run` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run src/components/SummarySection.test.tsx`
- **After every plan wave:** Run `npx vitest run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 3-01-01 | 01 | 1 | SUMM-01 | unit | `npx vitest run src/components/SummarySection.test.tsx` | ❌ W0 | ⬜ pending |
| 3-01-02 | 01 | 1 | SUMM-01 | unit | `npx vitest run src/components/SummarySection.test.tsx` | ❌ W0 | ⬜ pending |
| 3-01-03 | 01 | 1 | SUMM-02 | unit | `npx vitest run src/components/SummarySection.test.tsx` | ❌ W0 | ⬜ pending |
| 3-02-01 | 02 | 2 | SUMM-01, SUMM-02 | unit | `npx vitest run` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/components/SummarySection.test.tsx` — stubs for SUMM-01 and SUMM-02 (created as part of Wave 1)

*Note: Existing infrastructure covers all phase requirements — no new framework or library installation needed.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| "Copied!" label reverts after ~2 seconds | SUMM-02 | Timer-based visual feedback — verifiable via user-event + fake timers in tests | `vi.useFakeTimers()`, click Copy, advance timer 2000ms, verify label reverts |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
