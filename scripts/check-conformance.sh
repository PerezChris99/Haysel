#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
AGENTIC_WEB_REPO="${AGENTIC_WEB_REPO:-https://github.com/cognizant-ai-labs/agentic-web.git}"
CHECKOUT="${AGENTIC_WEB_CHECKOUT:-${ROOT}/.cache/agentic-web}"
MARKET_URL="${HAYSEL_MARKET_URL:-https://haysel-market.pages.dev/}"
FARM_URL="${HAYSEL_FARM_URL:-https://haysel-farm.pages.dev/}"
HAUL_URL="${HAYSEL_HAUL_URL:-https://haysel-haul.pages.dev/}"
MARKET_ORIGIN="${HAYSEL_MARKET_ORIGIN:-https://haysel-market.pages.dev}"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 22+ is required." >&2
  exit 1
fi
NODE_MAJOR="$(node -p 'Number(process.versions.node.split(".")[0])')"
if [ "$NODE_MAJOR" -lt 22 ]; then
  echo "Node.js 22+ is required; found $(node --version)." >&2
  exit 1
fi

if [ ! -f "$CHECKOUT/conformance/check_site.mjs" ]; then
  mkdir -p "$(dirname "$CHECKOUT")"
  git clone --depth 1 "$AGENTIC_WEB_REPO" "$CHECKOUT"
fi

echo "== Haysel Market: $MARKET_URL =="
node "$CHECKOUT/conformance/check_site.mjs" "$MARKET_URL"

echo "== Haysel Farm: $FARM_URL =="
node "$CHECKOUT/conformance/check_site.mjs" "$FARM_URL"
echo "== Haysel Farm CORS for Market: $MARKET_ORIGIN =="
node "$CHECKOUT/conformance/check_site.mjs" "$FARM_URL" --origin "$MARKET_ORIGIN"

echo "== Haysel Haul: $HAUL_URL =="
node "$CHECKOUT/conformance/check_site.mjs" "$HAUL_URL"
echo "== Haysel Haul CORS for Market: $MARKET_ORIGIN =="
node "$CHECKOUT/conformance/check_site.mjs" "$HAUL_URL" --origin "$MARKET_ORIGIN"
