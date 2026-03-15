#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
THUNDER_BASE_URL="${THUNDER_BASE_URL:-${1:-}}"
JS_BASE_URL="${JS_BASE_URL:-${2:-}}"
BENCH_CONCURRENCY="${BENCH_CONCURRENCY:-1}"
BENCH_DURATION="${BENCH_DURATION:-2}"
BENCH_WARMUP="${BENCH_WARMUP:-0}"
BENCH_ROUNDS="${BENCH_ROUNDS:-2}"
MAX_REQUESTS_TOTAL="${MAX_REQUESTS_TOTAL:-50000}"
TARGET_REQUESTS_PER_IMPLEMENTATION_SCENARIO="${TARGET_REQUESTS_PER_IMPLEMENTATION_SCENARIO:-}"

if [[ -z "$THUNDER_BASE_URL" || -z "$JS_BASE_URL" ]]; then
  echo "Usage: THUNDER_BASE_URL=<url> JS_BASE_URL=<url> bash scripts/run-remote-bench.sh"
  exit 1
fi

PARITY_THUNDER_BASE_URL="$THUNDER_BASE_URL" \
PARITY_JS_BASE_URL="$JS_BASE_URL" \
corepack pnpm --dir "$ROOT_DIR" parity

corepack pnpm --dir "$ROOT_DIR" --filter @bench/bench-runner build

EXTRA_BENCH_ARGS=()
if [[ -n "$TARGET_REQUESTS_PER_IMPLEMENTATION_SCENARIO" ]]; then
  EXTRA_BENCH_ARGS+=(--target-requests-per-implementation-scenario "$TARGET_REQUESTS_PER_IMPLEMENTATION_SCENARIO")
fi

THUNDER_BASE_URL="$THUNDER_BASE_URL" \
JS_BASE_URL="$JS_BASE_URL" \
corepack pnpm --dir "$ROOT_DIR" --filter @bench/bench-runner bench -- --scenario all --concurrency "$BENCH_CONCURRENCY" --duration "$BENCH_DURATION" --warmup "$BENCH_WARMUP" --rounds "$BENCH_ROUNDS" --max-requests-total "$MAX_REQUESTS_TOTAL" --parity-verified true "${EXTRA_BENCH_ARGS[@]}"
