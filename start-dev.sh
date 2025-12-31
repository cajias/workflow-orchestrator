#!/bin/bash
# Development Environment Startup Script
#
# Starts both the web frontend and API server for local development

set -e

echo "🚀 Starting Workflow Orchestrator development environment..."
echo ""

# Check if API server is already running
if lsof -Pi :3002 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "✓ API server already running on port 3002"
else
    echo "▶ Starting API server on port 3002..."
    cd apps/api && npm run dev &
    API_PID=$!
    echo "  API server PID: $API_PID"
fi

# Check if web server is already running
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "✓ Web frontend already running on port 3000"
else
    echo "▶ Starting web frontend on port 3000..."
    cd apps/web && npm run dev &
    WEB_PID=$!
    echo "  Web server PID: $WEB_PID"
fi

echo ""
echo "✅ Development environment ready!"
echo ""
echo "Services:"
echo "  Web Frontend: http://localhost:3000"
echo "  API Server:   http://localhost:3002"
echo ""
echo "MCP Configuration:"
echo "  Docker MCP:   $(docker mcp server ls | grep -c 'enabled' || echo '0') servers configured"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for interrupt
wait
