#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

export CLOUDFLARE_ACCOUNT_ID="${CLOUDFLARE_ACCOUNT_ID:-}"

corepack pnpm --dir "$ROOT_DIR" --filter @bench/js-worker deploy

if [[ "${CONFIRM_PROD_DEPLOY:-0}" != "1" ]]; then
  echo "Set CONFIRM_PROD_DEPLOY=1 before deploying the Thunder worker."
  exit 1
fi

(cd "$ROOT_DIR/apps/thunder-worker" && opam exec -- dune build @deploy-prod)
