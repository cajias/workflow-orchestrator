#!/bin/bash
#
# Remote Login Helper for Claude Code
#
# This script helps you authenticate Claude Code in a remote container.
#
# Usage:
#   1. SSH into your container/pod with port forwarding:
#      ssh -L 9876:localhost:9876 user@remote-host
#      # Or for Kubernetes:
#      kubectl port-forward pod/agent-runtime-xxx 9876:9876
#
#   2. Run this script inside the container:
#      ./remote-login.sh
#
#   3. Open the URL shown in your LOCAL browser
#
#   4. Complete the OAuth flow - the callback will tunnel back to the container
#

echo "=== Claude Code Remote Login ==="
echo ""
echo "IMPORTANT: Make sure you have port 9876 forwarded to this container!"
echo ""
echo "If using SSH:"
echo "  ssh -L 9876:localhost:9876 user@remote-host"
echo ""
echo "If using Kubernetes:"
echo "  kubectl port-forward pod/<pod-name> 9876:9876"
echo ""
echo "Starting Claude Code login..."
echo ""

# Run claude which will trigger the OAuth flow
claude --dangerously-skip-permissions

echo ""
echo "Login complete! Credentials saved to ~/.claude/"
