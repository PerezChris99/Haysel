# Haysel

**Built in Uganda. Designed for the open web.**

Haysel is a Uganda-first open agentic harvest market. Its demonstration follows an illustrative produce-to-market journey: sample maize and beans lots from Masindi and Kiryandongo are compared with a sample carrier quote towards Kampala. Amounts are shown in Ugandan shillings (UGX), quantities in tonnes, and every farm or carrier retains control of its own public site and actions.

The product responds to a concrete local coordination problem. FAO's coverage of Uganda's 2026–2030 National Agricultural Marketing Strategy identifies fragmented rural markets, high transaction costs, weak market linkages and information systems, and inadequate storage/marketing infrastructure. Haysel focuses on one digital slice: making independent produce and transport offers discoverable and comparable with user consent. It does not claim to solve the country's wider infrastructure, storage or finance challenges.

**The current catalogue, truck routes and prices are sample fixtures, not live supplier offers.** Haysel does not claim real farmer partnerships or bookings.

## Three independent websites

| Site | Purpose | Public agent actions |
|---|---|---|
| [Haysel Market](https://haysel.pages.dev/) | Buyer requests, peer discovery and deal review | `get_market_state`, `create_request`, `confirm_deal` |
| [Haysel Farm](https://hayselfarm.pages.dev/) | Farm-owned harvest lots and listing actions | `list_lots`, `reserve_lot` |
| [Haysel Haul](https://hayselhaul.pages.dev/) | Carrier-owned routes, fleet and quotes | `quote_truck`, `reserve_truck` |

The canonical project URLs are [Market](https://haysel.pages.dev/), [Farm](https://hayselfarm.pages.dev/) and [Haul](https://hayselhaul.pages.dev/). These are the share URLs used for peer discovery and owner-origin action bridges. A successful deploy must still pass live browser and agent-network checks before it is considered verified.

## Uganda-first example

```text
Farm-owned crop lot (Masindi / Kiryandongo)
                |
                | published agent network + visitor consent
                v
Haysel Market (buyer request in Kampala)
                ^
                | published route + UGX trip quote
                |
Carrier-owned transport (sample Masindi → Kampala)
```

The example uses maize and beans, metric tonnes, Kampala as a buyer destination and UGX amounts. Its route and catalogue values are synthetic sample data. This is an illustrative Ugandan operating context, not a claim about current produce stock, actual market prices, a contracted carrier or verified road availability.

See [the Uganda context and evidence](docs/uganda-context.md) and [the hackathon submission guide](docs/hackathon-guide.md).

## How the open agentic network works

- Each site publishes its own `agent-manifest.json`, resolved JSON network, public links and discovery metadata.
- The browser runs the agent network through the pinned nsDeploy runtime.
- Market discovers Farm and Haul only after the visitor consents to contact those peers.
- Public facts come from the provider's own actions and published data.
- A write is owned and confirmed on the site that owns the capability.
- Visitor inference keys remain with the caller's browser runtime and are not forwarded to peers.

The marketplace is a composition of independent agentic websites, not a central database pretending to own every farm and carrier.

## Demo and production boundary

The guided demo attempts published Farm and Haul catalogue snapshots first and can fall back to a clearly labelled local snapshot. Reservations in this static demo are browser-local and cannot provide a globally authoritative, multi-user inventory ledger. They are not real farm or truck bookings.

A production service would need authoritative provider APIs/databases, durable idempotency, transactional concurrency control and a reconciliation strategy across independent providers. Those are separate from the current hackathon demonstration.

## Manual development verification

Requires Node.js 22.23.4 and npm 10+.

```bash
npm ci
npm audit --audit-level=high
npm run check:manifests
npm run check:agentic-sites
npm test
npm run build
```

GitHub Actions workflows were intentionally removed on 21 December 2026 because the account's Actions quota was exhausted. New commits therefore do not receive GitHub-hosted CI checks. Release candidates must pass the documented manual verification gates; historical green workflow runs are not evidence for new commits. See [CI and manual verification policy](docs/ci-policy.md).

Before merging a release candidate, verify successful Cloudflare Pages preview checks for **Market, Farm and Haul against the exact same PR head commit**. One or two successful site builds do not prove the third site can be published.

The root build runs manifest and agent-site preflights, the full Node test suite, all three production builds and output integrity checks. It confirms the 38 pinned runtime files in each site and enforces gzip budgets. The runtime vendor script verifies upstream Git blob hashes before writing the official nsDeploy files.

## Cloudflare Pages deployment

Haysel is prepared for **Git-connected Cloudflare Pages projects**. Cloudflare's Git integration provides preview deployments for `perez` and production deployments from `main`. Do not start with Direct Upload: Cloudflare does not allow a Direct Upload project to be converted to Git integration later.

See [Cloudflare Pages deployment steps](docs/deployment.md) for the manual Cloudflare Dashboard setup. No ChatGPT plugin or Cloudflare API token is required for Git-connected deployments. The account owner must authorise Cloudflare's GitHub App for the `PerezChris99/Haysel` repository. All three production Pages deployments completed successfully on release `d778818`: [Market](https://haysel.pages.dev/), [Farm](https://hayselfarm.pages.dev/) and [Haul](https://hayselhaul.pages.dev/). This verifies production build/deploy completion only; official Stage 1 conformance, browser-level agent interoperability and real action outcomes still require verification.

## Repository workflow

| Branch | Purpose |
|---|---|
| `main` | Release/production |
| `perez` | Development/integration |

Commit and push to `perez`, merge into `main` using a merge commit, then fast-forward `perez` to the release head. The branches should remain on the same commit after each release. See [branch policy](docs/branch-policy.md).

## Documentation

- [Architecture](docs/architecture.md)
- [Uganda context and evidence](docs/uganda-context.md)
- [Field validation and permissioned interview guide](docs/field-validation.md)
- [Hackathon requirements and judging strategy](docs/hackathon-guide.md)
- [Submission description](docs/submission-description.md)
- [Video demo script](docs/demo-script.md)
- [Cloudflare Pages deployment](docs/deployment.md)
- [Hero photo credits and licences](docs/image-credits.md)
- [Conformance procedure](docs/conformance.md)
- [Manual CI policy](docs/ci-policy.md)
- [Reusable agent-site preflight](docs/agentic-site-preflight.md)
- [Peer consent and trust boundaries](docs/peer-consent.md)
- [Decisions](docs/decisions.md)
- [Problems and fixes](docs/problems.md)
- [Backlog](docs/backlog.md)

## Licence and third-party notices

Haysel-authored source is MIT-licensed; see [LICENSE](LICENSE). The pinned nsDeploy browser runtime is separately licensed under Apache-2.0; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [LICENSES/Apache-2.0.txt](LICENSES/Apache-2.0.txt). npm dependencies remain under their respective package licences.
