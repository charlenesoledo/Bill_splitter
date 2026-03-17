---
status: complete
phase: 02-input-ui
source: [02-01-SUMMARY.md, 02-02-SUMMARY.md, 02-03-SUMMARY.md, 02-06-SUMMARY.md]
started: 2026-03-17T00:00:00Z
updated: 2026-03-17T00:10:00Z
---

## Current Test
<!-- OVERWRITE each test - shows where we are -->

[testing complete]

## Tests

### 1. Add a Person
expected: Type a name in the People section input and press Enter (or click the Add button). The name should appear as a badge chip below the input. The input should clear after submission. Submitting an empty or whitespace-only name should do nothing.
result: pass

### 2. Add Item Disabled Before People Exist
expected: Before adding any person, the "Add Item" button is disabled (grayed out) and a message reads "Add at least one person before adding items". The item name, price, and assign inputs should also be disabled.
result: pass

### 3. Add an Item (Shared)
expected: After adding at least one person, type an item name (e.g. "Pizza") and a price (e.g. "12.99"), leave assignment as "Shared", and click Add Item. The item appears in the list below showing the name, price, and "(Shared)".
result: pass

### 4. Assign Item to a Person
expected: With at least one person added, type an item name and price, then change the "Assign to" dropdown to a specific person's name, and click Add Item. The item appears in the list assigned to that person (not Shared).
result: pass

### 5. Tip Preset Selection
expected: In the Tip section, clicking "15%", "18%", or "20%" highlights the selected button. Each click selects a different preset. Clicking an already-selected button leaves it selected (does not deselect to nothing).
result: pass

### 6. Tip Split Mode Toggle
expected: In the Tip section, there is a "Split tip" toggle with "Equal" and "Proportional" options. Clicking each one highlights the selected mode.
result: pass

### 7. Tax Dollar Input
expected: In the Tax section, type a tax dollar amount (e.g. "8.50") in the "Tax amount" field. The field accepts the input and retains the value after clicking elsewhere (blur).
result: pass

### 8. Tax Split Mode Toggle
expected: In the Tax section, there is a "Split tax" toggle with "Equal" and "Proportional" options. Clicking each one highlights the selected mode.
result: pass

## Summary

total: 8
passed: 8
issues: 0
pending: 0
skipped: 0

## Gaps

[none yet]
