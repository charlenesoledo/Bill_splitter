---
phase: 1
slug: foundation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-16
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.x |
| **Config file** | `vite.config.ts` (inline test block) — Wave 0 creates this |
| **Quick run command** | `npx vitest run src/engine` |
| **Full suite command** | `npx vitest run` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run src/engine`
- **After every plan wave:** Run `npx vitest run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 1-01-01 | 01 | 0 | SC-1 | smoke | `npm run build` | ❌ W0 | ⬜ pending |
| 1-01-02 | 01 | 0 | SC-2,3,4,5 | unit | `npx vitest run src/engine` | ❌ W0 | ⬜ pending |
| 1-02-01 | 02 | 1 | SC-2 | unit | `npx vitest run src/engine` | ✅ W0 | ⬜ pending |
| 1-02-02 | 02 | 1 | SC-3 | unit | `npx vitest run src/engine` | ✅ W0 | ⬜ pending |
| 1-02-03 | 02 | 1 | SC-4 | unit | `npx vitest run src/engine` | ✅ W0 | ⬜ pending |
| 1-02-04 | 02 | 1 | SC-5 | unit | `npx vitest run src/engine` | ✅ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/engine/calculate.test.ts` — stubs covering SC-2 through SC-5
- [ ] `vite.config.ts` — Vitest test block (`test: { environment: 'node', globals: true }`)
- [ ] `npm install -D vitest` — if not present after scaffold

*Wave 0 installs test infrastructure before engine implementation tasks run.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Dev server loads in browser | SC-1 | Visual check | `npm run dev` → open localhost → confirm React renders |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
