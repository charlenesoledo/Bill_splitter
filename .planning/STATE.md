# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-03-16)

**Core value:** Every person at the table gets an accurate, fair total — accounting for what they ordered, shared items, tip, and tax — in under two minutes.
**Current focus:** Phase 1 - Foundation

## Current Position

Phase: 1 of 3 (Foundation)
Plan: 0 of TBD in current phase
Status: Ready to plan
Last activity: 2026-03-16 — Roadmap created

Progress: [░░░░░░░░░░] 0%

## Performance Metrics

**Velocity:**
- Total plans completed: 0
- Average duration: —
- Total execution time: —

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| - | - | - | - |

**Recent Trend:**
- Last 5 plans: —
- Trend: —

*Updated after each plan completion*

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- Stack: React 19 + Vite 6 + TypeScript 5 + Tailwind CSS v4 (CSS-first config, no tailwind.config.js)
- Architecture: Pure calculation engine as isolated function before any UI; integer-cent arithmetic; largest-remainder rounding
- State: useReducer (no external state library needed for single-screen app)
- Phase 1: Build and test calculation engine in complete isolation before introducing UI complexity

### Pending Todos

None yet.

### Blockers/Concerns

- Mobile input UX requires real-device testing (iOS Safari / Android Chrome) — flag for Phase 2
- Tailwind v4 tooling maturity: if CSS-first config issues arise, v3 is a no-feature-loss fallback

## Session Continuity

Last session: 2026-03-16
Stopped at: Roadmap created, ready to plan Phase 1
Resume file: None
