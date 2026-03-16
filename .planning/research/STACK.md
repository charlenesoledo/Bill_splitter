# Stack Research: Expense Splitter

**Domain:** Frontend-only bill splitting web app
**Researched:** 2026-03-16
**Confidence:** HIGH for versions confirmed from official docs; MEDIUM for supporting libraries

---

## Recommended Stack

### Core Framework
- **React 19.2.1** (current stable, react.dev confirmed)
- **Vite 6.x** — standard build tool for React in 2025, fast HMR, zero config
- **TypeScript 5.x** — type safety for the calculation engine is worth it

### Styling
- **Tailwind CSS v4.2** (current stable, tailwindcss.com confirmed)
  - Breaking changes from v3: use `@tailwindcss/vite` plugin, CSS-first config
  - No `tailwind.config.js` — single `@import "tailwindcss"` in CSS
  - Tailwind v4 + Vite is the official integration path

### State Management
- **React built-ins only** (`useState` / `useReducer`)
  - No external state library needed — v1 scope is a single screen
  - React 19 `useActionState` reduces need for third-party solutions

### Testing
- **Vitest 3.x** — native Vite integration, fast
- **@testing-library/react 16.x** — component testing

### What NOT to Use

| Library | Reason to Avoid |
|---------|----------------|
| Redux / Zustand | Overkill for single-screen app with no async |
| React Router | No routes needed — single calculation screen |
| decimal.js / big.js | Unnecessary — integer-cent arithmetic in a utility module handles precision |
| Any backend / DB | Explicit project constraint — frontend only |
| next.js | SSR overhead not needed; Vite is simpler |

## Critical Note: Currency Arithmetic

Do NOT use JavaScript floating point for money. `0.1 + 0.2 !== 0.3` in JS.

**Solution:** Store all amounts as integer cents internally. Convert to/from display only at input/output boundaries. Use the largest-remainder method for proportional rounding to ensure totals sum correctly.

## Bootstrapping

```bash
npm create vite@latest expense-splitter -- --template react-ts
cd expense-splitter
npm install
npm install -D tailwindcss @tailwindcss/vite
```
