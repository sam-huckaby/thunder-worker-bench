#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SOURCE_DIR="${1:-}"

if [[ -z "$SOURCE_DIR" ]]; then
  echo "Usage: bash scripts/collect-results.sh <source-report-dir>"
  echo "Example: bash scripts/collect-results.sh /tmp/bench-output"
  exit 1
fi

if [[ ! -d "$SOURCE_DIR" ]]; then
  echo "Source directory does not exist: $SOURCE_DIR"
  exit 1
fi

STAMP="$(date -u +%Y-%m-%d/%Y-%m-%dT%H-%M-%SZ)"
DEST_DIR="$ROOT_DIR/results/$STAMP"
mkdir -p "$DEST_DIR"
cp -R "$SOURCE_DIR"/. "$DEST_DIR"/
echo "Collected results into $DEST_DIR"
