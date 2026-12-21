# Haysel

**The harvest has a season. A deal has a handsel.**

Haysel is an open agentic harvest market built for the Cognizant Open Agentic Web Hackathon. Three separately published websites — Market, Farm and Haul — publish their own agent networks. A buyer asks for a harvest shipment; the Market agent discovers farm lots and transport offers through peer links, compares grounded facts and presents a deal for explicit approval.

- No central marketplace database or platform commission.
- No provider API key is embedded in the public website.
- Visitors can use their own supported inference key for the live conversational path.
- A guided demo makes the core workflow explorable without a key.
- Every site owns its data and its actions.

## The three sites

| Site | Purpose | Public agent actions |
|---|---|---|
| [Haysel Market](https://haysel-market.pages.dev) | Buyer request, peer discovery and deal review | `get_market_state`, `create_request`, `confirm_deal` |
| [Haysel Farm](https://haysel-farm.pages.dev) | Farm lot listings and lot reservation | `list_lots`, `reserve_lot` |
| [Haysel Haul](https://haysel-haul.pages.dev) | Route quotes and truck reservation | `quote_truck`, `reserve_truck` |

The URLs above are intended Cloudflare Pages project addresses. A hosted deployment is not claimed until all three are deployed and independently checked.

## Architecture

```mermaid
flowchart LR
  B[Buyer] --> M[Haysel Market]
  M -->|consented peer network call| F[Haysel Farm]
  M -->|consented peer network call| H[Haysel Haul]
  F --> LF[(Farm-owned inventory)]
  H --> TH[(Haul-owned fleet)]
  F --> M
  H --> M
  M --> DC[Grounded deal card]
  DC --> C[Visitor reviews and confirms]
  C --> F
  C --> H
```

Peer networks execute in the visitor's browser through the official nsDeploy runtime. Site-owned action bridges execute business operations on the owning origin. A remote write is confirmed at its owning site; Haysel does not bypass that trust boundary. There is no atomic distributed transaction across three independent static origins. An interrupted write is reported as an unknown outcome and is never automatically retried.

## Demo data and production boundary

The committed sample lots and trucks are demonstration fixtures. Market reads published Farm and Haul JSON catalogue snapshots; those files do not update when an individual visitor changes browser-local demo state. Browser-local reservations are not a globally authoritative inventory ledger and do not protect against two different visitors reserving the same asset. A production operator must connect the site-owned actions to an authoritative inventory/reservation service with durable idempotency, concurrency control and a reconciliation strategy. This boundary is deliberately visible in the product rather than hidden behind a success message.

## Development

Requires Node.js 22 or newer.

```bash
npm ci
npm run check:manifests
npm run check:agentic-sites
npm run test
npm run build
```

The committed `package-lock.json` pins the complete workspace dependency tree for repeatable `npm ci` installations. GitHub Actions workflows were intentionally removed because the account's Actions quota is exhausted and automated workflow runs are not required for this project. Verification is performed manually using the documented local gates; pushes and pull requests therefore do not receive automatic CI results. See [CI and verification policy](docs/ci-policy.md). The build-output integrity check verifies that each generated `dist` includes its manifests, bridges, data, redirects and all 38 pinned runtime files, and enforces gzip bundle budgets. The build downloads the official nsDeploy browser runtime from a pinned upstream commit into each site's `public/runtime/` folder. The vendor script verifies each Git blob SHA-1 before writing; the runtime files are not patched. A network connection is required on first build. The three sites are independent Vite builds and produce `sites/<site>/dist/`.

For a quick local preview:

```bash
npm run build:market
npm --prefix sites/market run preview -- --host 0.0.0.0
```


## Deployment\n\nSee [Cloudflare Pages deployment preparation](docs/deployment.md) for the three project setup, preview/production commands, branch guard and hosted acceptance checks. The hackathon does not mandate a specific website host; Cloudflare Pages is the host already configured in this repository.\n\n## Cloudflare Pages preview deployment

After the local checks pass and the three Cloudflare Pages projects have been created, publish preview builds from the development branch:

```bash
export CLOUDFLARE_API_TOKEN="..."
export CLOUDFLARE_ACCOUNT_ID="..."
npm run deploy:pages
```

The guarded deploy script rebuilds all three workspaces and publishes the `perez` branch to the existing projects `haysel-market`, `haysel-farm` and `haysel-haul`. Nothing is uploaded when the script is run without `--deploy`. Set `CLOUDFLARE_PAGES_BRANCH` to choose a different branch. Do not put credentials in repository files.

Create the Pages projects and configure the account/token outside this repository first. The script does not create hosting projects, domains or DNS records.

## Repository workflow

| Branch | Purpose |
|---|---|
| `main` | Production/release branch |
| `perez` | Development branch |

Application work is committed and pushed to `perez`, then merged into `main` by pull request using a merge commit. After the merge, fast-forward `perez` to `main` so the branch heads stay identical. See [the branch and release policy](docs/branch-policy.md). No GitHub Actions workflow is present or expected to run. The maintainer executes the local verification commands and records evidence before merging or deploying. Release approval still requires deployed cross-origin conformance and a live provider/browser check.

## Documentation

- [Architecture](docs/architecture.md)
- [Peer consent and trust boundaries](docs/peer-consent.md)
- [Conformance procedure](docs/conformance.md)
- [CI and verification policy](docs/ci-policy.md)
- [Hackathon requirements and judging plan](docs/hackathon-guide.md)
- [Reusable agent-site preflight tool](docs/agentic-site-preflight.md)
- [Submission description draft](docs/submission-description.md)
- [Decisions](docs/decisions.md)
- [Problems and fixes](docs/problems.md)
- [Backlog](docs/backlog.md)
- [Demo script](docs/demo-script.md)

## License and third-party notices

Haysel-authored source is MIT-licensed; see [LICENSE](LICENSE). The pinned nsDeploy browser runtime is separately licensed under Apache-2.0; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [LICENSES/Apache-2.0.txt](LICENSES/Apache-2.0.txt). npm dependencies remain under their respective package licences.
