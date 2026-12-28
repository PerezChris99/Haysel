# Decisions

| ID | Decision | Reason |
|---|---|---|
| D-001 | Use three separate Vite roots, one per site. | Each site must build and publish independently. |
| D-002 | Shared code is presentation-only. | Prevents accidental cross-site business-logic coupling. |
| D-003 | Pin the official nsDeploy runtime by Git commit and Git blob SHA. | Reproducible vendor process without modifying upstream runtime files. |
| D-004 | Use the judging-period MVP baseline and remain compatible with later runtime safeguards. | Avoids silently changing the contest's requirements while preserving stronger security. |
| D-005 | Static demo reservations are labelled as browser-local demonstration state. | Static localStorage cannot provide cross-user inventory locking or durable global idempotency. |
| D-006 | A distributed multi-origin deal is not described as atomic. | Static independent origins have no shared transaction coordinator. Partial and unknown outcomes must be reconciled. |
| D-007 | Keep peer origins explicitly allowlisted and write access non-wildcard. | Minimizes cross-origin exposure. |
| D-008 | The keyless demo reads published Farm and Haul catalogue snapshots and falls back only when a peer is unavailable. | It never substitutes local fixtures for malformed, rejected or otherwise invalid peer data. The UI clearly identifies published snapshots versus the local fallback; neither is a real-time inventory guarantee. |
| D-009 | Farm and Haul bridge framing is restricted to the Market origin by CSP. | The official remote-action bridge needs a trusted caller origin to read peer actions; other origins remain excluded. |
| D-010 | Site action handlers use the runtime `requestId`, compare argument fingerprints and recheck current inventory versions and prices. | Prevents duplicate writes within the owner-origin demo state and refuses stale proposals. Production handlers must also enforce durable idempotency and concurrency in their authoritative service. |
| D-011 | Swahili is not shipped in this version. | An incomplete translation would be misleading; English is the only complete locale. |

| D-012 | Farm and Haul omit the legacy X-Frame-Options header and rely on CSP frame-ancestors restricted to the Market origin. | The official nsDeploy peer-action bridge loads a remote read bridge in a hidden iframe; X-Frame-Options DENY would block it. Market retains DENY because it does not share peer actions. |

| D-013 | Root site actions and peer bridge actions use separate registration exports over shared business functions. | A local agent must see its owner-local tools; remote agents only see actions explicitly marked bridge with exact caller origins. Re-exporting the bridge catalog as the local catalog hides local actions from the owner agent. |

| D-014 | Each static site publishes a catch-all `_redirects` rule to `/index.html` with status 200. | React Router owns legal routes and the network URL page, so direct loads and browser refreshes must reach the SPA shell. The client renders its own NotFound route for unknown paths. |

| D-015 | (Superseded by D-026) Keep a minimal GitHub Actions verification workflow on `perez` and `main`. | This was the intended design before the account Actions quota was exhausted and the workflow files were removed on 21 December 2026. |

| D-016 | Use Vite/Rolldown default code splitting instead of legacy Rollup `manualChunks`. | The apps do not require custom chunk groups; avoiding unnecessary bundler overrides keeps the build compatible with current Vite. |

| D-017 | Load the published browser runtime by a Vite-ignored absolute URL from `/runtime/index.js`. | Runtime files are copied as public assets during prebuild; they are not application modules and must not be bundled by Vite. |

| D-018 | Commit the npm workspace lockfile and use `npm ci` in CI. | A reproducible dependency tree must not be regenerated from semver ranges on every validation run. |
| D-019 | (Superseded by D-026) Pin GitHub Actions dependencies to full commit SHAs. | Historical workflow-hardening decision; no GitHub Actions workflow is currently published. |

| D-020 | Remove the one-time lockfile bootstrap logic after the generated lockfile has been committed. | The regular verification workflow should remain read-only and consume the committed lockfile. |

| D-021 | Hosted verification is read-only and requires the committed npm lockfile. | The initial lockfile bootstrap is complete; Cloudflare Pages builds use `npm ci` against the committed lockfile without modifying repository contents. |
| D-022 | Run `npm audit --audit-level=high` in the hosted build pipeline. | High and critical advisory findings must be visible before release; the three Cloudflare Pages build commands run the audit rather than a removed GitHub Actions workflow. |

| D-023 | Add a post-build integrity check with gzip budgets for each static site. | Source-level checks cannot prove the correct runtime, bridge and static files were copied into the production bundles. Check actual dist artefacts and keep browser assets within measured size limits. |

| D-024 | Farm and Haul sample reservations require the browser Web Locks API; otherwise writes fail closed. | The localStorage demo needs cross-context serialization for its local concurrency tests. It must not silently run without a lock and imply safe reservation behavior. |
| D-025 | Quantities use 0.001-tonne increments and all UGX totals must remain safe integers. | Keeps Farm, Haul and Market contracts consistent and avoids precision loss in monetary calculations. |

| D-026 | Use the three Git-connected Cloudflare Pages projects as the hosted build and publication pipeline; keep GitHub Actions workflows absent while the account quota is exhausted. | The previous Actions workflows were removed on 21 December 2026. Cloudflare Pages now performs dependency installation/audit, static preflights, Node tests, each site's Vite build and output integrity checks. Reintroduce Actions only when explicitly requested and quota is available. |
