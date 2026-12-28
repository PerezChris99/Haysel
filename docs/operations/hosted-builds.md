# Hosted build and release checks

## Current pipeline

Haysel uses three Git-connected Cloudflare Pages projects as its hosted build and publishing pipeline. Each project builds the relevant Vite application from the repository root and publishes its configured `dist` directory.

GitHub Actions workflow files were removed on 21 December 2026 after the account's Actions quota was exhausted. They are intentionally absent. Do not reintroduce GitHub Actions unless the repository owner explicitly requests it and quota is available.

## Latest verified production result

All three Cloudflare Pages production checks passed for main commit `2039194347984d4ded95656c7edc83a86a43262` on 28 December 2026: Market 18:42:18 UTC, Farm 18:42:56 UTC and Haul 18:43:23 UTC.

PR #25's corrected candidate `450b002d1a331449b584bf822f6d30dae6a3a742` passed all three preview builds; its merge commit `32c9d30fe1397c90bbd91656c7edc83a86a43262` passed all three production builds.

## Earlier recorded production result

All three Cloudflare Pages production checks completed successfully for commit **`ae296ec4c19f925de25ba03325d8910266fc446c`** on 28 December 2026.

| Cloudflare Pages project | Result | Recorded completion (UTC) |
|---|---|---:|
| `haysel` | Passed | 17:49:15 |
| `hayselfarm` | Passed | 17:49:44 |
| `hayselhaul` | Passed | 17:50:15 |

The configured build path includes the repository's manifest and agent-site preflights, Node test suite, site-specific Vite build and published-output integrity checks. The detailed project settings are in [Cloudflare Pages operations](deployment.md).

## Previous development candidate

All three Cloudflare Pages preview checks completed successfully for release PR #21 head **`7423e8d2d8eb2a94d28ef3cfb9ba51730a0345b2`** on 28 December 2026.

| Cloudflare Pages project | Result | Recorded completion (UTC) |
|---|---|---:|
| `haysel` | Passed | 17:47:32 |
| `hayselfarm` | Passed | 17:47:59 |
| `hayselhaul` | Passed | 17:48:23 |

The candidate scopes network action context to the buyer, keeps the internal matcher without tools or CRUSE context, and explicitly prohibits the matcher from emitting action proposals. It also includes Farm/Haul caller-origin hardening and idempotency regression coverage. The official Stage 1 checker and manual real-browser tests remain outstanding.

## What a green hosted build proves

A successful build confirms that the configured build command completed and the expected static output was accepted for publication. It is useful evidence that the commit can be built and deployed by the configured host.

It does **not** prove:
- the official Cognizant Stage 1 checker returns PASS;
- a visitor's live provider key successfully completes an inference request;
- the browser can complete the cross-origin peer workflow in every supported browser;
- provider-owned writes are durable, globally shared or atomic across independent sites;
- the fictional catalogue represents current real-world supply.

The official hosted conformance process is documented separately in [conformance.md](conformance.md). Build success and runtime/conformance evidence must not be conflated.
