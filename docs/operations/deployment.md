# Cloudflare Pages operations

Haysel is live as three independent, Git-connected Cloudflare Pages projects. This document records the current project configuration and the settings needed to maintain or recreate the deployments.

## Production sites

| Project | Site | Production URL | Build output |
|---|---|---|---|
| `haysel` | Market | [https://haysel.pages.dev](https://haysel.pages.dev/) | `sites/market/dist` |
| `hayselfarm` | Farm | [https://hayselfarm.pages.dev](https://hayselfarm.pages.dev/) | `sites/farm/dist` |
| `hayselhaul` | Haul | [https://hayselhaul.pages.dev](https://hayselhaul.pages.dev/) | `sites/haul/dist` |

**Current verified production application source:** PR #25 merged as `32c9d30fe1397c90bbd91656c7edc83a86a43262`; all three Cloudflare Pages production checks passed. Latest main head `2039194347984d4ded95656c7edc83a86a43262` also passed all three production checks. This includes the legal-route corrections and shared browser-agent lifecycle cleanup.

**Corrected application candidate:** PR #25 head `450b002d1a331449b584bf822f6d30dae6a3a742` passed all three Cloudflare Pages preview builds. Its merge commit `32c9d30fe1397c90bbd91656c7edc83a86a43262` passed all three production checks. See [hosted build status](hosted-builds.md).

## Shared project settings

| Setting | Value |
|---|---|
| Git repository | `PerezChris99/Haysel` |
| Production branch | `main` |
| Preview branch | `perez` |
| Root directory | Repository root (leave blank) |
| Framework preset | None |
| Node.js | `22.23.4` |
| `NODE_VERSION` | `22.23.4` |
| `SKIP_DEPENDENCY_INSTALL` | `1` |
| Build system | Cloudflare Pages build system V2 or V3 |
| Build watch paths | Unset |

Use **Cloudflare Pages**, not a Workers Builds project. The three apps are static Vite applications; the project publishes the configured `dist` directory after its build command succeeds. Keep Git integration as the source. The repository root must remain the build root because the npm workspaces, shared source, lockfile and build scripts live there.

## Per-project build configuration

Each Pages project runs the shared dependency audit, manifest validation, site preflight and test suite, then builds its own site and checks its output.

| Project | Build command | Output directory |
|---|---|---|
| Market | `npm ci --no-audit --no-fund && npm audit --audit-level=high && npm run check:manifests && npm run check:agentic-sites && npm test && npm run build:market && npm run check:build-output:market` | `sites/market/dist` |
| Farm | `npm ci --no-audit --no-fund && npm audit --audit-level=high && npm run check:manifests && npm run check:agentic-sites && npm test && npm run build:farm && npm run check:build-output:farm` | `sites/farm/dist` |
| Haul | `npm ci --no-audit --no-fund && npm audit --audit-level=high && npm run check:manifests && npm run check:agentic-sites && npm test && npm run build:haul && npm run check:build-output:haul` | `sites/haul/dist` |

The root `.nvmrc` also pins Node.js to `22.23.4`. The explicit `NODE_VERSION` variable keeps the Cloudflare setting aligned. `SKIP_DEPENDENCY_INSTALL=1` prevents a second automatic install before the build command, which already runs `npm ci`.

## Deployment flow

1. Push the integrated change to `perez`.
2. Cloudflare creates a preview deployment for each connected project.
3. Confirm that **all three previews correspond to the same commit** and complete successfully.
4. Merge the pull request into `main`.
5. Cloudflare publishes the three production sites from `main`.
6. Fast-forward `perez` to the new `main` head so the branches remain synchronised.

The branch process is documented in [release workflow](release-workflow.md).

## Canonical origins and peer trust

Use only these stable production origins for peer discovery and owner-origin action bridges:

- Market: `https://haysel.pages.dev`
- Farm: `https://hayselfarm.pages.dev`
- Haul: `https://hayselhaul.pages.dev`

Farm and Haul allow the canonical Market production origin and the stable `perez` preview origin `https://perez.haysel.pages.dev` for controlled preview testing. Do not use deployment-specific preview aliases as canonical peer origins; the origin allowlists intentionally reject them.

## Operational notes

- Do not switch a Git-connected Pages project to Direct Upload; use Git integration to preserve the repository-based release flow.
- Do not put `npx wrangler deploy` in a Pages build configuration. That command deploys a Worker, not these static Pages outputs.
- Do not commit API keys, Cloudflare tokens, GitHub tokens or account credentials.
- The sites publish a deployment version and check for updates in already-open tabs. HTML, the refresh watcher and version endpoint use `Cache-Control: no-store`; hashed Vite assets are immutable.
- A Pages deployment proves that static output was built and published. It is not a substitute for real-browser peer testing or the official Stage 1 checker.

For competition evidence, use the separate [Stage 1 conformance procedure](conformance.md).
