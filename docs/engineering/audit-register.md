# Comprehensive repository audit register — 28 December 2026

## Audit baseline

- Repository: `PerezChris99/Haysel`
- Audited base: `main` at `e5b343baea7d66f029d071bbbaffc586e7c7bd44`
- Audit scope: all three site manifests and network definitions; Market/Farm/Haul application entry points and principal page flows; peer clients; site-owned actions and bridge adapters; shared UI/runtime wrappers; pinned nsDeploy runtime lifecycle and action transport; package/workspace configuration; build, deployment, manifest and conformance scripts; unit tests; security headers; architecture, operations and known-limitations documentation.
- Repository state at audit start: no open pull requests or issues. `main`, `perez` and `submission-readiness` were aligned at the audited base. Older `audit/*`, `docs/*` and `release/*` branches are historical snapshots.
- Application fix: PR #25 merged on 28 December 2026 as `32c9d30fe1397c90bbd91656c7edc83a86a43262`. The latest main head at this documentation update is `2039194347984d4ded9560ddcc89e7e5a405eaf5`.
- GitHub Actions: workflow files are absent after the account Actions quota was exhausted on 21 December 2026. Cloudflare Pages is the hosted build/publishing pipeline.

## Consolidated findings

| ID | Severity | Area | Evidence / impact | Corrective action / closure condition | Status |
|---|---|---|---|---|---|
| AUD-001 | P1 | Privacy route rendering | The original `LegalPages.jsx` had a missing comma between Credentials and Retention tuples. The expression evaluated to an undefined section; rendering `/privacy` destructured it and threw. | Extracted legal content into a pure module, corrected tuples, and added tests for all legal sections. | Resolved in PR #25; three preview and production builds passed. |
| AUD-002 | P1 | Cookies route rendering | Essential browser storage and Guided demo storage had the same missing-separator defect, causing `/cookies` to throw at render time despite valid JavaScript syntax. | Same data extraction and semantic regression coverage as AUD-001. | Resolved in PR #25; three preview and production builds passed. |
| AUD-003 | P2 | Agent runtime lifecycle | The pinned nsDeploy runtime's `boot()` has no public Engine teardown API. Its `ToolSandbox` exposes `dispose()`, not `terminate()`. The original React wrappers left the worker, in-flight requests, cached peer sessions and the matching `window.__nsweb` reference attached after unmount. | Shared hook now handles unmount and late boot completion. Teardown rejects pending sandbox calls, calls the pinned `sandbox.dispose()` API, clears bundle and peer-session caches, clears in-memory keys from top/peer LLM clients, resets history/consent/action state, and removes only the matching debug handle. | Corrected against pinned runtime API in PR #25; preview and production builds passed. Real-browser lifecycle verification remains open. |
| AUD-004 | P2 | Regression coverage | Existing tests did not validate legal section tuple shape or agent teardown; these gaps allowed AUD-001/002 to pass build checks. | Added legal data tests and runtime lifecycle tests. Five focused tests passed locally. The complete repository suite was not run locally. | Hosted pipelines passed the full test suite for all three sites. |
| AUD-005 | P2 | Architecture documentation | ADR D-015/D-019 still described GitHub Actions as active, contradicting the actual Cloudflare Pages pipeline. | Marked the old Actions-specific decisions superseded, clarified hosted verification and added the Cloudflare pipeline decision. | Resolved in PR #25. |
| AUD-006 | P2 | Release documentation | README/deployment notes described branch sync at `ae296ec`, while the three working branches had been synchronized later at `e5b343b`. | Recorded application release separately from the later documentation merge head. | Resolved in PR #25. |
| AUD-007 | P1 external gate | Official Stage 1 conformance | No formal Cognizant Stage 1 PASS is recorded. Local manifest checks or a Pages build do not prove conformance. | Run `npm run check:conformance` against all three canonical HTTPS sites using Node 22+, Git and Chrome/Chromium 120+; retain results and resolve FAIL/DOWN/material REVIEW. | Open — checker not run in this environment. |
| AUD-008 | P1 external gate | Live agent and cross-origin workflow | No current evidence proves real BYOK inference, Market peer consent/discovery, peer action-catalogue loading, owner-origin confirmation, credential isolation, or correct partial/unknown-write reporting in a real browser. | Run Market → Farm and Market → Haul flows in a clean supported browser with a visitor-owned provider profile; capture evidence without exposing keys. | Open — real browser/provider credentials required. |
| AUD-009 | P1 product blocker | Durable commerce | Farm/Haul inventory, reservations, Market requests and receipts are browser-local sample state. There is no durable multi-user stock ledger or atomic transaction/reconciliation service across origins. | Implement provider-owned authoritative APIs/databases, durable idempotency, transactional concurrency, authentication/authorization, audit history and partial-failure reconciliation before real commerce. | Open — known product boundary, not a defect in the hackathon static demo. |
| AUD-010 | P2 integrity boundary | Peer receipt provenance | Market validates peer receipt IDs by string pattern and records them as peer-reported; it does not cryptographically verify receipt contents/provenance. | Keep demo claims bounded. Production requires signed/opaque receipt verification against each provider's authoritative backend and server-side reconciliation. | Open — production requirement. |
| AUD-011 | P2 quality evidence | Accessibility, responsive behavior and browser compatibility | Responsive CSS, reduced-motion and visible focus styles exist, but there are no recorded manual keyboard/screen-reader, mobile browser, Lighthouse or cross-browser results. | Test all three sites at mobile/desktop breakpoints, keyboard-only and screen-reader flows, and current Chrome/Firefox/Safari. | Open — browser evidence not available. |
| AUD-012 | P1 | Test architecture drift | `tests/agent-dom-ownership.test.mjs` required `useRef`, `boot()` and `bootPromiseRef` to appear inside each presentation component. The agent lifecycle refactor correctly moved those responsibilities to `shared/hooks/useAgentRuntime.js`, so the old source-string assertions failed during `npm test` for every site. | Updated the test to validate delegation to the shared hook and verify the hook owns the DOM mount, runtime boot and cleanup lifecycle. | Resolved in commit `450b002`; all three preview builds passed. |

## Controls confirmed in source

- Market uses a fixed HTTPS peer-origin allowlist, bounded JSON reads and schema/data validation for peer catalogue snapshots.
- Farm and Haul bridge actions fail closed when caller-origin context is absent or outside the exact Market allowlist.
- Farm and Haul sample reservations require Web Locks and reject stale inventory/fleet versions, changed prices, unsafe values and repeated idempotency keys.
- The Market network declares a buyer coordinator and a leaf matcher; only the buyer opts into CRUSE action context. The matcher has no tools and is explicitly instructed to return analytical text only.
- Market's guided demo labels local fixtures and local receipts as demonstration-only and does not represent them as real reservations.
- Published CSP, CORS, frame-ancestors, no-store and static asset cache rules have source-level preflight coverage.
- The pinned runtime is fetched by a fixed commit and checked against locked Git blob hashes during prebuild.

## Build verification

- Last-known-good baseline control preview: 3/3 passed.
- Corrected PR #25 candidate `450b002`: 3/3 preview builds passed.
- PR #25 production merge `32c9d30`: 3/3 production builds passed.
- Latest main head at this update `2039194`: 3/3 production builds passed.
- The control build confirms Cloudflare's project integrations were operational. The all-site failure came from the stale test assertions recorded as AUD-012.

## Execution order

1. Complete official Stage 1 conformance and retain the result (AUD-007).
2. Run real-browser BYOK, peer-consent and owner-confirmed write flows (AUD-008).
3. Record accessibility, mobile and cross-browser results (AUD-011).
4. Do not describe the product as production-ready until AUD-009 and AUD-010 are closed with authoritative provider infrastructure.

## Verification boundary

The configured hosted pipelines passed the full Node test suite, manifest/site preflights, Vite build and output-integrity checks for all three sites on the corrected preview and production commits listed above. Focused local legal/lifecycle tests also passed. The complete live BYOK and cross-origin browser workflow, official Cognizant Stage 1 checker, accessibility evidence and durable transaction infrastructure remain separate open requirements.

A successful build does not prove actual LLM inference, visitor consent behavior, remote action completion, receipt provenance or durable shared inventory.
