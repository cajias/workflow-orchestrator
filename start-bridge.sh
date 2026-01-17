#!/bin/bash
# Start the Claude/Grok bridge server
# This runs on your host machine to access Chrome via 'claude --chrome'

set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BRIDGE_DIR="$SCRIPT_DIR/packages/n8n-nodes-claude"

# Load .env file if it exists
if [ -f "$SCRIPT_DIR/.env" ]; then
  echo "Loading environment from .env..."
  set -a
  source "$SCRIPT_DIR/.env"
  set +a
fi

# Check for required auth token
if [ -z "$CLAUDE_CODE_OAUTH_TOKEN" ]; then
  echo "ERROR: CLAUDE_CODE_OAUTH_TOKEN is not set"
  echo ""
  echo "Either:"
  echo "  1. Create a .env file with: CLAUDE_CODE_OAUTH_TOKEN=your-token"
  echo "  2. Export it: export CLAUDE_CODE_OAUTH_TOKEN=your-token"
  echo ""
  echo "Get your token by running: claude setup-token"
  exit 1
fi

echo "Starting Claude/Grok bridge..."
echo "Endpoints:"
echo "  POST http://localhost:3334/chat  - Claude CLI"
echo "  POST http://localhost:3334/grok  - Grok via Chrome"
echo "  GET  http://localhost:3334/grok/sessions - List sessions"
echo ""
echo "From n8n (Docker): use http://host.docker.internal:3334"
echo ""

# Build if needed
if [ ! -f "$BRIDGE_DIR/dist/bridge.js" ]; then
  echo "Building bridge..."
  if ! (cd "$BRIDGE_DIR" && npm run build); then
    echo "ERROR: Build failed"
    exit 1
  fi
fi

# Verify build output exists
if [ ! -f "$BRIDGE_DIR/dist/bridge.js" ]; then
  echo "ERROR: Build completed but dist/bridge.js not found"
  exit 1
fi

# Start bridge
cd "$BRIDGE_DIR"
exec node dist/bridge.js
