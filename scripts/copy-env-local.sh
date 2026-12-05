#!/usr/bin/env bash
# Run as a T3 Code worktree setup action, which provides both variables.
set -euo pipefail

source="${T3CODE_PROJECT_ROOT:?}"
target="${T3CODE_WORKTREE_PATH:?}"

cd -- "$source"

find . \( -name node_modules -o -name .git \) -prune -o -name .env.local -type f -print0 \
	| while IFS= read -r -d '' file; do
		mkdir -p -- "$target/$(dirname -- "$file")"
		cp -- "$file" "$target/$file"
		echo "Copied $file"
	done
