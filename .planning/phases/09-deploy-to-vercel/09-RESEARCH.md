# Phase 9: Deploy to Vercel - Research

**Researched:** 2026-03-27
**Domain:** Vite SPA deployment to Vercel
**Confidence:** HIGH

---

## Summary

This phase deploys the existing Vite + React + TypeScript SPA to a public Vercel URL. The project currently has no git remote configured, so the first task is pushing the repo to GitHub. Once the repo is on GitHub, Vercel's dashboard auto-import flow will detect Vite, configure the build command (`npm run build`) and output directory (`dist`) without any manual overrides needed.

The only configuration file the project needs is a `vercel.json` at the project root. This project does not use React Router (it is a single-page, single-view app), so the SPA rewrite rule is a precaution against direct-URL access producing a 404 — still recommended by official Vercel docs for Vite SPAs. The `vite.config.ts` currently has no `base` path set, which is correct: Vercel serves the app at the root of a `*.vercel.app` subdomain, so no base path override is needed.

The existing build output in `dist/` (index.html + hashed assets + Geist font woff2 files) confirms the build is already working. The title in `index.html` is still the default "Vite + React + TS" — updating it to something meaningful ("Expense Splitter") is a small quality-of-life task for this phase.

**Primary recommendation:** Push repo to GitHub, connect to Vercel via dashboard, add `vercel.json` with the SPA rewrite rule, update `<title>` in `index.html`, verify live URL loads and works on mobile.

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| DEPLOY-01 | App is publicly accessible via a Vercel URL | GitHub + Vercel dashboard import → auto-deploys to `<project>.vercel.app` |
| DEPLOY-02 | Production build is correctly configured (Vite base path, build output matches Vercel expectations) | No `base` override needed for root-domain deployment; `dist/` is Vite's default output, auto-detected by Vercel |
</phase_requirements>

---

## Standard Stack

### Core
| Library/Tool | Version | Purpose | Why Standard |
|---|---|---|---|
| Vercel CLI | latest (`npm i -g vercel`) | Optional: manual deploy, linking project locally | Official tool; works without GitHub integration |
| vercel.json | n/a (config file) | SPA routing rewrite, framework hints | Vercel's official config format |

### No Additional Packages Needed
This is a pure infrastructure phase. No new npm packages are required. The existing `package.json` build script (`tsc -b && vite build`) is already what Vercel will run.

### Alternatives Considered
| Standard Approach | Alternative | Why Standard Wins |
|---|---|---|
| GitHub + Vercel dashboard import | CLI-only deploy (`vercel --prod`) | Dashboard gives persistent CI (auto-deploy on push); requirements say manual deploy is sufficient, but dashboard setup is same effort and more durable |
| `vercel.json` rewrite rule | No `vercel.json` | Without it, direct-URL access to any sub-path returns 404; cheap insurance |
| Deploy from root directory | Deploy from subdirectory | Project root IS the app root — no monorepo complexity |

---

## Architecture Patterns

### Recommended File Changes
```
project-root/
├── vercel.json          # NEW: SPA rewrite rule
├── index.html           # EDIT: update <title> to "Expense Splitter"
└── (everything else unchanged)
```

### Pattern 1: vercel.json for Vite SPA
**What:** A single rewrites entry that sends all non-asset requests to `index.html`, letting the React app handle them client-side.
**When to use:** Any Vite/React SPA deployed on Vercel.
**Example:**
```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```
Source: [Vercel official docs — Using Vite to make SPAs](https://vercel.com/docs/frameworks/frontend/vite)

### Pattern 2: Vercel Auto-Detection
**What:** Vercel detects `vite` in `package.json` devDependencies and automatically sets:
- Build command: `npm run build` (which runs `tsc -b && vite build`)
- Output directory: `dist`
- Framework preset: Vite
**When to use:** Always — no override needed in `vercel.json` for this project.

### Pattern 3: GitHub Import via Dashboard
**What:** Connect GitHub repo → Vercel "New Project" → import repo → deploy.
**When to use:** For the first deploy (then auto-deploys on every push to main).

```
1. git remote add origin https://github.com/<user>/<repo>
2. git push -u origin main
3. vercel.com → New Project → Import Git Repository
4. Select repo, confirm build settings (auto-detected)
5. Click Deploy
```

### Anti-Patterns to Avoid
- **Setting `base` in vite.config.ts:** Only needed when deploying to a subdirectory path (e.g., GitHub Pages at `username.github.io/repo-name/`). Vercel serves at root — adding `base` will break asset loading.
- **Committing `dist/` to git:** Vercel runs the build itself; committing dist is redundant and bloats the repo. Add `dist/` to `.gitignore`.
- **Using `cleanUrls: true` in vercel.json with the rewrite rule:** If `cleanUrls` is enabled, the `destination` in rewrites must be `/` not `/index.html`. These two settings conflict when combined naively.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| SPA 404 on direct URL | Custom server redirect logic | `vercel.json` rewrites | One-line config; Vercel handles it at CDN edge |
| Build caching | Custom cache busting | Vite's content-hash filenames (already in place: `index-gilbNNHO.js`) | Already implemented by Vite's default build |
| HTTPS/TLS | Manual certificate | Vercel provides HTTPS automatically on all `.vercel.app` domains | Zero config |
| CDN distribution | Self-managed CDN | Vercel's global edge network | Automatic |

---

## Common Pitfalls

### Pitfall 1: Missing vercel.json → 404 on page refresh
**What goes wrong:** Without the SPA rewrite, Vercel tries to serve a static file at e.g. `/some-path` and returns 404 because there is no such file. This app is single-view so the risk is lower, but direct URL access to anything other than `/` will fail.
**Why it happens:** Vercel serves static files; it has no knowledge of client-side routing.
**How to avoid:** Add `vercel.json` with the rewrite rule before first deploy.
**Warning signs:** 404 errors in Vercel deployment logs for any non-root URL.

### Pitfall 2: `dist/` in git → stale assets served
**What goes wrong:** If `dist/` is committed to git, Vercel may serve old build artifacts instead of building fresh. Also bloats git history.
**Why it happens:** `.gitignore` doesn't yet include `dist/` (gitStatus shows `dist/` as untracked, not ignored).
**How to avoid:** Add `dist/` to `.gitignore` before pushing to GitHub.
**Warning signs:** Build logs on Vercel show "no build step run" or asset hashes don't change between deploys.

### Pitfall 3: Incorrect base path → blank page or asset 404s
**What goes wrong:** If `base: '/some-path/'` is added to `vite.config.ts`, all asset URLs in the built HTML will be prefixed with `/some-path/`, causing 404s when Vercel serves assets from the root.
**Why it happens:** Confusion with GitHub Pages deployment (which requires base path) vs. Vercel (which does not).
**How to avoid:** Leave `vite.config.ts` base path unset (defaults to `/`, which is correct for Vercel).
**Warning signs:** Browser network tab shows 404 for `/some-path/assets/index-xxx.js`.

### Pitfall 4: App title still "Vite + React + TS" at live URL
**What goes wrong:** Not a functional issue, but the browser tab and any social share previews will show the default Vite template title.
**Why it happens:** `index.html` was never updated from the create-vite scaffold.
**How to avoid:** Update `<title>` in `index.html` to "Expense Splitter" as part of this phase.

### Pitfall 5: No GitHub remote → Vercel dashboard import fails
**What goes wrong:** Cannot connect Vercel to a repo that doesn't exist on GitHub.
**Why it happens:** This project has no git remote configured (confirmed: `git remote -v` returns nothing).
**How to avoid:** Create a GitHub repo, push, then import to Vercel. This is Task 1 of this phase.

---

## Code Examples

### vercel.json (complete, ready to use)
```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```
Source: [Vercel Docs — Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)

### .gitignore additions needed
```
# Build output
dist/

# Vercel
.vercel
```

### index.html title update
```html
<title>Expense Splitter</title>
```

### Vercel auto-detected settings (no override needed)
```
Framework Preset:  Vite
Build Command:     npm run build
Output Directory:  dist
Install Command:   npm install
```
Source: [Vercel Docs — Configuring a Build](https://vercel.com/docs/builds/configure-a-build)

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|---|---|---|---|
| `vercel.json` with `routes` (deprecated) | `vercel.json` with `rewrites` | ~2021 | `routes` still works but `rewrites` is the documented current pattern |
| Manual build upload | Git integration + auto-deploy | Always current | Connect once, deploys on every push to main |

**Deprecated/outdated:**
- `"routes"` in vercel.json: Replaced by `"rewrites"` and `"redirects"`. Works but shows deprecation warnings. Use `rewrites` instead.

---

## Open Questions

1. **GitHub repo name and visibility**
   - What we know: No remote is set; the developer must create a GitHub repo
   - What's unclear: Whether the repo should be public or private (both work with Vercel free tier)
   - Recommendation: Either works; private is fine for personal projects on Vercel Hobby plan

2. **Vercel account requirement**
   - What we know: Vercel Hobby (free) plan is sufficient for this use case
   - What's unclear: Whether the developer already has a Vercel account
   - Recommendation: Plan tasks assuming account creation may be needed; it's a 2-minute step

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.0 |
| Config file | vite.config.ts (`test` block) |
| Quick run command | `npm run build` (build verification) |
| Full suite command | `npx vitest run` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| DEPLOY-01 | App accessible at public Vercel URL | manual (requires live URL) | n/a — verify by opening URL in browser | N/A — manual-only |
| DEPLOY-02 | Production build output correct (no 404s, assets load) | smoke + manual | `npm run build` (build succeeds = DEPLOY-02 precondition) | `dist/` already builds |

**Manual-only justification for DEPLOY-01/DEPLOY-02:** These requirements are satisfied by infrastructure state (Vercel deployment exists, URL resolves, assets load) which cannot be asserted in unit tests. Verification is: open URL in browser, open DevTools Network tab, confirm no 404s, test on mobile.

### Sampling Rate
- **Per task commit:** `npm run build` — confirms build does not regress
- **Per wave merge:** `npx vitest run` — confirms all existing tests still pass
- **Phase gate:** Live Vercel URL loads without console errors; mobile manual test passes before `/gsd:verify-work`

### Wave 0 Gaps
None — existing test infrastructure covers all unit-testable code. This phase adds no new TypeScript source files. The build verification (`npm run build`) is the primary automated gate.

---

## Sources

### Primary (HIGH confidence)
- [Vercel Docs — Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite) — SPA rewrite rule, auto-detection, framework configuration
- [Vercel Docs — Configuring a Build](https://vercel.com/docs/builds/configure-a-build) — auto-detected build settings for Vite (build command, output directory, install command)
- [Vercel Docs — Deploying to Vercel](https://vercel.com/docs/deployments) — deployment methods (Git, CLI), environments
- [Vite Docs — Deploying a Static Site](https://vite.dev/guide/static-deploy) — Vercel deployment steps

### Secondary (MEDIUM confidence)
- Multiple Vercel community threads (2025-2026) confirm `rewrites` pattern is current and the `routes` pattern is deprecated

### Tertiary (LOW confidence)
- None — all key claims verified against official docs

---

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — verified directly against Vercel and Vite official documentation
- Architecture: HIGH — vercel.json pattern from official Vercel docs; build auto-detection confirmed
- Pitfalls: HIGH — base path pitfall and dist pitfall verified by inspecting actual project state; rewrite pitfall from official docs

**Research date:** 2026-03-27
**Valid until:** 2026-06-27 (Vercel deployment patterns are stable; 90 days)
