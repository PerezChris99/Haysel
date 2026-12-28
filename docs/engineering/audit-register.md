# Comprehensive repository audit register — 28 December 2026

## Audit baseline

- Repository: `PerezChris99/Haysel`
- Audited base: `main` at `e5b343baea7d66f029d071bbbaffc586e7c7bd44`
- Audit scope: all three site manifests and network definitions; Market/Farm/Haul application entry points and principal page flows; peer clients; site-owned actions and bridge adapters; shared UI/runtime wrappers; pinned nsDeploy runtime lifecycle and action transport; package/workspace configuration; build, deployment, manifest and conformance scripts; unit tests; security headers; architecture, operations and known-limitations documentation.
- Repository state at audit start: no open pull requests or issues. `main`, `perez` and `submission-readiness` were aligned at the audited base. Older `audit/*`, `docs/*` and `release/*` branches are historical snapshots.
- Current PR candidate: PR #25, branch `perez`, head `247480f41301bc76e0c1f6f4a428c7b4b0b26486`. The application-code correction is in parent commit `16bb2071a1e81ce843164791fab70ac4983eb5c3`; `247480f` updates audit records only.
- GitHub Actions: workflow files are absent after the account Actions quota was exhausted on 21 December 2026. Cloudflare Pages is the hosted build/publishing pipeline.

## Consolidated findings

| ID | Severity | Area | Evidence / impact | Corrective action / closure condition | Status |
|---|---|---|---|---|---|
| AUD-001 | P1 | Privacy route rendering | The original `LegalPages.jsx` had a missing comma between Credentials and Retention tuples. The expression evaluated to an undefined section; rendering `/privacy` destructured it and threw. | Extracted legal content into a pure module, corrected tuples, and added tests for all legal sections. | Code correction in PR #25; focused legal tests pass; hosted preview checks currently fail. |
| AUD-002 | P1 | Cookies route rendering | Essential browser storage and Guided demo storage had the same missing-separator defect, causing `/cookies` to throw at render time despite valid JavaScript syntax. | Same data extraction and semantic regression coverage as AUD-001. | Code correction in PR #25; focused legal tests pass; hosted preview checks currently fail. |
| AUD-003 | P2 | Agent runtime lifecycle | The pinned nsDeploy runtime's `boot()` has no public Engine teardown API. Its `ToolSandbox` exposes `dispose()`, not `terminate()`. The original React wrappers left the worker, in-flight requests, cached peer sessions and the matching `window.__nsweb` reference attached after unmount. | Shared hook now handles unmount and late boot completion. Teardown rejects pending sandbox calls, calls the pinned `sandbox.dispose()` API, clears bundle and peer-session caches, clears in-memory keys from top/peer LLM clients, resets history/consent/action state, and removes only the matching debug handle. | Corrected against pinned runtime API in PR #25; lifecycle tests pass; browser verification and hosted build remain open. |
| AUD-004 | P2 | Regression coverage | Existing tests did not validate legal section tuple shape or agent teardown; these gaps allowed AUD-001/002 to pass build checks. | Added legal data tests and runtime lifecycle tests. Five focused tests passed locally. The complete repository suite was not run locally. | Focused tests pass; full suite and hosted checks remain unverified. |
| AUD-005 | P2 | Architecture documentation | ADR D-015/D-019 still described GitHub Actions as active, contradicting the actual Cloudflare Pages pipeline. | Marked the old Actions-specific decisions superseded, clarified hosted verification and added the Cloudflare pipeline decision. | Documentation corrected in PR #25; preview checks currently fail. |
| AUD-006 | P2 | Release documentation | README/deployment notes described branch sync at `ae296ec`, while the three working branches had been synchronized later at `e5b343b`. | Recorded application release separately from the later documentation merge head. | Documentation corrected in PR #25; preview checks currently fail. |
| AUD-007 | P1 external gate | Official Stage 1 conformance | No formal Cognizant Stage 1 PASS is recorded. Local manifest checks or a Pages build do not prove conformance. | Run `npm run check:conformance` against all three canonical HTTPS sites using Node 22+, Git and Chrome/Chromium 120+; retain results and resolve FAIL/DOWN/material REVIEW. | Open — checker not run in this environment. |
| AUD-008 | P1 external gate | Live agent and cross-origin workflow | No current evidence proves real BYOK inference, Market peer consent/discovery, peer action-catalogue loading, owner-origin confirmation, credential isolation, or correct partial/unknown-write reporting in a real browser. | Run Market → Farm and Market → Haul flows in a clean supported browser with a visitor-owned provider profile; capture evidence without exposing keys. | Open — real browser/provider credentials required. |
| AUD-009 | P1 product blocker | Durable commerce | Farm/Haul inventory, reservations, Market requests and receipts are browser-local sample state. There is no durable multi-user stock ledger or atomic transaction/reconciliation service across origins. | Implement provider-owned authoritative APIs/databases, durable idempotency, transactional concurrency, authentication/authorization, audit history and partial-failure reconciliation before real commerce. | Open — known product boundary, not a defect in the hackathon static demo. |
| AUD-010 | P2 integrity boundary | Peer receipt provenance | Market validates peer receipt IDs by string pattern and records them as peer-reported; it does not cryptographically verify receipt contents/provenance. | Keep demo claims bounded. Production requires signed/opaque receipt verification against each provider's authoritative backend and server-side reconciliation. | Open — production requirement. |
| AUD-011 | P2 quality evidence | Accessibility, responsive behavior and browser compatibility | Responsive CSS, reduced-motion and visible focus styles exist, but there are no recorded manual keyboard/screen-reader, mobile browser, Lighthouse or cross-browser results. | Test all three sites at mobile/desktop breakpoints, keyboard-only and screen-reader flows, and current Chrome/Firefox/Safari. | Open — browser evidence not available. |
| AUD-012 | P1 release gate | Cloudflare preview pipeline | All three Cloudflare Pages checks failed on candidate `16bb207`. GitHub receives only a generic “Build failed” summary; detailed build logs are behind the authenticated Cloudflare dashboard and were not accessible from this execution environment. | Inspect the three project build logs linked below, fix the actual failing command, then rerun all projects on one exact candidate SHA. Do not merge before all three pass. | Open — root cause not yet proven; do not infer a code cause from the generic status. |

## Controls confirmed in source

- Market uses a fixed HTTPS peer-origin allowlist, bounded JSON reads and schema/data validation for peer catalogue snapshots.
- Farm and Haul bridge actions fail closed when caller-origin context is absent or outside the exact Market allowlist.
- Farm and Haul sample reservations require Web Locks and reject stale inventory/fleet versions, changed prices, unsafe values and repeated idempotency keys.
- The Market network declares a buyer coordinator and a leaf matcher; only the buyer opts into CRUSE action context. The matcher has no tools and is explicitly instructed to return analytical text only.
- Market's guided demo labels local fixtures and local receipts as demonstration-only and does not represent them as real reservations.
- Published CSP, CORS, frame-ancestors, no-store and static asset cache rules have source-level preflight coverage.
- The pinned runtime is fetched by a fixed commit and checked against locked Git blob hashes during prebuild.

## Current Cloudflare preview logs

These logs are the only place the detailed build failure is currently exposed:

- [Market build log](https://dash.cloudflare.com/?to=/6d2a971d375403a587d778e167239c36/pages/view/haysel/f4731c1a-26c1-40c4-b7cb-f6671dc89b36)
- [Farm build log](https://dash.cloudflare.com/?to=/6d2a971d375403a587d778e167239c36/pages/view/hayselfarm/bdc7ba46-6b4c-4574-8087-1ccffe958582)
- [Haul build log](https://dash.cloudflare.com/?to=/6d2a971d375403a587d778e167239c36/pages/view/hayselhaul/681aab2a-fadc-4202-8d3c-eec1a5e1fbec)

## Execution order

1. Resolve AUD-012 using the authenticated Cloudflare build logs. The full repo CI gate is red, so do not merge PR #25.
2. Run the full `npm test`, manifest preflight and each site's Vite build on the same source snapshot.
3. Require all three Cloudflare preview builds to pass the same candidate SHA.
4. Run Stage 1 and real-browser verification (AUD-007, AUD-008, AUD-011).
5. Do not describe the product as production-ready until AUD-009 and AUD-010 are closed with authoritative provider infrastructure.

## Verification boundary

Five focused Node regression tests for the two newly added test files passed locally. The full repository suite, Vite builds and official conformance checker were not run locally; container DNS could not resolve GitHub, and the Cloudflare check summaries do not expose their logs. Cloudflare currently reports all three previews as failed on `bb2e460`. No production merge or deployment is claimed for this candidate.

A successful build is necessary but does not prove legal routes render in a browser, real LLM inference succeeds, consent boundaries work, remote actions commit correctly, or inventory is durable. The candidate is not releasable until the hosted build failure is explained and all three builds pass.
