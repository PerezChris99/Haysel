# Haysel

<p align="center">
  <strong>Built in Uganda. Designed for the open web.</strong><br />
  An open agentic harvest market connecting independent farms, produce buyers and transport operators.
</p>

<p align="center">
  <a href="https://haysel.pages.dev/"><img alt="Market live" src="https://img.shields.io/badge/Market-Live-16866a?style=flat-square" /></a>
  <a href="https://hayselfarm.pages.dev/"><img alt="Farm live" src="https://img.shields.io/badge/Farm-Live-16866a?style=flat-square" /></a>
  <a href="https://hayselhaul.pages.dev/"><img alt="Haul live" src="https://img.shields.io/badge/Haul-Live-16866a?style=flat-square" /></a>
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/Source%20licence-MIT-315b9a?style=flat-square" /></a>
</p>

Haysel demonstrates how independent businesses can publish their own agentic websites and coordinate through open, browser-executed agent networks. The first use case is deliberately local: a buyer in Kampala discovers sample maize and beans offers from Masindi and Kiryandongo, then compares them with a sample carrier quote.

> **Demo data notice:** all lots, routes, vehicles, dates and prices are fictional fixtures. They are not live supplier offers, verified market prices, confirmed carrier capacity or actual bookings.

## Explore the live sites

| Experience | What it does | Public site |
|---|---|---|
| **Market** | Buyer requests, peer discovery and deal comparison | [haysel.pages.dev](https://haysel.pages.dev/) |
| **Farm** | Farm-owned harvest lots and listing/reservation actions | [hayselfarm.pages.dev](https://hayselfarm.pages.dev/) |
| **Haul** | Carrier-owned routes, fleet capacity and transport quotes | [hayselhaul.pages.dev](https://hayselhaul.pages.dev/) |

Each experience is a separate website and deployment. The public sites publish their own agent manifests, network definitions and site-owned action interfaces.

## How Haysel works

![Haysel's three-site agent network](docs/architecture/assets/haysel-network.svg)

1. **A buyer describes a request** in Market, including the crop, quantity, destination and delivery date.
2. **Market discovers independent peers.** The browser loads the published Farm and Haul networks only after the visitor approves the requested peer contact.
3. **Each provider returns its own facts.** Farm supplies crop-lot information; Haul supplies route, capacity and quote information.
4. **Market delegates candidate ranking internally.** The buyer coordinator passes the returned Farm and Haul facts to the read-only `haysel_deal_matcher` specialist, then verifies its candidates against the original peer results before presenting a complete illustrative cost.
5. **Actions remain owner-controlled.** Any write is handled by the website that owns the capability, with its own confirmation boundary.

The browser is the agent host. The caller's inference configuration remains in the caller's browser; it is not passed to peer sites. Haysel is a composition of independent websites, not a central marketplace database that claims ownership of every provider's information.

## What makes the architecture different

- **Portable publication:** each site publishes an `agent-manifest.json`, a resolved network JSON file, a `links.json` peer map and discovery metadata.
- **Two-agent Market network:** `haysel_buyer` coordinates the request and delegates read-only candidate ranking to `haysel_deal_matcher`; the specialist has no write capabilities.
- **Least-privilege CRUSE context:** only the buyer front agent receives the Market action catalogue in its prompt context; the internal matcher does not opt into CRUSE.
- **Browser-side composition:** the pinned nsDeploy runtime executes the front agent, its internal specialist and permitted peer networks in the visitor's browser.
- **Explicit peer consent:** the visitor approves cross-origin discovery and contact.
- **Provider ownership:** Farm and Haul publish their own facts and retain their own action handlers.
- **Bounded writes:** request identifiers, schema checks, freshness/price validation and owner-origin confirmations protect demo actions.
- **Pluggable inference:** the runtime supports visitor-configured model providers; Haysel does not publish a shared provider secret.

## Product boundaries

Haysel is currently a hosted hackathon demonstration, not a production transaction platform.

- Catalogue, route, vehicle, date and price data are synthetic sample fixtures.
- Reservation receipts are stored in browser-local demo state; they are not a shared inventory or dispatch ledger.
- There is no durable multi-user reservation database or atomic transaction across the three independent origins.
- No real farmer/carrier partnerships, completed shipments, measured savings or commercial adoption are claimed.

A real commercial deployment would need provider-owned authoritative APIs/databases, durable booking state, reconciliation across providers, operational monitoring and service-level controls.

## Technology

| Layer | Implementation |
|---|---|
| Frontends | React 18, Vite 8, Tailwind CSS |
| Shared UI | Small presentation-only component and style library |
| Agent runtime | Pinned nsDeploy browser runtime, integrity-checked during build |
| Site capabilities | Origin-owned JavaScript action modules and bridge endpoints |
| Workspace | npm workspaces, Node.js 22.23.4 |
| Hosting | Three Git-connected Cloudflare Pages projects |
| Quality gates | Manifest/site preflights, Node test suite, per-site build and output-integrity checks |

## Repository layout

```text
.
├── sites/                 # Independent Market, Farm and Haul applications
├── shared/                # Shared presentation components, styles and utilities
├── scripts/               # Runtime pinning, deployment assets and validation tools
├── tests/                 # Action, peer, runtime and conformance-shape tests
├── docs/
│   ├── architecture/      # System topology, decisions and diagrams
│   ├── engineering/       # Security, contracts, known limits and backlog
│   ├── operations/        # Hosting, release workflow and conformance
│   ├── product/           # Hackathon narrative, demo and field research
│   └── legal/             # Website image credits and attribution
├── LICENSE
├── LICENSES/              # Third-party licence texts
└── THIRD_PARTY_NOTICES.md
```

Start with the [documentation index](docs/README.md) for the architecture, deployment record, engineering notes and submission materials.

## Hosting and release status

The latest production application release is `ae296ec4c19f925de25ba03325d8910266fc446c` (28 December 2026). All three Cloudflare Pages production checks passed for that exact commit. It includes the two-agent Market network, owner-origin bridge and idempotency hardening, and per-agent CRUSE isolation for the read-only matcher.

Release PR #21 head `7423e8d2d8eb2a94d28ef3cfb9ba51730a0345b2` passed all three Cloudflare Pages preview checks before promotion. It scopes CRUSE action context to `haysel_buyer` and explicitly tells the internal matcher to return analytical text only, with no CRUSE UI, form or action proposals. The production application release is `ae296ec4c19f925de25ba03325d8910266fc446c`. The follow-on documentation merge put `main`, `perez` and `submission-readiness` at `e5b343baea7d66f029d071bbbaffc586e7c7bd44`; recheck branch heads for every later release.

| Site | Production URL | Production check (28 Dec) |
|---|---|---|
| Market | [haysel.pages.dev](https://haysel.pages.dev/) | <img alt="Passed" src="https://img.shields.io/badge/Production-Passed-16866a?style=flat-square" /> |
| Farm | [hayselfarm.pages.dev](https://hayselfarm.pages.dev/) | <img alt="Passed" src="https://img.shields.io/badge/Production-Passed-16866a?style=flat-square" /> |
| Haul | [hayselhaul.pages.dev](https://hayselhaul.pages.dev/) | <img alt="Passed" src="https://img.shields.io/badge/Production-Passed-16866a?style=flat-square" /> |

A successful Pages build verifies the configured build and publication pipeline. It does **not** establish an official Cognizant Stage 1 PASS or prove every live browser workflow, provider request and cross-origin write. Those evidence items are tracked separately in the [known limitations register](docs/engineering/known-limitations.md) and [conformance procedure](docs/operations/conformance.md).

The release workflow uses `perez` for integration/previews and `main` for production. See [release workflow](docs/operations/release-workflow.md) and [Cloudflare Pages operations](docs/operations/deployment.md).

## Documentation

- [Architecture overview and diagrams](docs/architecture/overview.md)
- [Engineering notes, security and known limitations](docs/engineering/)
- [Cloudflare Pages operations and hosted build record](docs/operations/)
- [Hackathon submission guide](docs/product/hackathon-guide.md)
- [Submission description](docs/product/submission-description.md)
- [Two-minute demo script](docs/product/demo-script.md)
- [Ugandan market context](docs/product/uganda-context.md)
- [Field-validation interview guide](docs/product/field-validation.md)
- [Image credits](docs/legal/image-credits.md)

## Licence

Haysel-authored source is released under the MIT Licence; see [LICENSE](LICENSE). The pinned nsDeploy runtime is separately distributed under Apache-2.0; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [LICENSES/Apache-2.0.txt](LICENSES/Apache-2.0.txt). npm dependencies remain subject to their own licences.
