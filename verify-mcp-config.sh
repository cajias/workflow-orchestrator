#!/bin/bash
# Verification script for MCP E2E test configuration
# This script validates that MCP servers can be accessed in the test environment

set -e

echo "🔍 MCP Configuration Verification"
echo "=================================="
echo ""

# Check 1: Docker is available
echo "1️⃣  Checking Docker availability..."
if ! command -v docker &> /dev/null; then
    echo "❌ Docker not found. Please install Docker Desktop."
    exit 1
fi
echo "✅ Docker is available"
echo ""

# Check 2: Docker is running
echo "2️⃣  Checking Docker daemon..."
if ! docker info &> /dev/null; then
    echo "❌ Docker daemon not running. Please start Docker Desktop."
    exit 1
fi
echo "✅ Docker daemon is running"
echo ""

# Check 3: Docker MCP is available
echo "3️⃣  Checking Docker MCP CLI..."
if ! docker mcp server ls &> /dev/null; then
    echo "❌ Docker MCP not available. Please update Docker Desktop."
    exit 1
fi
echo "✅ Docker MCP CLI is available"
echo ""

# Check 4: List MCP servers
echo "4️⃣  Listing available MCP servers..."
MCP_OUTPUT=$(docker mcp server ls)
echo "$MCP_OUTPUT"
echo ""

# Count servers
SERVER_COUNT=$(echo "$MCP_OUTPUT" | grep -E '^\w' | grep -v "MCP Servers" | grep -v "NAME" | grep -v "---" | grep -v "Tip:" | wc -l | tr -d ' ')
echo "📊 Found $SERVER_COUNT MCP server(s)"
echo ""

if [ "$SERVER_COUNT" -eq 0 ]; then
    echo "⚠️  No MCP servers configured. E2E tests will show empty state."
    echo "   This is OK - tests will pass but won't test server expansion."
else
    echo "✅ MCP servers are configured and ready for E2E testing!"
fi
echo ""

# Check 5: Validate docker-compose files exist
echo "5️⃣  Checking Docker Compose files..."
if [ ! -f "docker-compose.yml" ]; then
    echo "❌ docker-compose.yml not found"
    exit 1
fi
if [ ! -f "docker-compose.test.yml" ]; then
    echo "❌ docker-compose.test.yml not found"
    exit 1
fi
echo "✅ Docker Compose files found"
echo ""

# Check 6: Validate API Dockerfile has docker-cli
echo "6️⃣  Checking API Dockerfile for Docker CLI..."
if grep -q "docker-cli" apps/api/Dockerfile; then
    echo "✅ API Dockerfile includes Docker CLI"
else
    echo "❌ API Dockerfile missing Docker CLI installation"
    echo "   Expected: RUN apk add --no-cache docker-cli"
    exit 1
fi
echo ""

# Check 7: Validate test compose has docker socket mount
echo "7️⃣  Checking docker-compose.test.yml for Docker socket..."
if grep -q "/var/run/docker.sock" docker-compose.test.yml; then
    echo "✅ docker-compose.test.yml mounts Docker socket"
else
    echo "❌ docker-compose.test.yml missing Docker socket mount"
    exit 1
fi
echo ""

# Summary
echo "=================================="
echo "✅ MCP Configuration Verified!"
echo ""
echo "Ready to run E2E tests with MCP integration:"
echo "  npm run e2e          # Full E2E with Docker Compose"
echo "  npm run e2e:ui       # UI-only tests (requires dev server)"
echo ""
echo "Available MCP tools:"
docker mcp tools ls | head -10
echo "... (truncated)"
echo ""
