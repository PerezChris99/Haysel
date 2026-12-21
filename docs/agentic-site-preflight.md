# Reusable local agent-site preflight

Haysel includes a small, dependency-free Node.js utility for developers publishing an Open Agentic Web site. It is shared as a reusable community tool alongside the Haysel project.

## Usage

From the repository root:

```bash
node scripts/check-agentic-site.mjs sites/market/public
node scripts/check-agentic-site.mjs sites/farm/public
node scripts/check-agentic-site.mjs sites/haul/public
npm run check:agentic-sites
```

The utility checks:
- `agent-manifest.json` exists and declares an MVP 0.2 network;
- each local network definition path stays inside the supplied site directory;
- every local JSON network file parses, declares a tools array, includes its front agent and has a positive `max_steps`;
- `links.json` parses, has version 1 and contains URL/path string bindings.

The script uses only Node.js built-ins. It can be copied into another static agentic website repository and adapted to its deployment layout.

## Limitations

This is a local preflight, not a standards certification or replacement for the official Stage 1 checker. It cannot prove a public site is reachable over HTTPS, that a hosting provider serves the correct CORS/CSP headers, that the browser runtime executes, that a model provider accepts a key, or that peer discovery and user consent work end to end. Run the official Cognizant checker against the deployed public URL before submission.

Its automated tests are in `tests/agentic-site-checker.test.mjs`. They run as part of `npm test`.
