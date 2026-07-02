#!/usr/bin/env bash
# create-branch.sh — create a numbered git branch for a new speckit feature
# Usage: create-branch.sh [short-name]
# Output: JSON with BRANCH_NAME and FEATURE_NUM

set -euo pipefail

SPECS_DIR="specs"
SHORT_NAME="${1:-feature}"

# Sanitize: lowercase, spaces/underscores → hyphens, strip non-alphanumeric, collapse hyphens
SHORT_NAME=$(echo "$SHORT_NAME" \
  | tr '[:upper:]' '[:lower:]' \
  | tr ' _' '-' \
  | sed 's/[^a-z0-9-]//g' \
  | sed 's/--*/-/g' \
  | sed 's/^-//;s/-$//')

# Guard against empty result after sanitization
if [ -z "$SHORT_NAME" ]; then
  SHORT_NAME="feature"
fi

# Determine next sequential feature number from specs/ directory
NEXT_NUM=1
if [ -d "$SPECS_DIR" ]; then
  LAST=$(ls -d "${SPECS_DIR}"/[0-9][0-9][0-9]-* 2>/dev/null \
    | xargs -I{} basename {} 2>/dev/null \
    | grep -E '^[0-9]{3}-' \
    | sort \
    | tail -1 \
    | cut -d'-' -f1 \
    || true)
  if [ -n "$LAST" ]; then
    NEXT_NUM=$((10#$LAST + 1))
  fi
fi

FEATURE_NUM=$(printf "%03d" "$NEXT_NUM")
BRANCH_NAME="${FEATURE_NUM}-${SHORT_NAME}"

# Create branch (switch to it if it already exists)
if git show-ref --verify --quiet "refs/heads/${BRANCH_NAME}"; then
  git checkout "$BRANCH_NAME"
else
  git checkout -b "$BRANCH_NAME"
fi

printf '{"BRANCH_NAME": "%s", "FEATURE_NUM": "%s"}\n' "$BRANCH_NAME" "$FEATURE_NUM"
