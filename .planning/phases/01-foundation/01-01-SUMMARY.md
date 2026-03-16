---
phase: 01-foundation
plan: 01
subsystem: infra
tags: [react, vite, typescript, tailwindcss, shadcn, vitest, tdd]

# Dependency graph
requires: []
provides:
  - Vite 6 + React 19 + TypeScript 5 project scaffold with zero build errors
  - Tailwind CSS v4 wired via @tailwindcss/vite plugin (CSS-first, no tailwind.config.js)
  - shadcn initialized with components.json and CSS variables in src/index.css
  - Vitest configured in vite.config.ts with environment: node and globals: true
  - 12 RED test stubs in src/engine/calculate.test.ts covering SC-2 through SC-5
  - src/engine/ directory ready for Plan 02 implementation
affects: [02-engine-implementation, all-future-phases]

# Tech tracking
tech-stack:
  added: [react@19, react-dom@19, vite@6, typescript@5, tailwindcss@4, "@tailwindcss/vite", vitest, shadcn, "@fontsource-variable/geist", tw-animate-css]
  patterns:
    - Tailwind v4 CSS-first config via single @import "tailwindcss" directive
    - Vitest inline config in vite.config.ts test block (no separate vitest.config.ts)
    - Path alias @/* mapped to src/* for shadcn component imports
    - Test files excluded from tsconfig.app.json build to allow RED TDD state with clean build

key-files:
  created:
    - src/engine/calculate.test.ts
    - src/lib/utils.ts
    - src/components/ui/button.tsx
  modified:
    - vite.config.ts
    - src/index.css
    - src/App.tsx
    - src/main.tsx
    - tsconfig.app.json
    - tsconfig.json
    - components.json

key-decisions:
  - "Exclude *.test.ts files from tsconfig.app.json so npm run build stays clean while test files are in RED state (imports non-existent modules)"
  - "Use npx shadcn@latest init with -b radix -p nova --template vite flags for non-interactive shadcn initialization"
  - "Add @/* path alias to both tsconfig.app.json and vite.config.ts (required by shadcn import resolution)"
  - "Scaffold via temp directory copy since project directory was non-empty"

patterns-established:
  - "Pattern: Test files in src/engine/ excluded from TypeScript build compilation — enables clean builds during RED TDD state"
  - "Pattern: Tailwind v4 CSS entry uses @import 'tailwindcss' as first line of src/index.css"
  - "Pattern: Vitest config inline in vite.config.ts — no separate config file needed for pure engine tests"

requirements-completed: []

# Metrics
duration: 6min
completed: 2026-03-16
---

# Phase 1 Plan 01: Scaffold and Vitest RED Stubs Summary

**React 19 + Vite 6 + Tailwind v4 + shadcn scaffold with 12 RED Vitest test stubs for the calculation engine (SC-2 through SC-5)**

## Performance

- **Duration:** 6 min
- **Started:** 2026-03-16T08:53:03Z
- **Completed:** 2026-03-16T09:00:00Z
- **Tasks:** 2
- **Files modified:** 8

## Accomplishments
- Project scaffold builds clean (`npm run build` exits 0) with Vite 6, React 19, TypeScript 5
- Tailwind CSS v4 wired via `@tailwindcss/vite` plugin — CSS-first, no `tailwind.config.js`
- shadcn initialized with `components.json`, CSS variables, and `@/* -> src/*` path alias
- Vitest configured in `vite.config.ts` with `environment: 'node'` and `globals: true`
- 12 RED test stubs created in `src/engine/calculate.test.ts` covering SC-2 through SC-5 — all fail with import error (correct TDD starting state)

## Task Commits

Each task was committed atomically:

1. **Task 1: Scaffold project, install dependencies, configure Tailwind v4 and shadcn** - `f6c4a17a` (feat)
2. **Task 2: Write RED test stubs for the calculation engine (SC-2 through SC-5)** - `16cb04d6` (test)
3. **Auto-fix: Exclude test files from tsconfig build** - `f6492411` (fix)

**Plan metadata:** (docs commit below)

## Files Created/Modified
- `vite.config.ts` - Vite 6 + React + Tailwind v4 + Vitest config with node environment and globals
- `src/index.css` - Tailwind v4 entry (`@import "tailwindcss"`) + shadcn CSS variables
- `src/App.tsx` - Minimal stub: `<div className="min-h-screen bg-background"><h1>Expense Splitter</h1></div>`
- `src/main.tsx` - Fixed import path (removed .tsx extension for tsconfig compatibility)
- `tsconfig.app.json` - Target ES2020, strict mode, path alias, test file exclusions
- `tsconfig.json` - Added compilerOptions with `@/*` path alias for shadcn
- `components.json` - shadcn init marker (style: radix-nova)
- `src/engine/calculate.test.ts` - 12 RED test cases across 4 describe blocks (SC-2 through SC-5)
- `src/lib/utils.ts` - shadcn utility (cn helper)
- `src/components/ui/button.tsx` - shadcn button component

## Decisions Made
- Excluded `*.test.ts` files from `tsconfig.app.json` so `npm run build` remains clean while tests are in RED state (referencing not-yet-implemented modules). This is the correct separation: build config excludes test files; Vitest handles their compilation separately.
- Added `@/*` path alias required by shadcn component resolution — added to both `tsconfig.app.json` and `vite.config.ts`.
- Used `npx shadcn@latest init -b radix -p nova --template vite` flags for non-interactive initialization.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed main.tsx import with .tsx extension causing TypeScript error**
- **Found during:** Task 1 (build verification)
- **Issue:** Scaffolded `main.tsx` used `import App from './App.tsx'` which requires `allowImportingTsExtensions` — not in the required tsconfig spec
- **Fix:** Changed import to `import App from './App'` (no extension)
- **Files modified:** `src/main.tsx`
- **Verification:** `npm run build` exits 0
- **Committed in:** `f6c4a17a` (Task 1 commit)

**2. [Rule 3 - Blocking] Added @/* path alias to tsconfig and vite.config.ts**
- **Found during:** Task 1 (shadcn init)
- **Issue:** `npx shadcn@latest init` failed with "No import alias found in your tsconfig.json file"
- **Fix:** Added `baseUrl` and `paths` (`@/*`) to both `tsconfig.app.json` and `tsconfig.json`; added `resolve.alias` to `vite.config.ts`
- **Files modified:** `tsconfig.app.json`, `tsconfig.json`, `vite.config.ts`
- **Verification:** shadcn init succeeded, `components.json` created
- **Committed in:** `f6c4a17a` (Task 1 commit, files were pre-configured in initial commit)

**3. [Rule 1 - Bug] Excluded test files from tsconfig.app.json build**
- **Found during:** Overall verification (after Task 2)
- **Issue:** `npm run build` failed with TypeScript errors in `calculate.test.ts` because it imports `./calculate` and `./types` which don't exist yet — this is correct RED state for TDD, but breaks the build
- **Fix:** Added `exclude: ["src/**/*.test.ts", ...]` to `tsconfig.app.json`
- **Files modified:** `tsconfig.app.json`
- **Verification:** `npm run build` exits 0; `npx vitest run src/engine` still fails with import error (correct RED state)
- **Committed in:** `f6492411`

---

**Total deviations:** 3 auto-fixed (2 bugs, 1 blocking)
**Impact on plan:** All auto-fixes necessary for correct operation and TDD pattern compliance. No scope creep.

## Issues Encountered
- Project directory was non-empty (contained course materials), so `npm create vite@6 .` prompted interactively. Resolved by scaffolding to a temp directory and copying files.
- shadcn `init` prompts are fully interactive (requires arrow keys) — resolved by using `--yes -b radix -p nova --template vite` flags.

## Next Phase Readiness
- Build is clean, Vitest is wired, 12 test stubs are in RED state
- `src/engine/` directory exists, ready for `calculate.ts` and `types.ts` implementation
- Plan 02 picks up by implementing the engine to turn tests GREEN

---
*Phase: 01-foundation*
*Completed: 2026-03-16*
