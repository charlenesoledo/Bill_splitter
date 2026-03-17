---
phase: 2
slug: input-ui
status: verified
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-16
audited: 2026-03-17
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.1.x |
| **Config file** | `vite.config.ts` (test section — currently `environment: 'node'`, must change or use per-file override) |
| **Quick run command** | `npx vitest run` |
| **Full suite command** | `npx vitest run --reporter=verbose` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run`
- **After every plan wave:** Run `npx vitest run --reporter=verbose`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** ~5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 2-W0-01 | Wave 0 | 0 | PEOP-01 | unit (component) | `npx vitest run src/components/PeopleSection.test.tsx` | ✅ | ✅ green |
| 2-W0-02 | Wave 0 | 0 | ITEM-01/02/03 | unit (component) | `npx vitest run src/components/ItemsSection.test.tsx` | ✅ | ✅ green |
| 2-W0-03 | Wave 0 | 0 | TIP-01/02/03 | unit (component) | `npx vitest run src/components/TipSection.test.tsx` | ✅ | ✅ green |
| 2-W0-04 | Wave 0 | 0 | TAX-01/02 | unit (component) | `npx vitest run src/components/TaxSection.test.tsx` | ✅ | ✅ green |
| 2-W0-05 | Wave 0 | 0 | TAX-01/ITEM-01 | unit (util) | `npx vitest run src/lib/parseDollarsToCents.test.ts` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `src/components/PeopleSection.test.tsx` — stubs for PEOP-01
- [x] `src/components/ItemsSection.test.tsx` — stubs for ITEM-01, ITEM-02, ITEM-03
- [x] `src/components/TipSection.test.tsx` — stubs for TIP-01, TIP-02, TIP-03
- [x] `src/components/TaxSection.test.tsx` — stubs for TAX-01, TAX-02
- [x] `src/lib/parseDollarsToCents.test.ts` — dollar→cents conversion edge cases (comma decimal, NaN, empty string)
- [x] Install: `npm install -D @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom`
- [x] Add `// @vitest-environment jsdom` to each component test file (per-file override — does not break Phase 1 node tests)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| iOS Safari decimal comma input | TAX-01, ITEM-01 | Real device required; locale-specific keyboard | On non-English iOS device, enter "12,50" in price field; verify stored as 1250 cents |
| Android Chrome keyboard overlap | All inputs | Real-device viewport behavior | Open app on Android Chrome, focus bottom input, verify input remains visible after keyboard opens |
| Mobile touch targets adequate | All inputs | Visual/manual only | Tap all buttons and inputs on phone; all must be easily tappable without mis-taps |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 5s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** 2026-03-17 — auto-audited by /gsd:validate-phase

---

## Validation Audit 2026-03-17

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
| Tests passing | 62 |
| Test files | 7 |
| Suite runtime | ~1.1s |
