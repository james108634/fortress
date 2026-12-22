#!/usr/bin/env bash
set -euo pipefail

cd /root/fortress-src

MSG="${1:-Release: $(date '+%Y-%m-%d %H:%M:%S')}"

echo "=== 1. Running lint, build, and deploy ==="
npm run deploy

echo "=== 2. Checking Git status ==="
if [ -n "$(git status --porcelain)" ]; then
  git add -A
  git commit -m "$MSG"
else
  echo "No file changes to commit."
fi

echo "=== 3. Pushing to GitHub (origin/main) ==="
git push origin main

echo "=== Release complete ==="
