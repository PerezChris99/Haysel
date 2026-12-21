# Conformance and Stage 1 verification

Haysel targets the **MVP Profile 0.2** published at the start of the hackathon submission period. The pinned specification is dated 6 November 2026 and is preserved at the Cognizant AI Lab repository commit `d4905e671a572554a0a2bbe4c4b2351722995f6e`.

The project pins the reference Stage 1 checker to `59efd7299d35fc4b49153d3c8436178a2c523254` so the local procedure is reproducible. The checker is maintained by Cognizant AI Lab and may change upstream; update the pin only after reviewing the change against the hackathon's judging-period requirements.

## Before running

- Node.js 22 or newer.
- Git and Chrome/Chromium 120 or newer.
- The Market, Farm and Haul sites deployed on public HTTPS origins.
- The three URLs reachable from the machine running the checker.
- A clean browser/profile. The checker exercises site actions and some of them are writes, so never point it at a real inventory or dispatch system.

## Commands

Run the local preflight and test/build gates first:

```bash
npm ci
npm audit --audit-level=high
npm run check:manifests
npm run check:agentic-sites
npm test
npm run build
```

Then run the official checker against all three deployed sites:

```bash
HAYSEL_MARKET_URL=https://<market-host>/ \
HAYSEL_FARM_URL=https://<farm-host>/ \
HAYSEL_HAUL_URL=https://<haul-host>/ \
HAYSEL_MARKET_ORIGIN=https://<market-host> \
npm run check:conformance
```

The script downloads and checks out the pinned upstream checker. It runs the full single-site check for each origin and checks Farm and Haul publication headers from the Market origin. It requires Chrome/Chromium 120+. Set `CHROME` to the browser executable when it is not discoverable on PATH.

The checker reads the `CONFORMANCE_OPENAI_API_KEY` environment variable for its optional real model request when the manifest names OpenAI. Keep the key out of the repository and out of screenshots. Without it, the checker can still run its scripted page checks, but it will skip the real provider request. A skipped real request is not proof that the live LLM path works.

The Stage 1 checker may exercise mutating actions with generated arguments. Current Haysel action state is browser-local sample state, but use a clean browser profile and do not connect the checker to real business systems.

## Evidence status

A source-level manifest check is **not** a Stage 1 PASS. No public deployment or official hosted result has been verified in this execution. Record each site's full output and resolve every FAIL, DOWN, and material REVIEW before submission. Keep reports and browser evidence out of the public repository if they contain operational details.

The user-facing live agent must also be tested with a visitor-selected provider profile and actual browser requests. Confirm:
- the model responds and calls the correct internal website action;
- Market asks before loading Farm and Haul networks;
- only the intended peer URLs are contacted;
- the visitor's key stays with the Market browser router and is not sent to peers;
- peer actions execute on their owning sites and require their own confirmations;
- a declined or unknown write is never described as successful or automatically retried.

The current sample inventory and fleet data are fixtures, and browser-local reservation receipts are not durable or shared between visitors. This is a hackathon demonstration, not a production shipment-booking service.
