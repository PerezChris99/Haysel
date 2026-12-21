# Backlog

Only optional improvements or requirements that cannot be truthfully completed in the static hackathon profile belong here. Each item has a re-entry condition.

| ID | Priority | Deferred item | Why deferred | Re-entry condition |
|---|---|---|---|---|
| B-001 | P2 | Optional FastAPI/PostgreSQL admin console for data seeding and operational visibility. | Not required for the static three-site hackathon submission and would introduce a backend that the guided demo does not depend on. | Build only if judges or operators need a trusted inventory control plane, audit UI or persistent transaction reconciliation. |
| B-002 | P2 | Full Swahili locale. | English is complete; partial translation would create inconsistent user-facing content. | Re-enter when all pages, validation messages, action dialogs, legal copy and accessibility labels can be translated and reviewed together. |
| B-003 | P2 | Replace or supplement the original local SVG illustrations with locally stored agricultural/transport photographs. | The current committed visual assets are lightweight original SVGs and avoid hotlinked assets; photo assets need licensing and visual review. | Re-enter when licensed Unsplash/Pexels choices are selected and checked for crop, compression, attribution and contrast. |
| B-004 | P2 | Expanded sample catalogue and multi-region routes. | Current inventory is a small judge-focused fixture set that demonstrates one complete route match. | Re-enter when the demo scenario and route tests are extended to cover unavailable stock, partial quantities, date mismatches and alternative destinations. |

Do not treat B-001 as a substitute for the production inventory backend. A production multi-user transaction service is an explicit architecture requirement outside this static demo and remains a production blocker in `docs/problems.md`.
