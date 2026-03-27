---
phase: 9
slug: deploy-to-vercel
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-27
---

# Phase 9 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest |
| **Config file** | vite.config.ts |
| **Quick run command** | `npm test` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~10 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test`
- **After every plan wave:** Run `npm test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 9-01-01 | 01 | 1 | DEPLOY-01 | manual | `npm run build` | ✅ | ⬜ pending |
| 9-01-02 | 01 | 1 | DEPLOY-01 | manual | `git remote -v` | ✅ | ⬜ pending |
| 9-01-03 | 01 | 1 | DEPLOY-02 | manual | `cat vercel.json` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

*Existing infrastructure covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| App loads at Vercel URL | DEPLOY-01 | Requires live deployment | Open Vercel URL in browser, verify app loads |
| Mobile end-to-end works | DEPLOY-01 | Requires real device/browser | Open on phone: add people, items, see totals |
| No 404s on assets | DEPLOY-01 | Requires live deployment | Check browser DevTools Network tab for 404s |
| GitHub push succeeds | DEPLOY-02 | Requires GitHub account + remote | `git push origin main` succeeds |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
