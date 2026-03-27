# Requirements: Expense Splitter

**Defined:** 2026-03-27
**Core Value:** Every person at the table gets an accurate, fair total — accounting for what they ordered, shared items, tip, and tax — in under two minutes.

## v3.0 Requirements

### Summary

- [x] **SUMM-04**: Summary shows no rounding note (no "Rounding: Alice +$0.01" text in display or clipboard copy)

### Deployment

- [x] **DEPLOY-01**: App is publicly accessible via a Vercel URL
- [x] **DEPLOY-02**: Production build is correctly configured (Vite base path, build output matches Vercel expectations)

## Future Requirements

*(None — rounding note display removed as product decision; engine logic stays)*

## Out of Scope

| Feature | Reason |
|---------|--------|
| Custom domain | Free Vercel subdomain sufficient for v3.0 |
| CI/CD pipeline | Manual deploy from GitHub sufficient for now |
| Rounding note display | Removed in v3.0 — confuses end users; implementation detail not useful at the dinner table |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| SUMM-04 | Phase 8 | Complete |
| DEPLOY-01 | Phase 9 | Complete |
| DEPLOY-02 | Phase 9 | Complete |

**Coverage:**
- v3.0 requirements: 3 total
- Mapped to phases: 3
- Unmapped: 0 ✓

---
*Requirements defined: 2026-03-27*
*Last updated: 2026-03-27 after roadmap creation*
