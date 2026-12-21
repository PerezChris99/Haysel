# Conformance

## Required checks

Each deployed origin must be checked independently with the official Stage 1 validator:

```bash
node conformance/check_site.mjs https://haysel-market.pages.dev/
node conformance/check_site.mjs https://haysel-farm.pages.dev/
node conformance/check_site.mjs https://haysel-haul.pages.dev/
```

The validator requires Node.js 22+ and Chrome/Chromium. An Otari or other supported provider conformance key can optionally be supplied under the validator's documented `CONFORMANCE_*` environment variable to exercise a real model request.

The validator performs a page check and can execute site actions. Point it only at a test environment with sample data, never at a live inventory or production order service.

## Local checks

```bash
npm run check:manifests
npm run test
npm run build
```

These checks validate local source and static build outputs. They do not establish public CORS, HTTPS, origin reachability or remote browser behavior. Those claims require deployed checks from a different origin.

## Evidence

No conformance PASS is recorded until the official validator has been run against each deployed site. Attach the complete output and date to this file after hosting.
