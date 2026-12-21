#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
AGENTIC_WEB_REPO="${AGENTIC_WEB_REPO:-https://github.com/cognizant-ai-labs/agentic-web.git}"
# Pin the public Stage 1 checker so a future upstream change cannot silently alter this run.
VALIDATOR_REF="${AGENTIC_WEB_VALIDATOR_REF:-59efd7299d35fc4b49153d3c8436178a2c523254}"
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
if ! command -v git >/dev/null 2>&1; then
  echo "Git is required to fetch the pinned official checker." >&2
  exit 1
fi
if ! command -v google-chrome >/dev/null 2>&1 && ! command -v chromium >/dev/null 2>&1 && ! command -v chromium-browser >/dev/null 2>&1 && [ -z "${CHROME:-}" ]; then
  echo "Chrome or Chromium 120+ is required for the Stage 1 browser/page check. Set CHROME to its executable path if needed." >&2
  exit 1
fi

if [ ! -d "$CHECKOUT/.git" ]; then
  if [ -e "$CHECKOUT" ]; then
    echo "The validator path exists but is not a Git checkout: $CHECKOUT" >&2
    echo "Remove that directory or set AGENTIC_WEB_CHECKOUT to a clean path." >&2
    exit 1
  fi
  mkdir -p "$(dirname "$CHECKOUT")"
  git clone --filter=blob:none --no-checkout "$AGENTIC_WEB_REPO" "$CHECKOUT"
fi
git -C "$CHECKOUT" fetch --depth 1 origin "$VALIDATOR_REF"
git -C "$CHECKOUT" checkout --detach FETCH_HEAD
CHECKER="$CHECKOUT/conformance/check_site.mjs"
if [ ! -f "$CHECKER" ]; then
  echo "Pinned official checker is missing: $CHECKER" >&2
  exit 1
fi

echo "Official checker commit: $VALIDATOR_REF"
echo "== Haysel Market: $MARKET_URL =="
node "$CHECKER" "$MARKET_URL"

echo "== Haysel Farm: $FARM_URL =="
node "$CHECKER" "$FARM_URL"
echo "== Haysel Farm CORS for Market: $MARKET_ORIGIN =="
node "$CHECKER" "$FARM_URL" --origin "$MARKET_ORIGIN"

echo "== Haysel Haul: $HAUL_URL =="
node "$CHECKER" "$HAUL_URL"
echo "== Haysel Haul CORS for Market: $MARKET_ORIGIN =="
node "$CHECKER" "$HAUL_URL" --origin "$MARKET_ORIGIN"
