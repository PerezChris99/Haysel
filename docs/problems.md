# Problems and fixes

## Open findings

| ID | Severity | Finding | Status |
|---|---|---|---|
| P-001 | P0 | Repository was empty; no application or development branch existed. | Bootstrap committed; application implementation in progress. |
| P-002 | P0 | Static peer write actions cannot guarantee global inventory correctness. | Disclosed and constrained to browser-local demo state; production owner APIs remain required. |
| P-003 | P1 | Public origins are not yet deployed, so cross-origin CORS and conformance cannot be verified. | Pending deployment. |
| P-004 | P1 | Real provider inference cannot be verified without a visitor/provider key. | BYOK path is designed; live provider check pending. |

## Recording format

For every new finding add: ID, severity, root cause, fix, verification command/evidence and re-audit result. Do not close a finding without evidence.
