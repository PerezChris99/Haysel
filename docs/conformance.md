# Conformance

Haysel uses the Cognizant Open Agentic Web Stage 1 reference conformance checker. Each deployed origin must be independently checked. The script also repeats the Farm and Haul file checks with the Market origin so cross-origin publication headers are evaluated for the real peer caller.

## Before running

- Node.js 22 or newer.
- Chrome or Chromium for the browser/page check.
- The three sites deployed over HTTPS.
- The Market, Farm and Haul project URLs reachable from the machine running the checker.

The checker can call site actions while exercising the browser. Haysel's current action state is browser-local demonstration data, but run the checker against a clean test browser/profile and never connect these actions to real stock or dispatch systems.

## Commands

From the repository root:

```bash
npm run check:manifests
npm test
npm run build
npm run check:conformance
```

The conformance script clones the official reference repository into `.cache/agentic-web` if it is not already present. Override `HAYSEL_MARKET_URL`, `HAYSEL_FARM_URL`, `HAYSEL_HAUL_URL` or `HAYSEL_MARKET_ORIGIN` when the deployed project URLs differ from the intended Pages names.

## Evidence status

No deployed conformance result is recorded yet. A source-level manifest check is not a conformance PASS. Paste the full validator output for all three sites here only after the deployed HTTPS pages have been checked. Record a separate P0/P1 finding for every FAIL and fix it before recording a PASS.

The Market live path also needs a real browser test with the visitor's own provider setup. The guided demo is deliberately keyless and can fall back to a labelled local snapshot; that fallback does not prove peer-origin connectivity.
