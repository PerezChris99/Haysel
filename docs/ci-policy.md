# CI and manual verification policy

## Why GitHub Actions workflows were removed

All repository GitHub Actions workflow files were intentionally removed on 21 December 2026 because the account's Actions quota was exhausted. Automated GitHub-hosted runs are not required for the project; the same lint-free manifest, test, dependency-audit and build gates are executable locally.

This is a quota-management decision, not a claim that verification is unnecessary.

- Pushes and pull requests do not trigger repository CI.
- A green GitHub Actions status from an older commit is historical evidence only.
- Every release candidate still requires manual verification.
- Do not recreate GitHub Actions workflows unless the repository owner explicitly requests it and Actions quota is available.

## Manual verification

Use Node.js 22.12+ and npm 10+ from a clean checkout:

```bash
npm ci
npm audit --audit-level=high
npm run check:manifests
npm run check:agentic-sites
npm test
npm run build
```

For the public submission, also run `npm run check:conformance` after all three sites are deployed over HTTPS. It uses the official Cognizant checker pinned in [the conformance procedure](conformance.md).

## Release evidence

For every release candidate, record the commit SHA, Node and npm versions, dependency audit, local manifest/site preflight, unit-test count, all three build results and the official hosted conformance outputs. Also capture browser tests for actual inference, peer consent, delegation, owner-origin writes, and failure handling.

The last recorded green GitHub Actions run was run #19 (ID `50816440202`) against commit `42152430e09c19eb92a741fa6a659d11087385de`. That run completed the dependency audit, 29/29 tests, all three production builds and post-build artifact/gzip checks. It predates the workflow removal and later changes; it is not evidence for the current source state.
