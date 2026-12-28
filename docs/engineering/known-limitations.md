# Known limitations and engineering register

This page separates verified repository/deployment state from behavior that still needs runtime evidence or additional product infrastructure.

## Current release evidence

- **Production application release:** all three Cloudflare Pages checks passed for commit `ae296ec4c19f925de25ba03325d8910266fc446c` on 28 December 2026.
- **Release candidate:** all three Cloudflare Pages preview checks passed for PR #21 head `7423e8d2d8eb2a94d28ef3cfb9ba51730a0345b2` on 28 December 2026. That candidate added explicit no-CRUSE-output instructions and corresponding preflight/test coverage for the internal matcher.
- **Source and build checks:** each configured Cloudflare project build runs dependency installation/audit, manifest and site preflights, the complete Node test suite, its Vite build and output-integrity check.
- **Market network composition:** source and tests confirm two internal agents, `haysel_buyer` and read-only `haysel_deal_matcher`; the front agent delegates to the specialist. The CRUSE catalogue context is now scoped to the buyer agent only.
- **Official Stage 1 result:** not recorded as PASS.
- **Full live browser workflow:** not yet evidenced end to end.

## Open items

| ID | Priority | Area | Current state | What closes it |
|---|---|---|---|---|
| P-002 | Production blocker | Durable transactions | Catalogue and reservation state are browser-local demo fixtures. There is no shared inventory ledger, durable booking store or atomic multi-origin transaction. | Provider-owned durable APIs/databases, transactional concurrency controls and reconciliation across providers. |
| P-003 | High | Cross-origin interoperability | Manifests, bridges, CORS/CSP and origin allowlists are published. Real browser behavior still needs evidence. | Test Market → Farm and Market → Haul peer loading, consent, CORS, bridge execution and owner confirmation in a clean browser. |
| P-004 | High | Live inference | BYOK configuration is wired into the pinned browser runtime; a real provider request has not been evidenced. | Complete and capture a genuine visitor-configured model request without exposing the key. |
| P-006 | High | Submission conformance and UX | Successful hosting builds do not establish Stage 1 conformance, Lighthouse results or browser-level interoperability. | Run the pinned official checker against all three public sites; retain its result and perform browser, accessibility and performance checks. |

## Resolved implementation findings

| IDs | Finding | Resolution |
|---|---|---|
| P-001, P-005 | Repository bootstrap and malformed network JSON | Repository structure and network definitions were corrected. |
| P-007–P-009 | SPA fallback, owner-local action registration and bridge framing | Redirects and explicit origin-owned action/bridge boundaries are in place. |
| P-010 | Production hosting was not yet connected | Three Git-connected Cloudflare Pages projects are live; all three checks passed on the current recorded release. |
| P-011–P-019 | Build, runtime, lockfile, fallback, concurrency, arithmetic, provider and conformance-script defects | Fixes were incorporated into the source and exercised by the configured hosted build pipeline where applicable. |
| P-020–P-024 | Hash navigation timing, stale peer origins, conformance URL defaults, provider CSP and BYOK privacy disclosure | Fixes were merged in PR #15 and the three production Cloudflare checks passed for release `10222fd`. |
| P-025 | Market two-agent composition | Added the read-only `haysel_deal_matcher` internal specialist, buyer delegation, source preflight assertions and network regression tests in PR #17. All three production checks passed after PR #18 merged the code into `main`. Live agent delegation still needs browser verification. |
| P-026 | CRUSE least-privilege scope | Removed network-wide Market CRUSE activation and opted only `haysel_buyer` into the CRUSE context. The matcher has no CRUSE marker, no declared tools and an explicit no-action-proposal instruction. PR #21 passed all three preview checks and the change is in production release `ae296ec`. Real-browser action proposal isolation still needs validation. |

## Findings from the 28 December comprehensive source audit

The following application-level fixes are included in the current audit candidate and remain subject to the three Cloudflare preview builds before production promotion:

| ID | Finding | Candidate correction |
|---|---|---|
| P-027 | Privacy and Cookies content arrays contained adjacent array expressions without separators. JavaScript accepted the syntax, but a page section evaluated to `undefined`, causing the route render to fail when React destructured it. | Moved legal-page data into a pure module, corrected the section tuples and added a Node regression test covering every page and section. |
| P-028 | Agent widgets did not release the pinned browser runtime when their route unmounted. The runtime exposes a sandbox termination method but no top-level dispose API, and its debug handle could retain the engine. | Added a shared runtime hook with unmount/deferred-boot cleanup, sandbox termination, history reset and safe removal of only the matching debug handle. Added lifecycle regression tests. |

The source audit also identified an external evidence gap: there is still no recorded official Stage 1 result or real-browser BYOK/peer-write test. This gap is not closed by a successful static build.

## Important product boundary

A browser-local demo reservation is not a real reservation. It is not shared with another visitor, does not represent authoritative stock, does not provide a durable audit ledger and cannot guarantee atomic success across Farm and Haul. Never describe sample fixtures or local receipts as real commerce.

## Build pipeline note

GitHub Actions workflows were removed on 21 December 2026 after the account Actions quota was exhausted. The repository's configured Cloudflare Pages projects now provide the hosted build and publishing checks. See [hosted build and release checks](../operations/hosted-builds.md).

Do not close an open runtime item solely because the relevant source code exists. Close it when the corresponding hosted/browser evidence or infrastructure is available.
