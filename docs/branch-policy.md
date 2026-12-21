# Branch and release workflow

## Canonical branches

| Branch | Role | Rule |
|---|---|---|
| `perez` | Development/integration | All application, documentation and tooling commits are made here and pushed here first. |
| `main` | Release/production | Do not develop directly on this branch. It receives completed work by pull request from `perez`. |

Both branches were synchronised to the same commit on 21 December 2026. The current repository workflow is therefore: **commit and push to `perez` → pull request from `perez` into `main` → merge → fast-forward `perez` to the merged `main` head**.

## Standard work cycle

Start from the latest development branch:

```bash
git fetch origin
git switch perez
git pull --ff-only origin perez
```

Make changes, then run the release gates manually (GitHub Actions was removed because its quota was exhausted):

```bash
npm ci
npm audit --audit-level=high
npm run check:manifests
npm run check:agentic-sites
npm test
npm run build
```

Commit and push to the development branch:

```bash
git add .
git commit -m "type(scope): describe the change"
git push origin perez
```

Create and merge a pull request using a **merge commit** (not squash or rebase):

```bash
gh pr create --base main --head perez
gh pr merge --merge
```

Use a merge commit so the development branch's head remains an ancestor of the release branch. After GitHub confirms the PR is merged, synchronise both branches:

```bash
git fetch origin
git switch perez
git pull --ff-only origin perez
git merge --ff-only origin/main
git push origin perez
```

Check that the branch heads are identical:

```bash
git rev-parse origin/main
git rev-parse origin/perez
```

The two commands must print the same commit SHA. If they do not, stop and inspect the branch graph instead of force-pushing.

## Safety rules

- Never force-push either branch as routine maintenance.
- Do not commit directly to `main`; use the pull request path above.
- Do not squash or rebase the release PR if exact branch synchronisation is required.
- Record the tested commit SHA and the manual command results before merging.
- Do not treat a historical green GitHub Actions run as proof for newer commits.
- The documented process is not the same as enforced branch protection. Repository branch-protection settings must be enabled separately by a repository administrator if direct pushes to `main` must be blocked at the server.

