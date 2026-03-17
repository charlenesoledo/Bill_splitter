---
status: complete
phase: 03-summary-and-copy
source: 03-01-SUMMARY.md, 03-02-SUMMARY.md, 03-03-SUMMARY.md
started: 2026-03-17T10:40:00Z
updated: 2026-03-17T10:50:00Z
---

## Current Test
<!-- OVERWRITE each test - shows where we are -->

[testing complete]

## Tests

### 1. Summary Section Visible
expected: Open the app at localhost:5173. The Summary section should appear below the Tax section. With no data entered, the section heading is visible and the Copy button is visually muted/disabled.
result: pass

### 2. Per-Person Breakdown
expected: Add 2+ people, assign items to them, add tip and/or tax. The Summary section should show each person's breakdown with Items, Tip, Tax, and Total rows, formatted as "$X.XX".
result: pass

### 3. Grand Total Row
expected: With people and items entered, a Grand Total row at the bottom of the Summary section shows the total for the entire bill — it should equal the sum of all individual person totals displayed above it.
result: pass

### 4. Copy Bill Split to Clipboard
expected: Click the Copy Summary button when bill data is entered. The clipboard should contain plain-text in this format: "Bill split:\nName: $X.XX\nTotal: $Y.YY" (one line per person, then a Total line).
result: pass

### 5. Copied! Feedback
expected: After clicking Copy, the button label changes to "Copied!" for approximately 2 seconds, then reverts back to the original label.
result: pass

### 6. Copy Button Disabled When Empty
expected: With no data entered (fresh load or all people/items removed), the Copy button appears visually muted or disabled and does not trigger clipboard activity.
result: pass

## Summary

total: 6
passed: 6
issues: 0
pending: 0
skipped: 0

## Gaps

[none yet]
