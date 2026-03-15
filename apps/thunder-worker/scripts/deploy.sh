#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

if [[ "${CONFIRM_PROD_DEPLOY:-0}" != "1" ]]; then
  echo "Set CONFIRM_PROD_DEPLOY=1 before deploying the Thunder worker."
  exit 1
fi

opam exec -- dune build @deploy-prod
