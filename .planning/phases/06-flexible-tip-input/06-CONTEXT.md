# Phase 6: Flexible Tip Input - Context

**Gathered:** 2026-03-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Add a custom tip percentage input alongside the existing 15/18/20% preset toggles. Users can type any percentage value (including decimals and 0%) and the totals recalculate on blur. No engine type changes needed — `tipPercent: number` already accepts any value. No new UI surfaces beyond the TipSection.

</domain>

<decisions>
## Implementation Decisions

### Custom input placement
- Always-visible text input below the 15/18/20% toggle row — no show/hide logic
- Label: "Custom %" above the input (consistent with TaxSection's label pattern)
- Placeholder: `0`
- Static `%` text to the right of the input field (not inside it)

### Preset ↔ custom interaction
- **Clicking a preset after typing a custom value:** custom field clears, preset becomes active
- **Typing in custom field and blurring with a valid value:** all presets deselect, custom value is active
- **Custom field empty on blur (no value typed):** restore last-active preset if one exists; fall to 0% if no preset was ever selected in this session
- **Blur-dispatch pattern locked** (from Phase 4 decisions): dispatch `SET_TIP_PERCENT` on blur, not on every keystroke — prevents mid-type snapback

### Fallback for invalid/out-of-range input
- Non-numeric input on blur: treat as empty → clear field, restore last preset (or 0%)
- Upper bound: cap at 100% — clamp and display 100 on blur
- Lower bound: 0% is valid (user explicitly sets no tip via the custom field)
- Decimals allowed: `18.5` is a valid input; engine receives `18.5` and computes `Math.round(18.5 * subtotalCents / 100)`

### Default state on load
- **No preset selected on load** — custom field empty, tip = 0%
- This is a deliberate change from the current default (15% pre-selected)
- Users must explicitly choose a tip percentage
- `tipPercent` initial state in App.tsx changes from `15` to `0`

### No-tip / 0% access
- User sets 0% by typing `0` in the custom field — no dedicated "None" toggle needed
- No minimum tip enforced

### Claude's Discretion
- Exact spacing/margin between the preset toggle row and the custom input
- Whether to use a wrapper `div` with `flex items-center gap-2` for the input + "%" suffix
- Input width (should be narrower than TaxSection's full-width input)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

No external specs — requirements are fully captured in decisions above.

### Requirements
- `.planning/REQUIREMENTS.md` — TIP-04 definition (custom tip % alongside presets)
- `.planning/research/SUMMARY.md` — Blur-dispatch pattern for custom tip %, integer-cent conversion note

### Existing patterns to mirror
- `src/components/TaxSection.tsx` — Blur-dispatch + `useState(display)` pattern to mirror exactly
- `src/components/TipSection.tsx` — Current preset-only implementation being extended

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/components/ui/input` (shadcn Input) — same component used in TaxSection; use here
- `src/components/ui/label` (shadcn Label) — same label component for "Custom %"
- `src/components/ui/toggle-group` — existing ToggleGroup for the 3 presets; stays unchanged
- `src/lib/parseDollarsToCents` — NOT applicable here (this is a % not a dollar amount); tip % parsed directly as a float via `parseFloat`

### Established Patterns
- **Blur-dispatch**: `useState(display)` for controlled input, dispatch on `handleBlur` — directly mirrors TaxSection
- **ToggleGroup guard**: `if (val) dispatch(...)` prevents empty-string dispatch when clicking active toggle — keep this
- **`text-sm mb-2`** for section sub-labels (e.g., "Split tip") — consistent with existing TipSection pattern

### Integration Points
- `src/App.tsx` — Change `tipPercent` initial state from `15` to `0`; `SET_TIP_PERCENT` reducer case is unchanged (already accepts any number)
- `src/components/TipSection.tsx` — Add controlled input + blur handler; manage local `customDisplay` state; sync custom field when preset is clicked (clear it); sync preset selection when custom blurs (deselect all if custom > 0)
- `src/engine/types.ts` — No changes needed; `tipPercent: number` already accepts decimals and 0
- `src/engine/calculate.ts` — No changes needed; `Math.round(tipPercent * subtotalCents / 100)` already handles decimals correctly

### Behavioral complexity note
TipSection will need to track:
1. `customDisplay: string` — the raw text in the custom field (local state, no dispatch mid-type)
2. Which preset is "last active" — needed to restore on empty-blur or invalid-blur. Can be derived from `tipPercent` prop when it matches 15/18/20; otherwise none is active.

</code_context>

<specifics>
## Specific Ideas

No specific references or "I want it like X" moments — standard implementation approach confirmed. Layout mirrors TaxSection's input pattern closely.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 06-flexible-tip-input*
*Context gathered: 2026-03-27*
