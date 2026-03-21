# Stack Research

**Domain:** Bill-splitting web app — v2.0 editing & flexible inputs
**Researched:** 2026-03-21
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| React | 19 (existing) | UI framework | Already installed — no change |
| TypeScript | 5 (existing) | Type safety | Already installed — no change |
| Vite | 6 (existing) | Build tool | Already installed — no change |
| Tailwind CSS | v4 (existing) | Styling | Already installed — no change |
| Vitest | (existing) | Testing | Already installed — no change |
| shadcn/ui | (existing) | UI components | Already installed — no change |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| lucide-react | ^0.577.0 (already installed) | Remove (X) icons for person/item deletion | Use existing install — no new package needed |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| Vitest + jsdom | Component testing | Per-file jsdom override pattern already established |

## Installation

```bash
# No new packages required for v2.0
# All dependencies are already installed
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| lucide-react X icon (already installed) | Custom SVG | Never — lucide-react is already a dependency |
| Existing useReducer | Zustand/Redux | Not needed — single-screen app, useReducer is sufficient |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| New state library (Zustand, Redux) | Overkill for single-screen app | useReducer (already in use) |
| External validation library | No schema validation needed — just numeric inputs | Inline parseDollarsToCents pattern already established |
| Float arithmetic for tax % | Will break rounding invariant | Integer-cent arithmetic: Math.round(taxPercent * grandTotal / 100) |

## Key Finding

**Zero new dependencies.** Every v2.0 feature is implementable within the current stack:
- Remove buttons: lucide-react X icon (already installed, unused)
- Tax mode toggle: shadcn ToggleGroup (already installed, pattern established for tip modes)
- Custom tip input: existing Input component + parseDollarsToCents pattern
- Rounding note: additive field on engine output type
- TAX-01 fix: code-only — sync taxCents prop into TaxSection local display state

## Sources

- Direct codebase inspection (package.json, engine files, TaxSection.tsx)

---
*Stack research for: Expense Splitter v2.0 — Edit & Flexibility*
*Researched: 2026-03-21*
