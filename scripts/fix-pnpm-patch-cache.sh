#!/usr/bin/env bash
# Stop dev/watch processes before running this script.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."

backup="$(mktemp)"
cp pnpm-workspace.yaml "$backup"
trap 'cat "$backup" > pnpm-workspace.yaml; rm -f "$backup"' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

cat >> pnpm-workspace.yaml << 'YAML'

sideEffectsCache:
  read: false
  write: true
YAML

pnpm clean
pnpm i
