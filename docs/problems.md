# Problems and fixes

## Findings

| ID | Severity | Finding / root cause | Fix or evidence | Status |
|---|---|---|---|---|
| P-001 | P0 at project start | Repository was initially empty; no application files or development branch existed. | Bootstrapped the root, created the development branch and committed the three-site application foundation. | Fixed in source |
| P-002 | P0 for real transactions | Browser-local static sample state cannot provide globally shared inventory, durable reservations or an atomic multi-site commit. | Sample reservations are explicitly labelled browser-local; the live action model refuses stale versions, checks prices and uses requestId idempotency, but does not claim multi-user production guarantees. | Open production blocker |
| P-003 | P1 | Cross-origin manifest reads, bridge frames, CORS and owner-origin write confirmation require live HTTPS origins. | Published peer allowlists, CORS for public artifacts, CSP frame policies and distinct bridge action modules. | Open — deployed browser verification |
| P-004 | P1 | A genuine LLM response cannot be verified without a visitor-owned provider profile/key. | BYOK is wired through the official browser runtime; no provider key is committed. | Open — live provider verification |
| P-005 | P1 at first audit | Farm and Haul network definitions contained malformed JSON. | Corrected both files; source-level JSON checks and network/action consistency checks are included in the repository audit script. | Fixed in source |
| P-006 | P1 | Lighthouse, official browser conformance and real cross-origin browser checks have not yet been run against the three deployed HTTPS sites. | GitHub Actions run #19 (ID `50816440202`) previously verified `npm ci`, dependency audit, manifest checks, all 29 tests, all three production builds and post-build artifact/gzip-budget checks at commit `42152430e09c19eb92a741fa6a659d11087385de`. The workflow was subsequently removed because the account Actions quota was exhausted. These historical results do not replace manual checks on newer commits or hosted conformance. | Historical local CI PASS; manual verification required; hosted verification open |
| P-007 | P1 at hosting audit | Static deep links to React Router routes and published network URLs need a host fallback to the SPA entry point. | Added `_redirects` with `/* /index.html 200` to all three public roots and made the manifest checker require it. | Fixed in source |
| P-008 | P1 at runtime audit | Reusing bridge-availability action definitions for the local site agent hides those actions from the owner-local catalog. | Separate `registerActions` and `registerBridgeActions` exports share the same business functions; bridge modules use only the explicitly shared catalog. | Fixed in source |
| P-009 | P1 at runtime audit | `X-Frame-Options: DENY` on Farm/Haul would block Market from loading the official remote read bridge. | Farm/Haul omit that legacy header and restrict `frame-ancestors` to the exact Market origin. Market retains DENY because it shares no peer actions. | Fixed in source |
| P-010 | P1 | Initial deployment execution was not connected to the three Cloudflare Pages projects. | The Git-connected Pages projects now build and publish from `main`; all three production checks succeeded on release `d778818` on 21 December 2026. New preview checks are required for every release candidate. | Deployment setup closed; hosted browser/conformance verification remains tracked by P-003/P-006 |



## Submission-readiness audit findings

| ID | Severity | Finding / root cause | Fix or evidence | Status |
|---|---|---|---|---|
| P-020 | P1 | Hash navigation could run before React had mounted the client-rendered section target, making navbar and CTA links appear inactive after a page load. | Route hash handling now waits for the React commit and scrolls the target into view; regression coverage added for the render timing. | Fixed in PR #14 candidate; browser preview verification pending |
| P-021 | P1 | Farm/Haul peer allowlists and the shared footer retained a retired deployment-specific Market hostname. | Replaced it with the stable `perez` preview host or canonical production host as appropriate; regression assertions cover both manifests and footer. | Fixed in PR #14 candidate; build verification pending |
| P-022 | P1 | The official conformance runner defaulted to obsolete Cloudflare hostnames, risking checks against the wrong origins. | Defaults now target `haysel.pages.dev`, `hayselfarm.pages.dev`, `hayselhaul.pages.dev` and the canonical Market origin; tests guard these values. | Fixed in PR #14 candidate; build verification pending |
| P-023 | P1 | The pinned runtime offered Anthropic in its BYOK settings UI, but the sites' CSP did not allow `api.anthropic.com`. | Added the advertised provider origin to CSP on all three sites and a regression test for every BYOK provider origin. | Fixed in PR #14 candidate; build verification pending |
| P-024 | P2 | The runtime persists BYOK profiles in browser storage; the former site copy did not clearly state that these values are not encrypted by Haysel. | Updated privacy/cookie text, security notes and agent-panel copy with storage and trusted-device guidance. | Documented in PR #14 candidate; build verification pending |

## CI quota decision

GitHub Actions workflows were intentionally removed on 21 December 2026 after the account's Actions quota was exhausted. This is documented in [the CI policy](ci-policy.md). Local audit, manifest, test and build commands remain available and are required before a release. No new commit should be described as CI-verified unless a workflow is explicitly restored and completes successfully.

## Re-audit rule

Do not close a finding because code exists. Record the exact command and evidence after running it. P0/P1 findings that need a deployed origin remain open until their deployment gate is completed.

| P-011 | P1 at first build | Vite 8's Rolldown bundler rejects the previous Rollup `output.manualChunks` object configuration. | Removed the unnecessary manual chunk override from all three Vite apps. The successful GitHub Actions run `50812518742` built all three sites. | Fixed and verified |

| P-012 | P1 at first build | Vite 8 treated the public runtime URL as a bundle import and LegalPages contained an extra closing brace. | Public runtime loading now uses a Vite-ignored absolute runtime path, and LegalPages JSX was rewritten. The successful GitHub Actions run `50812518742` built all three sites. | Fixed and verified |

| P-013 | P2 at CI audit | The first workflow used actions/checkout@v4 and setup-node@v4, which produced Node 20 deprecation warnings on GitHub's Node 24 runner. | Updated to Node 24-compatible action releases pinned to verified commit SHAs. Successful run `50812902399` completed with no Node 20 action deprecation warnings. | Fixed and verified |

| P-014 | P1 | The initial workspace dependency graph had no committed npm lockfile, so semver ranges could resolve differently between installations. | Generated and committed the npm v3 lockfile (81,923 bytes). The workflow uses `npm ci`, verifies lockfile workspace consistency, and passed `npm audit --audit-level=high` in run `50816146852`. | Fixed and verified |

| P-015 | P2 | The keyless guided demo previously fell back to local fixtures for any peer error, potentially masking malformed data or rejected requests. | Fallback is restricted to explicit peer-unavailable conditions (network errors, request timeout, 404 and selected server errors). Malformed data, externally cancelled requests and other 4xx responses stay visible as errors. The follow-up tests passed in CI run `50814752949`. | Fixed and verified |

| P-016 | P1 for browser-local demo writes | The previous Web Locks fallback executed reservations without cross-context serialization when the browser lacked the Lock API. | Farm and Haul now return `LOCKING_UNAVAILABLE` without mutating state when Web Locks are absent. New tests cover unsupported browsers and two simultaneous requests racing on the same version. | Fixed and verified in CI run `50816146852` |
| P-017 | P2 for monetary correctness | A valid-looking positive quantity and unit price could multiply into an unsafe JavaScript integer, corrupting a displayed/recorded UGX total. | Peer matching checks the calculated produce cost and combined total with `Number.isSafeInteger`; Farm rejects unsafe produce costs before stock mutation; Haul checks stored trip prices; Market independently validates safe arithmetic. | Fixed and verified in CI run `50816146852` |

| P-018 | P1 for live agent setup | The initial static manifests pointed directly to hosted Otari, which the official provider documentation says blocks browser calls. The network model IDs also did not match the intended default provider. | Changed the default router to browser-callable OpenAI-compatible API, aligned all three network models to `gpt-4.1-mini`, expanded each app CSP for approved browser-capable providers, and added source-level assertions to the manifest checker. A real model call still needs a valid visitor key and browser verification. | Source correction implemented; live inference test open |
| P-019 | P2 for submission verification | The local manifest checker still required the deleted GitHub Actions workflow, and its SPA redirect assertion split on a literal backslash-n rather than real lines. | Removed the workflow-presence dependency, asserted the workflow remains absent under the quota policy, and corrected redirect parsing to split on actual newline boundaries. | Source correction implemented; run local checks manually |
