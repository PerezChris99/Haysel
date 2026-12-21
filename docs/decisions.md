# Decisions

| ID | Decision | Reason |
|---|---|---|
| D-001 | Use three separate Vite roots, one per site. | Each site must build and publish independently. |
| D-002 | Shared code is presentation-only. | Prevents accidental cross-site business-logic coupling. |
| D-003 | Pin the official nsDeploy runtime by Git commit and Git blob SHA. | Reproducible vendor process without modifying upstream code. |
| D-004 | Use the judging-period MVP baseline and remain compatible with later runtime safeguards. | Avoids silently changing the contest's requirements while preserving stronger security. |
| D-005 | Static demo reservations are labelled as browser-local demonstration state. | Static localStorage cannot provide cross-user inventory locking or durable global idempotency. |
| D-006 | A distributed multi-origin deal is not described as atomic. | Static independent origins have no shared transaction coordinator. Unknown outcomes require reconciliation. |
| D-007 | Keep peer origins explicitly allowlisted and write access non-wildcard. | Minimizes cross-origin exposure. |
