#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MODE="${1:---build-only}"
BRANCH="${CLOUDFLARE_PAGES_BRANCH:-perez}"

# Build and verify all three static bundles before any upload.
cd "$ROOT"
npm test
npm run build

if [ "$MODE" != "--deploy" ]; then
  cat <<'EOF'
Build finished. Nothing was uploaded.
To publish preview builds to existing Cloudflare Pages projects, set
CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID, create the projects
haysel-market, haysel-farm and haysel-haul, then run:
  ./scripts/deploy.sh --deploy

The default branch is perez (preview). Use CLOUDFLARE_PAGES_BRANCH to
select another branch. This script does not create Cloudflare projects.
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
  echo "Publishing $PROJECT from branch $BRANCH"
  npx --yes wrangler pages deploy "$DIST" --project-name "$PROJECT" --branch "$BRANCH"
done
