#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"
rm -rf dist/worker worker_runtime/generated_wasm_assets.mjs
opam exec -- dune build @worker-build
mkdir -p dist/worker
cp -R _build/default/dist/worker/. dist/worker/
cp _build/default/worker_runtime/generated_wasm_assets.mjs worker_runtime/generated_wasm_assets.mjs
