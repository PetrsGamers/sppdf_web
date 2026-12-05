#!/usr/bin/env bash
# Netlify's build ignore check: exit 0 skips the build, exit 1 runs it.
# Every production deploy costs 15 of the Free plan's 300 monthly credits, and every build runs
# the database migrations (prebuild) against production.

# Deploy previews and branch deploys would migrate the production database with unreleased code.
if [ "$CONTEXT" != "production" ]; then
  echo "Skipping: only the production branch is built."
  exit 0
fi

# First build, or a manual redeploy of the same commit (e.g. after changing an env var).
if [ -z "$CACHED_COMMIT_REF" ] || [ "$CACHED_COMMIT_REF" = "$COMMIT_REF" ]; then
  exit 1
fi

if git diff --quiet "$CACHED_COMMIT_REF" "$COMMIT_REF" -- . \
  ':(exclude)*.md' ':(exclude)docs' ':(exclude)tests' ':(exclude).github' \
  ':(exclude).claude' ':(exclude).cursor' ':(exclude).vscode'; then
  echo "Skipping: only docs, tests or editor settings changed."
  exit 0
fi

exit 1
