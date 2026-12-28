# Hosted build and release checks

## Current pipeline

Haysel uses three Git-connected Cloudflare Pages projects as its hosted build and publishing pipeline. Each project builds the relevant Vite application from the repository root and publishes its configured `dist` directory.

GitHub Actions workflow files were removed on 21 December 2026 after the account's Actions quota was exhausted. They are intentionally absent. Do not reintroduce GitHub Actions unless the repository owner explicitly requests it and quota is available.

## Latest recorded production result

All three Cloudflare Pages production checks completed successfully for commit **`48abfc00b75b0653e40b1b00fbc1d057ac0c2c7e`** on 28 December 2026.

| Cloudflare Pages project | Result | Recorded completion (UTC) |
|---|---|---:|
| `hayselhaul` | Passed | 17:34:05 |
| `hayselfarm` | Passed | 17:34:36 |
| `haysel` | Passed | 17:35:03 |

The configured build path includes the repository's manifest and agent-site preflights, Node test suite, site-specific Vite build and published-output integrity checks. The detailed project settings are in [Cloudflare Pages operations](deployment.md).

## Latest development candidate

All three Cloudflare Pages preview checks completed successfully for PR #20 head **`c852aef85fe9e39523d72cefd0d3548ba88639dd`** on 28 December 2026.

| Cloudflare Pages project | Result | Recorded completion (UTC) |
|---|---|---:|
| `haysel` | Passed | 17:39:01 |
| `hayselfarm` | Passed | 17:39:26 |
| `hayselhaul` | Passed | 17:40:12 |

This candidate removes network-wide Market CRUSE activation and opts only the buyer front agent into the action-catalogue context. The internal specialist remains a leaf with no declared tools and does not receive CRUSE context. It also includes the internal Market matcher, action-bridge caller-origin hardening and idempotency regression tests. The official Stage 1 checker and manual real-browser tests remain outstanding.

## What a green hosted build proves

A successful build confirms that the configured build command completed and the expected static output was accepted for publication. It is useful evidence that the commit can be built and deployed by the configured host.

It does **not** prove:
- the official Cognizant Stage 1 checker returns PASS;
- a visitor's live provider key successfully completes an inference request;
- the browser can complete the cross-origin peer workflow in every supported browser;
- provider-owned writes are durable, globally shared or atomic across independent sites;
- the fictional catalogue represents current real-world supply.

The official hosted conformance process is documented separately in [conformance.md](conformance.md). Build success and runtime/conformance evidence must not be conflated.
