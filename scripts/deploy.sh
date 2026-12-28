#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MODE="${1:---build-only}"
BRANCH="${CLOUDFLARE_PAGES_BRANCH:-perez}"

case "$MODE" in
  --build-only|--deploy) ;;
  *)
    echo "Usage: $0 [--build-only|--deploy]" >&2
    exit 2
    ;;
esac

cd "$ROOT"

if [ "$MODE" = "--deploy" ]; then
  CURRENT_BRANCH="$(git branch --show-current)"
  if [ -z "$CURRENT_BRANCH" ]; then
    echo "Cannot deploy from a detached HEAD. Check out the branch matching CLOUDFLARE_PAGES_BRANCH." >&2
    exit 1
  fi
  if [ "$CURRENT_BRANCH" != "$BRANCH" ]; then
    echo "Refusing to deploy branch label '$BRANCH' from checked-out branch '$CURRENT_BRANCH'." >&2
    echo "Check out '$BRANCH' or set CLOUDFLARE_PAGES_BRANCH to '$CURRENT_BRANCH'." >&2
    exit 1
  fi
fi

# GitHub Actions is disabled by policy. Install dependencies and run all release gates locally before upload.
npm ci --no-audit --no-fund
npm audit --audit-level=high
npm run check:manifests
npm run check:agentic-sites
npm test
npm run build

if [ "$MODE" != "--deploy" ]; then
  cat <<'EOF'
Build and local release gates passed. Nothing was uploaded.

To publish the preview from branch perez:
  export CLOUDFLARE_API_TOKEN="..."
  export CLOUDFLARE_ACCOUNT_ID="..."
  ./scripts/deploy.sh --deploy

To publish the release from branch main:
  git switch main
  export CLOUDFLARE_PAGES_BRANCH=main
  ./scripts/deploy.sh --deploy

The existing Cloudflare Pages projects must be created first:
  haysel-market
  haysel-farm
  haysel-haul

This script does not create Cloudflare projects, domains or DNS records.
EOF
  exit 0
fi

: "${CLOUDFLARE_API_TOKEN:?Set CLOUDFLARE_API_TOKEN in your shell; never commit it.}"
: "${CLOUDFLARE_ACCOUNT_ID:?Set CLOUDFLARE_ACCOUNT_ID in your shell.}"

for SITE in market farm haul; do
  PROJECT="haysel-$SITE"
  DIST="$ROOT/sites/$SITE/dist"
  if [ ! -d "$DIST" ]; then
    echo "Missing build output: $DIST" >&2
    exit 1
  fi
  echo "Publishing $PROJECT from checked-out branch $CURRENT_BRANCH"
  npx --yes wrangler pages deploy "$DIST" --project-name "$PROJECT" --branch "$BRANCH"
done
