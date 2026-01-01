#!/bin/sh
# Startup script that runs Claude bridge alongside n8n

# Start the Claude bridge in the background
node /home/node/dist/bridge.js &
BRIDGE_PID=$!

echo "Claude bridge started (PID: $BRIDGE_PID)"

# Wait for bridge to be ready
sleep 2

# Start n8n (the main process)
exec n8n start
