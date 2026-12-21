# Known limitations and engineering register

This page separates verified repository/deployment state from behavior that still needs runtime evidence or additional product infrastructure.

## Current release evidence

- **Production build/deploy:** all three Cloudflare Pages checks passed for commit `10222fd35c75f47a4ada476bf3689437c10729f0` on 21 December 2026.
- **Source and build checks:** the configured hosted builds execute the manifest/site preflights, repository tests, relevant Vite build and output-integrity checks.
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

## Important product boundary

A browser-local demo reservation is not a real reservation. It is not shared with another visitor, does not represent authoritative stock, does not provide a durable audit ledger and cannot guarantee atomic success across Farm and Haul. Never describe sample fixtures or local receipts as real commerce.

## Build pipeline note

GitHub Actions workflows were removed on 21 December 2026 after the account Actions quota was exhausted. The repository's configured Cloudflare Pages projects now provide the hosted build and publishing checks. See [hosted build and release checks](../operations/hosted-builds.md).

Do not close an open runtime item solely because the relevant source code exists. Close it when the corresponding hosted/browser evidence or infrastructure is available.
