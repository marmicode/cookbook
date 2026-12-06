#!/usr/bin/env sh

set -e

# Check args
if [ -z "$1" ]; then
  echo "Usage: $0 <project-name>"
  exit 1
fi

PROJECT_NAME="$1"

BRANCH="$GITHUB_REF_NAME"
if [ -z "$BRANCH" ]; then
  BRANCH=$(git rev-parse --abbrev-ref HEAD)
fi

CHANNEL=$(echo "$BRANCH" | tr '/' '-')

if [ "$BRANCH" = "main" ]; then
  echo "🚀 Deploying to production channel..."
  firebase deploy --only "hosting:$PROJECT_NAME"
else
  echo "🚀 Deploying to preview channel: $CHANNEL..."
  OUTPUT=$(firebase hosting:channel:deploy "$CHANNEL" --expires 7d --only "$PROJECT_NAME" --json)
  URL=$(printf '%s' "$OUTPUT" | jq -r '.result | to_entries[0].value.url // empty')
  echo "🔗 Preview URL: $URL"

  if [ -n "$GITHUB_STEP_SUMMARY" ] && [ -n "$URL" ]; then
    {
      echo "### 🚀 Preview deployed ($PROJECT_NAME)"
      echo "$URL"
    } >> "$GITHUB_STEP_SUMMARY"
  fi
fi