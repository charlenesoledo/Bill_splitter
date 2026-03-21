# Phase 4: Baseline Fixes and Engine Extension - Context

**Gathered:** 2026-03-21
**Status:** Ready for planning

<domain>
## Phase Boundary

Fix the TAX-01 prop drift bug in TaxSection, add `roundingNote` to engine output (types + calculate.ts), and render the note in SummarySection. The only user-visible addition is the rounding note below the grand total. No new UI surfaces, no new interactions beyond what is described here.

</domain>

<decisions>
## Implementation Decisions

### Rounding note placement
- Appears **below the grand total line** in SummarySection — footnote position
- Styled as subtle muted text: `text-sm text-muted-foreground`
- Only rendered when `roundingNote` is non-null

### Rounding note wording
- Single absorber: `"Rounding: Alice +$0.01"`
- Multiple absorbers (rare edge case): `"Rounding: Alice +$0.01, Bob +$0.01"` — comma-separated list
- The engine constructs this string at distribution time; SummarySection renders it verbatim

### Claude's Discretion
- Whether to include the rounding note in clipboard copy text (user did not specify — Claude decides)
- Exact spacing/margin between the grand total line and the rounding note footnote
- How to handle the engine returning `roundingNote: null` when no remainder cents exist (simply don't render)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

No external specs — requirements are fully captured in decisions above and in the planning files below.

### Requirements
- `.planning/REQUIREMENTS.md` — INT-01 (TAX-01 fix) and SUMM-03 (rounding note) definitions
- `.planning/research/SUMMARY.md` — Pitfall notes on TAX-01 root cause, rounding note engine design, and multi-absorber edge case

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/engine/rounding.ts` — `distributeEqually` and `distributeProportionally` — used for all distribution; rounding note absorber identity must come from here (distribution time)
- `src/components/SummarySection.tsx` — `formatCents()` inline utility — reusable for rendering `+$0.01` in the note
- `src/components/ui/` — shadcn/ui component library — no new components needed for a text footnote

### Established Patterns
- **Blur-dispatch pattern**: TaxSection and TipSection both dispatch on blur, not on every keystroke — TAX-01 fix must preserve this
- **Integer-cent arithmetic**: All amounts in `BillResult` are integer cents; `roundingNote` construction must use cents, not floats
- **`text-muted-foreground` for secondary info**: SummarySection already uses this class for "Items", "Tip", "Tax" labels — consistent for the note

### Integration Points
- `src/engine/types.ts` — Add `roundingNote: string | null` to `BillResult` interface
- `src/engine/calculate.ts` — Populate `roundingNote` from distribution result (identify remainder absorbers in Steps 4/5/6)
- `src/components/TaxSection.tsx` — Fix line 16: stop aliasing `taxCents` as `_taxCents`; sync `display` state from prop correctly
- `src/App.tsx` — Will need to pass `billTotalCents` to TaxSection in a future phase (Phase 7); Phase 4 only fixes existing prop threading
- `src/components/SummarySection.tsx` — Add rounding note render below grand total `<div>`

### TAX-01 Root Cause (confirmed)
`TaxSection.tsx` line 16: `{ taxCents: _taxCents, ... }` — prop aliased and discarded. Component's `display` state is initialized to `''` and never updated from the prop. Fix: remove the alias, use a `useEffect` to sync `display` from `taxCents` when the prop changes externally (e.g., reset to 0).

</code_context>

<specifics>
## Specific Ideas

No specific references or "I want it like X" moments — standard implementation approach is fine for this phase.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 04-baseline-fixes-and-engine-extension*
*Context gathered: 2026-03-21*
