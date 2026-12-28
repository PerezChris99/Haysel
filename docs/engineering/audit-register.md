# Comprehensive repository audit register — 28 December 2026

## Audit baseline

- Repository: `PerezChris99/Haysel`
- Audited base: `main` at `e5b343baea7d66f029d071bbbaffc586e7c7bd44`
- Audit scope: all three site manifests and network definitions; Market/Farm/Haul application entry points and principal page flows; peer clients; site-owned actions and bridge adapters; shared UI/runtime wrappers; pinned nsDeploy runtime lifecycle and action transport; package/workspace configuration; build, deployment, manifest and conformance scripts; unit tests; security headers; architecture, operations and known-limitations documentation.
- Repository state: no open pull requests or issues at audit start. `main`, `perez` and `submission-readiness` were aligned at the audited base. Older `audit/*`, `docs/*` and `release/*` branches are historical snapshots and are not treated as active integration branches.
- GitHub Actions: workflow files are intentionally absent after the account quota was exhausted on 21 December 2026. Cloudflare Pages is the active hosted build/publishing pipeline. The most recent GitHub Actions runs shown in the repository API are older than this audit base; no GitHub Actions workflow run or combined status is attached to the audited SHA.

## Consolidated findings

| ID | Severity | Area | Evidence / impact | Candidate action or closure condition | Status |
|---|---|---|---|---|---|
| AUD-001 | P1 | Privacy route rendering | `shared/components/LegalPages.jsx` had a missing comma between the Credentials and Retention section tuples. The second adjacent bracket expression evaluated as a property access on the previous array, producing an undefined section. Rendering `/privacy` destructures that value and throws. | Extract legal content into a pure data module, correct tuples, and test every route's section data shape. | Fixed in audit candidate; preview verification pending. |
| AUD-002 | P1 | Cookies route rendering | The Essential browser storage and Guided demo storage tuples had the same missing-separator defect, causing `/cookies` to fail while the JavaScript still built. | Same data extraction and semantic regression test as AUD-001. | Fixed in audit candidate; preview verification pending. |
| AUD-003 | P2 | Agent runtime lifecycle | The pinned runtime's `boot()` returns engine/trace/actions but no public teardown method. The site wrappers did not terminate the sandbox worker or clear the matching `window.__nsweb` reference on route unmount. | Shared hook handles normal unmount and a boot that resolves after unmount; terminate sandbox, reset history and remove only the matching debug handle. | Fixed in audit candidate; preview verification pending. |
| AUD-004 | P2 | Regression coverage | Existing tests covered actions, network composition, build assets and static manifest contracts, but did not validate legal-page section tuples or runtime teardown. This allowed AUD-001/002 to survive green builds. | Add semantic legal-content and runtime-lifecycle Node tests to the existing `node --test` suite. | Fixed in audit candidate; preview verification pending. |
| AUD-005 | P2 | Architecture documentation | ADR D-015 and D-019 still described GitHub Actions as the active verification mechanism, contradicting the current hosted-build and known-limitations records. D-021/D-022 referred generically to CI without identifying Cloudflare Pages as the active runner. | Mark the former Actions-specific decisions superseded, clarify hosted verification and add the Cloudflare decision record. | Fixed in audit candidate; preview verification pending. |
| AUD-006 | P2 | Release documentation | README and Cloudflare deployment notes described the three active branches as aligned at `ae296ec`, while their audited current common head was `e5b343b` after the documentation-only merge. | Record the application release separately from the later synchronized documentation head; recheck refs on subsequent releases. | Fixed in audit candidate; preview verification pending. |
| AUD-007 | P1 external gate | Official Stage 1 conformance | The pinned checker procedure exists, but the repository documentation explicitly says a formal Stage 1 PASS is not recorded. A local manifest check or Pages build is not that result. | Run `npm run check:conformance` against all three canonical HTTPS sites using Node 22+, Git and Chrome/Chromium 120+; record full output and resolve FAIL/DOWN/material REVIEW. | Open — environment execution not completed in this audit. |
| AUD-008 | P1 external gate | Live agent and cross-origin workflow | No current evidence proves real BYOK inference, Market peer consent/discovery, peer action-catalogue loading, owner-origin confirmation, credential isolation, or correct partial/unknown-write reporting in a real browser. | Run the live Market → Farm and Market → Haul flows in a clean supported browser with a visitor-owned provider profile; capture evidence without exposing keys. | Open — real browser/provider credentials required. |
| AUD-009 | P1 product blocker | Durable commerce | Farm/Haul inventory, reservations, Market requests and receipts are browser-local sample state. There is no durable multi-user stock ledger or atomic transaction/reconciliation service across the origins. | For real commerce, implement provider-owned authoritative APIs/databases, durable idempotency, transactional concurrency, authentication/authorization, audit history and partial-failure reconciliation. | Open — documented product boundary, not a defect in the hackathon static demo. |
| AUD-010 | P2 integrity boundary | Peer receipt provenance | Market checks that submitted peer receipt IDs match a string pattern and records them as peer-reported receipts; it does not cryptographically verify peer-issued receipt contents. Existing copy correctly says this is not an atomic transaction. | Keep demo claims bounded. Before production use, verify signed/opaque receipts against each provider's authoritative backend and reconcile state server-side. | Open — documented production requirement. |
| AUD-011 | P2 quality evidence | Accessibility, responsive behavior and browser compatibility | Source-level checks exist, but this audit did not find recorded manual keyboard/screen-reader, mobile browser, Lighthouse or cross-browser results. | Test the three deployed experiences at mobile/desktop breakpoints, keyboard-only and screen-reader flows, and current Chrome/Firefox/Safari; attach reproducible results. | Open — browser test evidence not available in this run. |

## Controls confirmed in source

- Market uses a fixed HTTPS peer-origin allowlist, bounded JSON reads and schema/data validation for peer catalogue snapshots.
- Farm and Haul bridge actions fail closed when caller-origin context is absent or outside the exact Market allowlist.
- Farm and Haul sample reservations require Web Locks and reject stale inventory/fleet versions, changed prices, unsafe values and repeated idempotency keys.
- The Market network declares a buyer coordinator and a leaf matcher; only the buyer opts into CRUSE action context. The matcher has no tools and is explicitly instructed to return analytical text only.
- Market's guided demo labels local fixtures and local receipts as demonstration-only and does not represent them as real reservations.
- Published CSP, CORS, frame-ancestors, no-store and static asset cache rules have source-level preflight coverage.
- The pinned runtime is fetched by a fixed commit and checked against locked Git blob hashes during prebuild.

## Execution order

1. Fix source defects and add regression coverage (AUD-001 through AUD-004).
2. Correct contradictory operational records (AUD-005 and AUD-006).
3. Require all three Cloudflare preview builds to pass the same candidate commit.
4. Run Stage 1 and real-browser verification (AUD-007, AUD-008, AUD-011).
5. Do not describe the product as production-ready until AUD-009 and AUD-010 are closed with authoritative provider infrastructure.

## Verification boundary

The audit distinguishes source evidence, static test evidence, hosted build evidence and real runtime evidence. A successful Vite/Cloudflare build is necessary but does not prove legal routes render, actual LLM inference succeeds, the browser consent boundary works, remote actions commit correctly, or inventory is durable. Candidate corrections are not considered released until all three preview builds pass and the release is merged.
