# Phase 3: Summary and Copy - Context

**Gathered:** 2026-03-17
**Status:** Ready for planning

<domain>
## Phase Boundary

Display per-person totals from the already-computed `BillResult` and let users copy the summary as plain text. The calculation engine is complete — this phase is purely about presenting results and enabling sharing. Creating/editing people or items is out of scope.

</domain>

<decisions>
## Implementation Decisions

### Per-Person Row Layout
- Always show full breakdown per person (not collapsed/expandable)
- Each row: person name, then indented lines for Items / Tip / Tax / Total
- "Items" line shows the combined subtotal (assigned + share of shared items) — not split into assigned vs. shared
- Grand total line shown at the bottom of the summary (sum of all per-person totals)

### Summary Placement & Flow
- SummarySection renders below TaxSection in the same single-column scroll flow — consistent with existing section pattern
- Section is always visible (no conditional hiding based on data presence)
- Section heading label displayed (e.g., "Summary") — consistent with People, Items, Tip, Tax sections

### Copy Text Format
- Copied plain text: names + totals only (no breakdown)
  ```
  Bill split:
  Sarah: $34.50
  Marcus: $28.00
  Priya: $41.25
  Total: $103.75
  ```
- Copy button lives at the bottom of the Summary section
- After tapping Copy: button label changes to "Copied!" for ~2 seconds, then reverts to original label

### Empty & Edge States
- Empty state (no people/items): show simple placeholder text — e.g., "Add people and items above to see the split"
- Person with $0 in items: show them in the summary with $0.00 total — no one is hidden
- Copy button: disabled (not hidden) when there is no data to copy (no people or no items)

### Claude's Discretion
- Exact section heading text ("Summary" vs. "What everyone owes" etc.)
- Exact empty state copy wording
- Styling details (dividers between rows, font weights, spacing)
- Error handling for clipboard API failure

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requirements
- `.planning/REQUIREMENTS.md` — SUMM-01 (per-person totals) and SUMM-02 (copy as plain text) are the two requirements this phase must satisfy

### Architecture
- `src/engine/types.ts` — `PersonTotal` shape (subtotalCents, tipCents, taxCents, totalCents, name) and `BillResult` shape (perPerson, grandTotalCents)
- `src/App.tsx` — `result` (BillResult | null) already computed via useMemo; `void result` placeholder is where SummarySection props will connect

No external design specs — all requirements captured in decisions above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/engine/types.ts` → `PersonTotal`, `BillResult`: the exact data shape SummarySection will receive as props
- `src/App.tsx` → `result` (BillResult | null): already available, passed as prop to SummarySection
- `src/components/ui/`: existing shadcn UI primitives (Button, etc.) available for Copy button
- `src/lib/utils.ts`: utility functions already in place

### Established Patterns
- Section component pattern: each section is a named component (`PeopleSection`, `ItemsSection`, `TipSection`, `TaxSection`) receiving typed props + dispatch — `SummarySection` follows the same pattern but does NOT need dispatch (read-only output)
- Integer cents throughout: all monetary values are cents integers; format to dollars only at display time (divide by 100, toFixed(2))
- Tailwind CSS v4 (CSS-first, no tailwind.config.js) — all styling via utility classes

### Integration Points
- `App.tsx`: replace `void result` with `<SummarySection result={result} people={billInput.people} />` in the JSX
- No new reducer actions needed — SummarySection is read-only
- Clipboard API: `navigator.clipboard.writeText()` — standard Web API, no library needed

</code_context>

<specifics>
## Specific Ideas

- The breakdown layout closely mirrors what was shown in the preview:
  ```
  Sarah
    Items: $28.00
    Tip:    $4.50
    Tax:    $2.00
    Total: $34.50
  ```
- Copy output format confirmed:
  ```
  Bill split:
  Sarah: $34.50
  Marcus: $28.00
  Total: $103.75
  ```
- "Copied!" feedback on button — 2 second revert — no toast component needed

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 03-summary-and-copy*
*Context gathered: 2026-03-17*
