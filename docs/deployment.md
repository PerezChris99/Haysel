# Manual Cloudflare Pages deployment

Haysel is a three-site static monorepo. Deploy it using **Git-connected Cloudflare Pages projects**. This guide uses the Cloudflare Dashboard; it does not require a ChatGPT plugin, Cloudflare API token or Wrangler CLI.

Cloudflare supports multiple Pages projects connected to the same repository. Each project has its own build output and production branch. The three apps share the root npm workspace, lockfile, shared components and verification scripts, so keep the repository root as the build root.

Official guidance: [Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/), [monorepos](https://developers.cloudflare.com/pages/configuration/monorepos/), [build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/), and [build image/version settings](https://developers.cloudflare.com/pages/configuration/build-image/).

## Projects and build settings

Create these three projects from the same GitHub repository:

| Cloudflare Pages project | Production branch | Build output directory | Build command |
|---|---|---|---|
| `haysel` | `main` | `sites/market/dist` | See Market command below |
| `hayselfarm` | `main` | `sites/farm/dist` | See Farm command below |
| `hayselhaul` | `main` | `sites/haul/dist` | See Haul command below |

For **all three projects**, use:

| Setting | Value |
|---|---|
| Git repository | `PerezChris99/Haysel` |
| Production branch | `main` |
| Framework preset | None |
| Root directory (advanced) | Leave blank (repository root) |
| Node.js build version | `22.23.4` |
| `NODE_VERSION` build variable | `22.23.4` |
| `SKIP_DEPENDENCY_INSTALL` build variable | `1` |
| Preview deployments | Enabled for `perez` |
| Build system | V2 or V3 (required for Pages monorepo projects; choose V3 if available) |
| Build watch paths | Leave unset for the first deployment |

The build command explicitly runs `npm ci`. Set `SKIP_DEPENDENCY_INSTALL=1` so the Pages build environment does not run a second automatic dependency installation before the command. The root `.nvmrc` also pins Node.js to `22.23.4`; `NODE_VERSION` makes the dashboard setting explicit.

The project-specific commands run the shared manifest validations, all tests and the dependency audit, but compile only the site that the project will publish. This avoids compiling all three sites independently in each of the three Pages projects.

### Haysel Market

**Build command:**

```bash
npm ci --no-audit --no-fund && npm audit --audit-level=high && npm run check:manifests && npm run check:agentic-sites && npm test && npm run build:market && npm run check:build-output:market
```

**Build output directory:** `sites/market/dist`

### Haysel Farm

**Build command:**

```bash
npm ci --no-audit --no-fund && npm audit --audit-level=high && npm run check:manifests && npm run check:agentic-sites && npm test && npm run build:farm && npm run check:build-output:farm
```

**Build output directory:** `sites/farm/dist`

### Haysel Haul

**Build command:**

```bash
npm ci --no-audit --no-fund && npm audit --audit-level=high && npm run check:manifests && npm run check:agentic-sites && npm test && npm run build:haul && npm run check:build-output:haul
```

**Build output directory:** `sites/haul/dist`

## Important — Pages is not Workers Builds

Haysel's three frontends are static Vite sites. Create **Cloudflare Pages** projects, not Workers projects.

You are in the wrong deployment flow if the build log contains:

```text
Executing user deploy command: npx wrangler deploy
```

That is the Workers Builds deploy-command stage. `wrangler deploy` deploys a Worker, not a Pages static-assets project. It cannot publish the output folders in this monorepo as three Pages sites.

For Git-connected Pages:
- The build configuration contains a **Build command** and **Build output directory**.
- Pages automatically uploads the configured output directory after the build succeeds.
- There is no custom `npx wrangler deploy` command to add for this Git integration workflow.

In the Dashboard, go to **Workers & Pages** and create a **Pages** application. On the create screen, use **Import an existing Git repository** / **Continue to Pages** (not Create Worker, Workers Builds, or a Worker template). Confirm the project appears under the **Pages** area.

If you already created a Worker project for this attempt, leave it in place until the Pages projects have been created and verified. Do not try to fix the Worker by changing `npx wrangler deploy` to another generic Wrangler command. The separate manual CLI fallback for an existing Pages project is `npx wrangler pages deploy <DIST_DIRECTORY> --project-name <PROJECT_NAME>`, but this is not the command to put in the Workers Builds deploy-command field.

## Step 1 — Open Cloudflare Pages

1. Go to the [Cloudflare Dashboard](https://dash.cloudflare.com/) and sign in.
2. Select the Cloudflare account where Haysel should be hosted.
3. Open **Workers & Pages**.
4. Choose **Create application** (or **Create**), then select **Pages**.
5. Select **Import an existing Git repository**.

Do not choose Direct Upload. Direct Upload and Git integration are different project creation paths; Cloudflare does not let you convert a Direct Upload project to Git integration later.

## Step 2 — Authorise GitHub

1. Choose **GitHub** as the Git provider.
2. When prompted, install/authorise Cloudflare's **Workers & Pages** GitHub App.
3. Sign in as `PerezChris99`.
4. Grant the app access to `PerezChris99/Haysel`. Choose repository-only access if GitHub offers that option.
5. Return to Cloudflare and select `PerezChris99/Haysel`.

This GitHub App authorisation is the only external account authorisation needed for Git-connected Pages builds. Do not paste a GitHub token, Cloudflare token, password or MFA code into ChatGPT.

## Step 3 — Create the three Pages projects

Create `haysel`, `hayselfarm` and `hayselhaul` one at a time from **Workers & Pages → Create application → Pages → Import an existing Git repository**.

For each one:
1. Select `PerezChris99/Haysel`.
2. Set the production branch to `main`.
3. Leave Framework preset as **None**.
4. Leave Root directory blank so the command runs from the repository root.
5. Paste that site's exact build command and output directory from this guide.
6. Under build environment variables, add `NODE_VERSION=22.23.4` and `SKIP_DEPENDENCY_INSTALL=1`.
7. Keep preview deployments enabled for `perez`.
8. Leave build watch-path filters unset initially.
9. Select **Save and Deploy**.

Repeat for all three projects. Each project will run its own install, dependency audit, manifest preflight, complete test suite, site-specific Vite build and site-specific output integrity check.

## What the build verifies

The checks performed before a deployment are:

- `npm ci` installs exactly from the committed npm lockfile.
- `npm audit --audit-level=high` fails the build for high or critical dependency findings.
- `npm run check:manifests` validates network manifests, discovery files, peer origins, action bridges, CORS/CSP declarations and workspace-lock consistency.
- `npm run check:agentic-sites` runs the local public-site preflight for all three sites.
- `npm test` runs the repository's Node test suite.
- The site-specific build vendors the 38 pinned nsDeploy runtime files with Git blob SHA-1 verification, then runs Vite.
- The site-specific output check confirms required published files, JSON artifacts, bridge/runtime files and per-site JavaScript/CSS gzip budgets.

The full local build remains available:

```bash
npm ci
npm audit --audit-level=high
npm run check:manifests
npm run check:agentic-sites
npm test
npm run build
```

The local full build compiles Market, Farm and Haul and validates all three output directories together.

## How deployments work

- Push to `perez` → Cloudflare creates preview deployments for each connected project.
- Review the three preview URLs.
- Merge the `perez` pull request into `main`.
- Cloudflare builds and deploys production from `main`.
- Fast-forward `perez` to the new `main` head so both branches stay in sync.

Initially, every repository change triggers all three Pages projects. Keep watch-path filters unset until the first complete deployment has passed; later, we can optimise filters without accidentally skipping shared dependencies or verification changes.

## After deployment — do not skip

Use these canonical production project URLs as the public share links: [Market](https://haysel.pages.dev/), [Farm](https://hayselfarm.pages.dev/) and [Haul](https://hayselhaul.pages.dev/). The deployment-specific `87e87158.haysel.pages.dev` hostname is not the canonical Market URL and must not be used for peer discovery or action-bridge trust. Farm and Haul allow the production Market origin `https://haysel.pages.dev` and the stable `perez` branch preview `https://perez.haysel.pages.dev` for preview testing. The deployment-specific `87e87158.haysel.pages.dev` alias is rejected.

A successful build means static files were published. It does **not** prove the live application or agent network works end to end. Each build now publishes a unique deployment version. An already-open tab checks for a new version every 30 seconds and performs a full page reload when one is detected. The HTML, refresh watcher and version endpoint use `Cache-Control: no-store`; hashed Vite assets are immutable.

Verify each public URL:

- `https://haysel.pages.dev`
- `https://hayselfarm.pages.dev`
- `https://hayselhaul.pages.dev`

Then check:
1. Each URL loads over HTTPS and serves the correct site.
2. `/agent-manifest.json`, each network JSON file, `/links.json`, and both `/.well-known/nsdeploy*.json` discovery files return valid JSON.
3. `_headers` and `_redirects` behave as expected, including the Farm/Haul owner-origin action bridge.
4. Market can read Farm and Haul public catalogues cross-origin.
5. Run `npm run check:conformance` against the live sites. It invokes the repository's pinned Cognizant Stage 1 checker.
6. Test real browser BYOK inference, peer consent, peer execution, owner-origin writes, cancellation/refusal and ambiguous/unknown outcomes.
7. Run Lighthouse or equivalent mobile, performance and accessibility checks.

The sample lots, routes, quotes and prices remain fictional demonstration fixtures. Do not present them as live stock, confirmed carriers, real prices or bookings.

## Current deployment status

- Three separate Git-connected Pages projects: configured for Git-connected publication from `main`; latest browser rendering must be rechecked after deployment.
- Market URL: `https://haysel.pages.dev/`.
- Farm URL: `https://hayselfarm.pages.dev/`.
- Haul URL: `https://hayselhaul.pages.dev/`.
- Full browser BYOK, cross-origin peer consent, action execution and Stage 1 conformance: **still require live verification**.
