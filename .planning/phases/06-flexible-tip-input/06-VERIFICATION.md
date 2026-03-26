---
phase: 06-flexible-tip-input
verified: 2026-03-27T00:33:00Z
status: human_needed
score: 8/8 must-haves verified
human_verification:
  - test: "Load state — no preset selected on load, custom field empty"
    expected: "No 15/18/20% button is highlighted. Custom % field is blank. Totals show 0% tip."
    why_human: "Visual/DOM state of Radix ToggleGroup active selection cannot be asserted programmatically without running the browser"
  - test: "Type 25 in Custom % field, blur — totals update to 25% tip, no preset highlighted"
    expected: "Per-person totals reflect 25% tip. 15/18/20% buttons all appear inactive."
    why_human: "Live calculation output and visual toggle state require browser rendering"
  - test: "Decimal value 18.5 — 18% preset does NOT light up"
    expected: "18% toggle remains inactive even though 18.5 is close to 18"
    why_human: "Visual distinction between 18% preset active vs inactive requires browser"
  - test: "Preset clears custom — type 30 then click 18%, custom field becomes empty and 18% lights up"
    expected: "Custom input shows empty string. 18% button is visually active."
    why_human: "Requires interaction sequence and visual verification in browser"
  - test: "No mid-type snapback — type 2, then 2., then 22.5 character by character"
    expected: "Field retains typed characters between keystrokes; no resets until blur"
    why_human: "Blur-dispatch pattern correctness under incremental typing needs browser feel"
---

# Phase 6: Flexible Tip Input Verification Report

**Phase Goal:** Add flexible tip input so users can enter any custom tip percentage
**Verified:** 2026-03-27T00:33:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | User sees a custom tip % text input always visible below the 15/18/20% preset row | VERIFIED | `TipSection.tsx` renders `<Input placeholder="0" ... onBlur={handleCustomBlur}>` inside a `<div className="mb-4">` after the ToggleGroup |
| 2 | User types a value and blurs — totals recalculate using that tip %, presets all deselect | VERIFIED | `handleCustomBlur` dispatches `SET_TIP_PERCENT` with clamped value; `activePreset` becomes `''` when `customDisplay !== ''`; test "typing 25 and blurring dispatches SET_TIP_PERCENT with tipPercent 25" passes |
| 3 | User clicks a preset after typing a custom value — custom field clears, preset becomes active | VERIFIED | `handlePresetChange` calls `setCustomDisplay('')` before dispatch; test "clicking preset 18% when custom field has typed value dispatches 18 and clears custom field" passes |
| 4 | User blurs with empty custom field — last-active preset is restored (or 0% if none selected) | VERIFIED | `handleCustomBlur` checks `customDisplay.trim() === ''`; if no preset active (`!PRESETS.includes(tipPercent)`), dispatches 0; prop value retained otherwise |
| 5 | User types a non-numeric value and blurs — field clears, last preset restored (or 0%) | VERIFIED | `isNaN(parsed)` branch clears display and dispatches 0 if no active preset; test "typing abc and blurring dispatches SET_TIP_PERCENT with tipPercent 0" passes |
| 6 | User types 150 and blurs — field shows 100, tip is capped at 100% | VERIFIED | `Math.min(100, Math.max(0, parsed))` clamps to 100; `setCustomDisplay(String(clamped))` sets display to "100"; test "typing 150 and blurring dispatches SET_TIP_PERCENT with tipPercent 100" passes |
| 7 | User types 18.5 and blurs — engine receives 18.5 as tipPercent, no NaN in totals | VERIFIED | `parseFloat('18.5')` = 18.5, passes clamp untouched; `dispatch({ type: 'SET_TIP_PERCENT', tipPercent: 18.5 })`; test "typing 18.5 and blurring dispatches SET_TIP_PERCENT with tipPercent 18.5" passes |
| 8 | On load, no preset is selected and tipPercent is 0 | VERIFIED | `src/App.tsx` line 25: `tipPercent: 0,`; `activePreset` derives to `''` when `tipPercent` is 0 (not in PRESETS array) |

**Score:** 8/8 truths verified (automated)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/components/TipSection.tsx` | Custom tip input with blur-dispatch, preset-custom interaction, local customDisplay state | VERIFIED | 104 lines; contains `customDisplay`, `handleCustomBlur`, `Math.min(100, Math.max(0,`, `Custom %`, `placeholder="0"`, imports `Input` and `Label` from shadcn/ui |
| `src/components/TipSection.test.tsx` | Failing-first tests for TIP-04 custom tip behavior | VERIFIED | Contains `describe('TipSection (TIP-04 — custom tip %)')` with 8 tests; all pass GREEN; existing TIP-01/02/03 describe blocks untouched |
| `src/App.tsx` | tipPercent initial state changed from 15 to 0 | VERIFIED | Line 25: `tipPercent: 0,`; TipSection imported at line 6 and wired at line 88 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `src/components/TipSection.tsx` | `dispatch SET_TIP_PERCENT` | `handleCustomBlur` on custom input | WIRED | `dispatch({ type: 'SET_TIP_PERCENT', tipPercent: clamped })` at line 51; `onBlur={handleCustomBlur}` at line 82 |
| `src/App.tsx` | `initialState.tipPercent` | `useReducer initialState` | WIRED | `tipPercent: 0` at line 25; useReducer consumes initialState |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|----------|
| TIP-04 | 06-01-PLAN.md | User can enter a custom tip percentage alongside the preset options | SATISFIED | `TipSection.tsx` renders custom input with blur-dispatch; all 8 TIP-04 tests pass; REQUIREMENTS.md marks TIP-04 as `[x]` complete in Phase 6 |

No orphaned requirements — TIP-04 is the only ID mapped to Phase 6 in REQUIREMENTS.md and it is claimed by the plan.

### Anti-Patterns Found

None detected. No TODO/FIXME/HACK/PLACEHOLDER comments in modified files. No empty return statements. No stub implementations.

### Human Verification Required

#### 1. Load State — No Preset Selected

**Test:** Start `npm run dev`, open http://localhost:5173, observe the Tip section immediately on load.
**Expected:** None of the 15%, 18%, or 20% buttons is highlighted. The Custom % field is empty. Totals reflect 0% tip.
**Why human:** Visual/DOM active-state of Radix ToggleGroup cannot be asserted without a running browser.

#### 2. Custom Value Recalculates Totals

**Test:** Add 2 people and 1 item. Type "25" in the Custom % field, then click elsewhere (blur).
**Expected:** Per-person totals update to reflect 25% tip. No preset button is highlighted.
**Why human:** Live calculation output and visual toggle deselection require browser rendering.

#### 3. Decimal 18.5 Does Not Activate 18% Preset

**Test:** Type "18.5" in the Custom % field, then blur.
**Expected:** Totals update for 18.5%. The 18% preset button does NOT light up.
**Why human:** Visual distinction between preset active/inactive states requires browser.

#### 4. Preset Clears Custom Field

**Test:** Type "30" in Custom % field, then click the 18% preset button.
**Expected:** Custom field becomes empty. 18% button becomes visually active. Totals reflect 18%.
**Why human:** Interaction sequence and resulting visual state require browser.

#### 5. No Mid-Type Snapback

**Test:** Slowly type "2", then add ".", then "2", then "5" in the Custom % field — do not blur between keystrokes.
**Expected:** Field retains "22.5" at the end; no reset or snapback during typing.
**Why human:** Blur-dispatch correctness under incremental typing is a feel/behavior that requires browser interaction.

### Gaps Summary

No automated gaps found. All 8 must-have truths are verified, all 3 artifacts are substantive and wired, both key links are connected, and TIP-04 is satisfied. The 5 human-verification items are confirmations of visual/interactive behavior that pass automated checks but cannot be fully asserted without browser rendering.

---

_Verified: 2026-03-27T00:33:00Z_
_Verifier: Claude (gsd-verifier)_
