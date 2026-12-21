# Cloudflare Pages deployment — Haysel's Git-connected setup

This is the recommended first deployment path. It connects each Cloudflare Pages project directly to the GitHub repository so preview and production builds follow the `perez` → `main` release workflow.

## Why Git integration

The hackathon requires a publicly accessible, working HTTPS site; it does not mandate Cloudflare. Haysel already uses Cloudflare-specific response headers, peer origins and a three-site static setup, so Cloudflare Pages is the natural fit.

Use Git integration when creating the projects. Cloudflare says a Direct Upload project cannot later be converted to Git integration. Git integration is better for Haysel because it can publish branch previews and production deployments from the configured release branch.

Official guidance: [Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/), [monorepos](https://developers.cloudflare.com/pages/configuration/monorepos/), [build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/).

## Three projects, one repository

All three Pages projects use the same GitHub repository: [PerezChris99/Haysel](https://github.com/PerezChris99/Haysel).

| Project name | Production branch | Repository root | Build output directory | Expected public URL |
|---|---|---|---|---|
| `haysel-market` | `main` | repository root | `sites/market/dist` | `https://haysel-market.pages.dev` |
| `haysel-farm` | `main` | repository root | `sites/farm/dist` | `https://haysel-farm.pages.dev` |
| `haysel-haul` | `main` | repository root | `sites/haul/dist` | `https://haysel-haul.pages.dev` |

Use the following build command for each of the three projects:

```bash
npm ci --no-audit --no-fund && npm audit --audit-level=high && npm run check:manifests && npm run check:agentic-sites && npm test && npm run build
```

The build is intentionally run at the repository root. The workspace lockfile, shared UI components and release checks live there. Do not set the root directory to `sites/market`, `sites/farm` or `sites/haul`; those paths would hide the shared root dependencies and build scripts. Only the output directory changes per project.

The root `.nvmrc` file pins Node.js to `22.23.4`. Leave build watch-path filters unset during initial setup so shared components, manifests, tests, scripts and the root lockfile all trigger builds.

The same full build runs for each project. This uses extra build minutes but ensures each published site is built only after all three applications and their shared assets pass the same checks.

## Before you start

You need:

- A Cloudflare account.
- Access to the GitHub account that owns `PerezChris99/Haysel`.
- Permission to install Cloudflare's Workers & Pages GitHub App for this repository.
- The ability to authorise Cloudflare OAuth for the private Haysel Cloudflare Pages ChatGPT plugin.

No Cloudflare API key or GitHub personal access token needs to be pasted into ChatGPT.

## Step 1 — Open Cloudflare

1. Open the [Cloudflare Dashboard](https://dash.cloudflare.com/).
2. Sign in or create a Cloudflare account.
3. Select the account where Haysel should be hosted.
4. Open **Workers & Pages**.
5. Click **Create application**.
6. Choose **Pages**.
7. Choose **Import an existing Git repository**.

Do not choose Direct Upload for the initial projects. Direct Upload and Git integration are different project creation paths, and Cloudflare does not let you convert a Direct Upload project to Git integration later.

## Step 2 — Connect GitHub

1. Choose **GitHub** as the Git provider.
2. If prompted, click **Install and Authorize** for the Cloudflare Workers & Pages GitHub App.
3. Sign in to the GitHub account `PerezChris99`.
4. Grant Cloudflare access to the `Haysel` repository. Choose repository-only access if the permission screen offers that choice.
5. Return to Cloudflare and select `PerezChris99/Haysel`.

This permission is separate from Cloudflare OAuth for the ChatGPT plugin. Both are needed for fully automated Git-connected deployment and Cloudflare API management.

## Step 3 — Create Haysel Market

Use these settings:

| Cloudflare setting | Value |
|---|---|
| Project name | `haysel-market` |
| Production branch | `main` |
| Framework preset | None / no framework preset |
| Build command | The full root build command above |
| Build output directory | `sites/market/dist` |
| Root directory (advanced) | Repository root / leave the root setting blank |
| Node.js version | `22.23.4` from the root `.nvmrc` |

Keep Preview deployments enabled for custom branches, including `perez`.

Click **Save and Deploy**. Cloudflare will clone the repository, run the command, build Market/Farm/Haul, and publish only `sites/market/dist` for this project.

## Step 4 — Create Haysel Farm

Repeat **Workers & Pages → Create application → Pages → Import an existing Git repository**. Select the same `PerezChris99/Haysel` repository.

Use:

| Cloudflare setting | Value |
|---|---|
| Project name | `haysel-farm` |
| Production branch | `main` |
| Framework preset | None / no framework preset |
| Build command | The same full root build command |
| Build output directory | `sites/farm/dist` |
| Root directory (advanced) | Repository root / leave the root setting blank |
| Node.js version | `22.23.4` from the root `.nvmrc` |

Keep Preview deployments enabled for `perez`, then click **Save and Deploy**.

## Step 5 — Create Haysel Haul

Repeat the Git import again using:

| Cloudflare setting | Value |
|---|---|
| Project name | `haysel-haul` |
| Production branch | `main` |
| Framework preset | None / no framework preset |
| Build command | The same full root build command |
| Build output directory | `sites/haul/dist` |
| Root directory (advanced) | Repository root / leave the root setting blank |
| Node.js version | `22.23.4` from the root `.nvmrc` |

Keep Preview deployments enabled for `perez`, then click **Save and Deploy**.

## How automatic deployments will work

The branch flow will be:

1. Commit and push a change to `perez`.
2. Cloudflare Pages builds preview deployments for the three sites from `perez`.
3. Review the preview sites.
4. Open a pull request from `perez` to `main` and merge it.
5. Cloudflare Pages builds production deployments from `main`.
6. Fast-forward `perez` to the merged `main` head so the branch heads stay identical.

Cloudflare Pages performs these builds itself. They are not GitHub Actions workflows. Removing GitHub Actions to preserve the exhausted Actions quota does not prevent Pages from building deployments after Git pushes.

## Optional — manage Cloudflare from ChatGPT using MCP

A private ChatGPT plugin named **Haysel Cloudflare Pages** has already been created. It connects to Cloudflare's official API MCP endpoint:

```text
https://mcp.cloudflare.com/mcp
```

To connect it:

1. Open [Haysel Cloudflare Pages](https://chatgpt.com/plugins/plugins_6b293f2c2d4081918396ff6f921cb451).
2. Add or enable the private plugin when prompted.
3. Choose **Connect** / **Sign in to Cloudflare**.
4. Complete the official Cloudflare OAuth screen.
5. Select the Cloudflare account where Haysel should live.
6. Grant the Pages read/write permissions needed to manage Pages projects and deployments. Do not grant unrelated DNS, Workers, billing or account-administration permissions for this task.
7. Return to this conversation and ask to inspect the Cloudflare Pages account.

The plugin does not embed a Cloudflare API token. Credentials remain with Cloudflare. The account owner must authorise OAuth, and the GitHub App must separately be allowed to access the Haysel repository.

Once connected, I can use Cloudflare's official API MCP to inspect the account, list and configure the Pages projects, and inspect deployment status. A successful API response does not prove a site is live; the public sites still need browser and conformance testing.

See [the MCP setup notes](cloudflare-mcp.md) and [Cloudflare's official MCP documentation](https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/).

## After the first deployments

Do not treat a successful project creation or build log as hackathon readiness. Verify:

1. Each public URL opens over HTTPS.
2. Each site's `agent-manifest.json`, network JSON, `links.json` and `/.well-known/nsdeploy.json` load correctly.
3. Runtime JavaScript, images, action bridges, 404 page, response headers and SPA route fallback work.
4. Market can read Farm and Haul public data cross-origin.
5. Run `npm run check:conformance` against all three live URLs. This runs the pinned official Cognizant Stage 1 checker, including Farm/Haul checks using Market's origin.
6. Use a fresh browser profile to test real BYOK inference, peer-consent prompts, peer execution and honest failure/decline handling.
7. Run Lighthouse or equivalent mobile, accessibility and performance checks.
8. Keep all three sites public and unrestricted during judging.

## Manual fallback

The repository includes a guarded Wrangler script for manual publishing from a local checkout. It is a fallback only. Use it after the Git-connected Pages projects exist and the complete manual release checks pass. Do not create Direct Upload projects as the initial deployment route.

## Current status

- Private Haysel Cloudflare Pages ChatGPT plugin: **created**.
- Cloudflare OAuth: **awaiting account-owner authorisation**.
- Cloudflare GitHub App repository access: **awaiting authorisation**.
- Three Git-connected Pages projects: **not yet created**.
- Public deployments and official Stage 1 checks: **not yet performed**.
