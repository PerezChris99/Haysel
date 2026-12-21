# Problems and fixes

## Findings

| ID | Severity | Finding / root cause | Fix or evidence | Status |
|---|---|---|---|---|
| P-001 | P0 | Repository was initially empty; no application files or development branch existed. | Bootstrapped the repository, created `perez`, and added the three-site application foundation. | Fixed in source |
| P-002 | P0 for real transactions | Static browser-local sample state cannot provide globally shared inventory, durable reservations or atomic multi-site commit. | Demo receipts are explicitly labelled local-only; real transactions are blocked from being represented as production bookings. Durable owner APIs and reconciliation remain in backlog. | Constrained for hackathon demo; production blocker |
| P-003 | P1 | Peer-site CORS, bridge messaging and live owner-origin confirmations cannot be verified before public hosting. | Public artefacts include scoped CORS and peer allowlists; independent deployed browser checks remain required. | Open — deployment verification |
| P-004 | P1 | A real model/provider request cannot be proven without a visitor-owned provider setup. | BYOK runtime is integrated without publishing a provider key. | Open — live provider test |
| P-005 | P1 | Farm and Haul network JSON initially contained malformed closing braces. | Corrected both files and parsed all three published network JSON documents successfully using the GitHub-fetched contents. | Fixed in source |
| P-006 | P1 | Local package build and browser tests have not been executed in this environment. | Added a manifest checker, Node action tests and build scripts. | Open — local build and test run |

## Re-audit rule

Do not close a finding because code exists. Record the exact command and evidence after running it. P0/P1 findings that need a deployed origin remain open until their deployment gate is completed.
