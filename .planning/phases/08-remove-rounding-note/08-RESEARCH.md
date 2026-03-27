# Phase 8: Remove Rounding Note - Research

**Researched:** 2026-03-27
**Domain:** React component UI cleanup / TypeScript type maintenance
**Confidence:** HIGH

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| SUMM-04 | Summary shows no rounding note (no "Rounding: Alice +$0.01" text in display or clipboard copy) | Two targeted deletions in SummarySection.tsx (JSX block + clipboard lines array spread) cover the display and clipboard cases. Engine logic untouched. Existing SUMM-03 tests must be deleted/replaced with SUMM-04 tests asserting absence. |
</phase_requirements>

---

## Summary

Phase 8 is a surgical UI cleanup. The rounding note feature was implemented correctly in v2.0 but is now a product liability — it surfaces an implementation detail (largest-remainder arithmetic) that confuses users at dinner. The decision is to hide it at the presentation layer only; the engine math stays intact.

The entire change lives in one file: `src/components/SummarySection.tsx`. There are two display sites: (1) a conditional JSX paragraph that renders `result.roundingNote` below the grand total row, and (2) a spread in the clipboard `lines` array that appends the note when non-null. Both must be removed. The `roundingNote` field can remain on the `BillResult` type and in the engine — removing it there is unnecessary scope creep.

The existing SUMM-03 test suite in `SummarySection.test.tsx` tests the presence of rounding note behavior and must be replaced with SUMM-04 tests that assert the note is never rendered or copied regardless of `roundingNote` value on the result object.

**Primary recommendation:** Delete two code sites in SummarySection.tsx; replace three SUMM-03 tests with two SUMM-04 tests asserting absence.

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | 19.1.0 | Component rendering | Already in project |
| Vitest | 4.1.0 | Test runner | Already in project |
| @testing-library/react | 16.3.2 | DOM assertions | Already in project |

No new libraries needed. This phase is pure deletion and test replacement.

---

## Architecture Patterns

### Existing Code Map

The two sites to remove in `SummarySection.tsx`:

**Site 1 — JSX display (lines 74-78):**
```tsx
{result.roundingNote && (
  <p className="text-sm text-muted-foreground mt-1">
    {result.roundingNote}
  </p>
)}
```
Delete this block entirely.

**Site 2 — Clipboard lines array (lines 23):**
```tsx
...(result.roundingNote ? [result.roundingNote] : []),
```
Delete this spread line from the `lines` array in `handleCopy`.

### What NOT to Change

- `src/engine/types.ts` — `roundingNote: string | null` stays on `BillResult`. Engine is unchanged.
- `src/engine/calculate.ts` — `roundingNote` computation stays. Engine is unchanged.
- All other components — no rounding note references exist outside `SummarySection.tsx`.

### Anti-Patterns to Avoid

- **Removing `roundingNote` from BillResult type or engine:** Out of scope. The engine keeps correct math; hiding it is a UI-only concern. Type removal would require touching `calculate.ts`, all call sites, and engine tests — unnecessary churn.
- **Conditionally suppressing the note with a feature flag:** Overengineering. Product decision is permanent; just delete the two display sites.
- **Keeping old SUMM-03 tests:** They test behavior that must now be absent. Leaving them would require the note to still render, which contradicts SUMM-04.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Verifying note is absent | Custom DOM traversal | `screen.queryByText(/^Rounding:/).toBeNull()` | Testing Library pattern — already used in existing test at line 164 |

---

## Common Pitfalls

### Pitfall 1: Forgetting the Clipboard Site
**What goes wrong:** Removing the JSX paragraph but leaving the clipboard spread. The summary screen looks clean but the copied text still includes the rounding note.
**Why it happens:** Two display sites exist, easy to miss the second.
**How to avoid:** Search for all `roundingNote` references in `SummarySection.tsx` before declaring done. There should be zero after this phase.
**Warning signs:** SUMM-04 clipboard test fails while display test passes.

### Pitfall 2: Breaking the Clipboard Format Test
**What goes wrong:** Removing the spread changes the expected string format in the existing SUMM-02 clipboard test.
**Why it happens:** The SUMM-02 test at line 121-124 asserts the exact clipboard string. Since `sampleResult.roundingNote` is already `null` in that fixture, the spread `...(null ? [...] : [])` evaluates to an empty spread — removing it does not change the output string.
**How to avoid:** Check that `sampleResult` has `roundingNote: null` (confirmed: line 17 of test file). The SUMM-02 test passes without modification.

### Pitfall 3: TypeScript Errors After Partial Removal
**What goes wrong:** Removing the JSX reference without keeping the import or vice versa causes TS errors.
**Why it happens:** `BillResult` is still imported and used; the type reference stays valid. No TS issue expected since we're only removing JSX, not the type.
**How to avoid:** Run `npx tsc --noEmit` after the edit to confirm zero type errors.

---

## Code Examples

### SUMM-04 Test: Note Never Renders (even with non-null roundingNote)
```typescript
// Source: pattern derived from existing line 164 in SummarySection.test.tsx
describe('SummarySection (SUMM-04 — no rounding note)', () => {
  it('renders no rounding note when roundingNote is null', () => {
    render(<SummarySection result={sampleResult} />)
    expect(screen.queryByText(/^Rounding:/)).not.toBeInTheDocument()
  })

  it('renders no rounding note even when roundingNote is non-null', () => {
    const resultWithNote: BillResult = {
      ...sampleResult,
      roundingNote: 'Rounding: Alice +$0.01',
    }
    render(<SummarySection result={resultWithNote} />)
    expect(screen.queryByText(/^Rounding:/)).not.toBeInTheDocument()
  })

  it('clipboard copy never includes rounding note even when roundingNote is non-null', async () => {
    const resultWithNote: BillResult = {
      ...sampleResult,
      roundingNote: 'Rounding: Sarah +$0.01',
    }
    render(<SummarySection result={resultWithNote} />)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /copy summary/i }))
      await Promise.resolve()
    })
    expect(writeTextMock).toHaveBeenCalledWith(
      'Bill split:\nSarah: $34.50\nMarcus: $28.00\nTotal: $62.50'
    )
  })
})
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Render `roundingNote` in JSX and clipboard | Remove both display sites; keep engine field | Phase 8 (now) | Summary panel and clipboard text are clean |

**What stays:**
- Engine still computes and stores `roundingNote` on `BillResult` — mathematically correct, just not surfaced
- All 105 existing tests continue to pass (SUMM-03 tests are replaced, not kept alongside)

---

## Open Questions

None. The scope is fully defined and all code locations are verified by direct inspection.

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.0 |
| Config file | `vite.config.ts` (test block, environment: node; jsdom override per-file) |
| Quick run command | `npx vitest run src/components/SummarySection.test.tsx` |
| Full suite command | `npx vitest run` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| SUMM-04 | Rounding note never appears in rendered summary panel | unit | `npx vitest run src/components/SummarySection.test.tsx` | Wave 0: replace SUMM-03 block |
| SUMM-04 | Rounding note never appears in clipboard copy | unit | `npx vitest run src/components/SummarySection.test.tsx` | Wave 0: replace SUMM-03 block |

### Sampling Rate
- **Per task commit:** `npx vitest run src/components/SummarySection.test.tsx`
- **Per wave merge:** `npx vitest run`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `src/components/SummarySection.test.tsx` — delete `describe('SummarySection (SUMM-03 — rounding note)', ...)` block (3 tests); add `describe('SummarySection (SUMM-04 — no rounding note)', ...)` block (3 tests as shown in Code Examples above)

*(Existing test infrastructure is sufficient — only the SUMM-03 describe block needs replacing)*

---

## Sources

### Primary (HIGH confidence)
- Direct code inspection: `src/components/SummarySection.tsx` — identified both display sites
- Direct code inspection: `src/engine/types.ts` — confirmed `roundingNote: string | null` on `BillResult`
- Direct code inspection: `src/engine/calculate.ts` — confirmed engine computes note but is out of scope
- Direct code inspection: `src/components/SummarySection.test.tsx` — confirmed SUMM-03 tests to replace and SUMM-02 fixture uses `roundingNote: null`
- Test run: `npx vitest run` — 105 tests passing, pre-existing `scrollIntoView` unhandled error in TaxSection is unrelated

### Secondary (MEDIUM confidence)
- `.planning/STATE.md` — "roundingNote added to engine and BillResult type; SummarySection renders it — Phase 8 must remove this display without touching engine logic"
- `.planning/PROJECT.md` — "Rounding note display — removed in v3.0 (confuses end users; implementation detail not useful at the dinner table)"

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — no new libraries; existing project stack confirmed
- Architecture: HIGH — exact line numbers verified by direct file inspection
- Pitfalls: HIGH — both display sites identified and clipboard format verified against existing test fixtures

**Research date:** 2026-03-27
**Valid until:** 2026-04-26 (stable codebase; no external dependencies changing)
