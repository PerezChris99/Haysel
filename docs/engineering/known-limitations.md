# Known limitations and engineering register

This page separates verified repository/deployment state from behavior that still needs runtime evidence or additional product infrastructure.

## Current release evidence

- **Last known production application release:** all three Cloudflare Pages checks passed for commit `ae296ec4c19f925de25ba03325d8910266fc446c` on 28 December 2026.
- **Last known release candidate:** all three Cloudflare Pages preview checks passed for PR #21 head `7423e8d2d8eb2a94d28ef3cfb9ba51730a0345b2` on 28 December 2026.
- **Application correction merged:** PR #25 merge commit `32c9d30fe1397c90bbd91656c7edc83a86a43262`; all three preview checks passed on its candidate head and all three production checks passed on the merge commit.
- **Latest main verification:** commit `2039194347984d4ded9560ddcc89e7e5a405eaf5` passed all three Cloudflare Pages production builds.
- **Test/build verification:** Cloudflare's configured pipelines passed the full Node test suite, manifest/site preflights, Vite build and output-integrity check for Market, Farm and Haul after the stale test contract was corrected.
- **Official Stage 1 result:** not recorded as PASS.
- **Full live browser workflow:** not yet evidenced end to end.

## Open items

| ID | Priority | Area | Current state | What closes it |
|---|---|---|---|---|
| P-002 | Production blocker | Durable transactions | Catalogue and reservation state are browser-local demo fixtures. There is no shared inventory ledger, durable booking store or atomic multi-origin transaction. | Provider-owned durable APIs/databases, transactional concurrency controls and reconciliation across providers. |
| P-003 | High | Cross-origin interoperability | Manifests, bridges, CORS/CSP and origin allowlists are published. Real browser behavior still needs evidence. | Test Market → Farm and Market → Haul peer loading, consent, CORS, bridge execution and owner confirmation in a clean browser. |
| P-004 | High | Live inference | BYOK configuration is wired into the pinned browser runtime; a real provider request has not been evidenced. | Complete and capture a genuine visitor-configured model request without exposing the key. |
| P-006 | High | Submission conformance and UX | Successful earlier hosting builds do not establish Stage 1 conformance, Lighthouse results or browser-level interoperability. | Run the pinned official checker against all three public sites; retain its result and perform browser, accessibility and performance checks. |
| P-029 | P1 | Agent DOM ownership regression test | Stale assertions expected runtime boot to remain inside presentation components after it moved to the shared hook. | Resolved in commit `450b002`; all three preview and production pipelines passed. |

## Resolved implementation findings

| IDs | Finding | Resolution |
|---|---|---|
| P-001, P-005 | Repository bootstrap and malformed network JSON | Repository structure and network definitions were corrected. |
| P-007–P-009 | SPA fallback, owner-local action registration and bridge framing | Redirects and explicit origin-owned action/bridge boundaries are in place. |
| P-010 | Production hosting was not yet connected | Three Git-connected Cloudflare Pages projects are live; all three checks passed on the recorded application release. |
| P-011–P-019 | Build, runtime, lockfile, fallback, concurrency, arithmetic, provider and conformance-script defects | Fixes were incorporated into the source and exercised by the configured hosted build pipeline where applicable. |
| P-020–P-024 | Hash navigation timing, stale peer origins, conformance URL defaults, provider CSP and BYOK privacy disclosure | Fixes were merged in PR #15 and the three production Cloudflare checks passed for release `10222fd`. |
| P-025 | Market two-agent composition | Added the read-only `haysel_deal_matcher` specialist, buyer delegation, preflight assertions and network regression tests. All three production checks passed after PR #18 merged the code into `main`. Live agent delegation still needs browser verification. |
| P-026 | CRUSE least-privilege scope | Removed network-wide Market CRUSE activation and opted only `haysel_buyer` into the CRUSE context. The matcher has no CRUSE marker, no declared tools and an explicit no-action-proposal instruction. PR #21 passed all three preview checks and the change is in the last known production release. Real-browser action proposal isolation still needs validation. |

## Findings from the 28 December comprehensive source audit

The corrections below were implemented and merged in PR #25:

| ID | Finding | Correction in PR #25 |
|---|---|---|
| P-027 | Privacy and Cookies content arrays had adjacent array expressions without separators. JavaScript accepted the syntax, but a page section evaluated to `undefined`, causing the route to fail when React destructured it. | Extracted legal-page content into a pure data module, corrected the tuples and added semantic tests for every page and section. |
| P-028 | Agent widgets did not dispose the pinned browser runtime on route unmount. The actual runtime exposes `ToolSandbox.dispose()`, not `terminate()`, and there is no public Engine teardown method. Cached peer sessions also retain LLM key references. | Added a shared lifecycle hook for normal unmount and late boot completion. Teardown rejects pending sandbox calls, calls the correct `dispose()` API, clears worker bundles and peer caches, clears in-memory top/peer LLM key references, resets local history/consent/action state and removes only its matching debug handle. Added lifecycle tests. |

The full Node test suite, manifest/site preflights, Vite build and output-integrity checks passed in the three-site hosted pipelines after P-029 was corrected. Official Stage 1 conformance and real-browser BYOK/peer workflow evidence remain open.

## Important product boundary

A browser-local demo reservation is not a real reservation. It is not shared with another visitor, does not represent authoritative stock, does not provide a durable audit ledger and cannot guarantee atomic success across Farm and Haul. Never describe sample fixtures or local receipts as real commerce.

## Build pipeline note

GitHub Actions workflows were removed on 21 December 2026 after the account Actions quota was exhausted. The repository's configured Cloudflare Pages projects provide the hosted build and publishing checks. See [hosted build and release checks](../operations/hosted-builds.md).

Do not close a runtime item solely because relevant source code exists. Close it only when the corresponding hosted/browser evidence or infrastructure is available.
