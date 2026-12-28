# Branch and release workflow

## Branch roles

| Branch | Purpose | Rule |
|---|---|---|
| `perez` | Development and integration | Changes are assembled here first; Cloudflare uses it for preview deployments. |
| `main` | Production | Receives completed work through a pull request and triggers production Pages deployments. |

The branches are expected to point to the same commit after a release.

## Release sequence

1. Update `perez` with the intended application, documentation or tooling changes.
2. Open a pull request from `perez` into `main`.
3. Review the pull request and wait for the three Cloudflare Pages preview checks to complete against the same PR head commit.
4. Merge with a merge commit so `perez` remains an ancestor of `main`.
5. Fast-forward `perez` to the merged `main` head.
6. Confirm the two branch references resolve to the same commit.

GitHub Actions workflows are intentionally absent. Cloudflare Pages is the hosted build and deployment gate; see [hosted build checks](hosted-builds.md).

## Safety rules

- Do not force-push either canonical branch as routine maintenance.
- Do not commit directly to `main`; use a pull request.
- Do not merge while any of the three preview builds is missing or failing.
- Do not treat a successful static build as proof of Stage 1 conformance or end-to-end browser behavior.
- Do not describe historical workflow results as checks on the current commit.
- Branch protection is a separate repository setting; this document does not claim that GitHub enforces these rules automatically.
