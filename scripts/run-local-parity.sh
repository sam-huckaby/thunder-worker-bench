#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
JS_PORT="${JS_PORT:-8787}"
THUNDER_PORT="${THUNDER_PORT:-8788}"

cleanup() {
  if [[ -n "${JS_PID:-}" ]]; then kill "$JS_PID" >/dev/null 2>&1 || true; fi
  if [[ -n "${THUNDER_PID:-}" ]]; then kill "$THUNDER_PID" >/dev/null 2>&1 || true; fi
}
trap cleanup EXIT

(cd "$ROOT_DIR/apps/thunder-worker" && bash scripts/build.sh)

(cd "$ROOT_DIR/apps/js-worker" && corepack pnpm exec wrangler dev --ip 127.0.0.1 --port "$JS_PORT") >/tmp/js-worker-parity.log 2>&1 &
JS_PID=$!

(cd "$ROOT_DIR/apps/thunder-worker" && corepack pnpm exec wrangler dev --ip 127.0.0.1 --port "$THUNDER_PORT") >/tmp/thunder-worker-parity.log 2>&1 &
THUNDER_PID=$!

sleep 8

PARITY_JS_BASE_URL="http://127.0.0.1:${JS_PORT}" \
PARITY_THUNDER_BASE_URL="http://127.0.0.1:${THUNDER_PORT}" \
corepack pnpm --dir "$ROOT_DIR" parity
