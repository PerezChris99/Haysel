# Deployment preparation — Cloudflare Pages

## Hosting provider

The Open Agentic Web Challenge does **not** specify a mandatory or preferred website host. Its requirements are public HTTPS access and a browser-working open agentic website. The official Open Agentic Web documentation describes ordinary web hosting and compatibility with existing HTTPS infrastructure.

Haysel's repository already contains a Cloudflare Pages static deployment script and its CSP/CORS/peer URLs are configured for three `*.pages.dev` origins. This guide therefore prepares the existing Cloudflare Pages target. Cloudflare is the repository's selected host, **not a host specifically recommended or required by the hackathon**.

Otari is an optional inference gateway, not a website hosting service. The hosted Otari endpoint blocks direct browser requests; Haysel's static browser network is now configured for browser-compatible OpenAI-style inference and visitor BYOK.

## Three static projects

Create these Cloudflare Pages projects in the same Cloudflare account:

| Pages project | Site bundle | Expected public URL |
|---|---|---|
| `haysel-market` | `sites/market/dist` | `https://haysel-market.pages.dev` |
| `haysel-farm` | `sites/farm/dist` | `https://haysel-farm.pages.dev` |
| `haysel-haul` | `sites/haul/dist` | `https://haysel-haul.pages.dev` |

Set the production branch to `main` for each Pages project. The repository deploy script uploads already-built static bundles; it does not invoke a remote framework build.

The three project names and domains must exist before publishing. The script does not create Pages projects, configure DNS, register domains, or modify account settings.

## Credentials

Create a Cloudflare API token limited to the account that owns the Pages projects and with the Cloudflare Pages edit permission needed by Wrangler. Obtain the account ID from the Cloudflare dashboard.

Set credentials only in the local shell/environment. Never add them to `.env`, repository secrets, source files, screenshots or the public Devpost description.

PowerShell:

```powershell
$env:CLOUDFLARE_API_TOKEN = "your-token"
$env:CLOUDFLARE_ACCOUNT_ID = "your-account-id"
```

Bash:

```bash
export CLOUDFLARE_API_TOKEN="your-token"
export CLOUDFLARE_ACCOUNT_ID="your-account-id"
```

## Preview deploy from perez

Check out `perez`, install dependencies and run the local gates:

```bash
git switch perez
npm ci
npm audit --audit-level=high
npm run check:manifests
npm run check:agentic-sites
npm test
npm run build
```

Publish the preview:

```bash
./scripts/deploy.sh --deploy
```

The script defaults to branch label `perez` and refuses to deploy if the checked-out Git branch does not match the label.

## Production deploy from main

Only deploy production after the release PR from `perez` has been merged and both branch heads have been synchronised.

Bash:

```bash
git switch main
git pull --ff-only origin main
export CLOUDFLARE_PAGES_BRANCH=main
./scripts/deploy.sh --deploy
```

PowerShell:

```powershell
git switch main
git pull --ff-only origin main
$env:CLOUDFLARE_PAGES_BRANCH = "main"
./scripts/deploy.sh --deploy
```

The deploy script independently runs dependency audit, manifest checks, the local agent-site preflight, automated tests and the three-site production build/output verification before uploading. If any gate fails, it stops before publishing. The branch-identity guard prevents publishing uncommitted or different-branch content under the wrong branch alias.

## Post-deploy acceptance checks

Do not treat a successful Wrangler upload as hackathon eligibility. After all three projects are live:

1. Open each public URL over HTTPS.
2. Fetch each site's `agent-manifest.json`, network JSON and `links.json`.
3. Confirm the runtime JavaScript, images, bridge files, 404, headers and SPA route fallback are served correctly.
4. Run `npm run check:conformance` against all three live URLs. The command is pinned to the official Cognizant Stage 1 checker and checks Farm/Haul CORS for Market's origin.
5. Use a fresh browser profile to test the actual BYOK inference request, Market peer consent, peer network execution, owner-origin actions and visible error/decline outcomes.
6. Run Lighthouse or equivalent accessibility/performance testing on all three public sites.
7. Keep the URLs accessible without payment or login through the end of judging (18 January 2027).

## Current deployment status

Cloudflare Pages was selected by the repository configuration, but the three Pages projects and deploy credentials were not available in this execution. No Cloudflare upload or public conformance result is claimed. The host-specific scripts, project naming, branch guard and step-by-step release instructions are prepared; account setup and actual publishing remain environment-dependent.
