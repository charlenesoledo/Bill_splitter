---
phase: 09-deploy-to-vercel
plan: 01
subsystem: infra
tags: [vercel, vite, deployment, spa, gitignore]

# Dependency graph
requires:
  - phase: 08-remove-rounding-note
    provides: Clean app with no rounding note — ready for public deployment
provides:
  - vercel.json SPA rewrite rule for client-side routing
  - .gitignore excluding dist/ and node_modules/ from git
  - index.html with correct browser tab title "Expense Splitter"
  - Deployed public Vercel URL (pending human steps)
affects: [future deployments, CI/CD setup]

# Tech tracking
tech-stack:
  added: [vercel.json]
  patterns: [SPA rewrite all routes to index.html, Vercel auto-detects Vite from devDependencies]

key-files:
  created: [vercel.json]
  modified: [.gitignore, index.html]

key-decisions:
  - "No base: path in vite.config.ts — Vercel auto-detects build settings from vite in devDependencies"
  - "No cleanUrls: true in vercel.json — conflicts with destination: /index.html rewrite pattern"
  - "No framework/buildCommand/outputDirectory in vercel.json — Vercel auto-detects these"

patterns-established:
  - "SPA deployment: vercel.json rewrites /(.*) to /index.html for client-side routing"

requirements-completed: [DEPLOY-01, DEPLOY-02]

# Metrics
duration: ~5min (Task 1 only; Tasks 2-3 await human action)
completed: 2026-03-27
---

# Phase 9 Plan 01: Deploy to Vercel Summary

**vercel.json SPA rewrite + corrected page title + clean .gitignore — production build passing, awaiting GitHub push and Vercel import by user**

## Performance

- **Duration:** ~5 min (Task 1 complete; Tasks 2-3 require human action)
- **Started:** 2026-03-27T10:37:29Z
- **Completed:** 2026-03-27T10:42:00Z (Task 1 only)
- **Tasks:** 1 of 3 complete (Tasks 2-3 are human-action checkpoints)
- **Files modified:** 3

## Accomplishments
- Updated .gitignore to exclude dist/ and node_modules/ (was only .vercel)
- Created vercel.json with SPA rewrite rule routing all requests to /index.html
- Updated index.html title to "Expense Splitter" (was "Vite + React + TS")
- Confirmed production build exits 0 and dist/index.html exists

## Task Commits

Each task was committed atomically:

1. **Task 1: Prepare deployment config files** - `0bd5f9fc` (chore)

Tasks 2 and 3 are human-action checkpoints (GitHub push and Vercel import) — no commits needed from those tasks.

## Files Created/Modified
- `vercel.json` - SPA rewrite rule: all routes return index.html so client-side routing works on direct URL access
- `.gitignore` - Now excludes dist/ and node_modules/ in addition to .vercel
- `index.html` - Browser tab title corrected to "Expense Splitter"

## Decisions Made
- No `base:` path set in vite.config.ts — Vercel auto-detects Vite build settings from devDependencies
- No `cleanUrls: true` in vercel.json — it conflicts with the destination: /index.html rewrite pattern
- No `framework`, `buildCommand`, or `outputDirectory` fields in vercel.json — Vercel auto-detects all of these

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

**Tasks 2 and 3 require manual steps — see checkpoint below.**

**Task 2: Create GitHub repo and push**
1. Go to https://github.com/new
2. Create a new empty repository (no README, .gitignore, or license)
3. Run: `git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git`
4. Run: `git push -u origin main`
5. Confirm dist/ and node_modules/ are NOT visible on GitHub

**Task 3: Import to Vercel and verify live deployment**
1. Go to https://vercel.com/new
2. Import the GitHub repo from Task 2
3. Confirm Vercel auto-detects: Framework=Vite, Build=`npm run build`, Output=`dist`
4. Click Deploy and wait ~90 seconds
5. Open the generated *.vercel.app URL and verify:
   - Tab title reads "Expense Splitter"
   - No 404s in DevTools Network tab for JS/CSS/fonts
   - App works end-to-end: add people, items, tip, tax, see totals
   - App is usable on mobile

## Next Phase Readiness
- Task 1 complete — all deployment config files in place and production build verified
- Awaiting: GitHub repo creation and push (Task 2), then Vercel import (Task 3)
- Once deployed, v3.0 milestone "Go Public" is complete

---
*Phase: 09-deploy-to-vercel*
*Completed: 2026-03-27*
