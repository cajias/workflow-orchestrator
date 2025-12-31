# Agent Runtime Container
#
# Runs Claude Code agents in an isolated environment with WebSocket API.
# Based on claude-agent-server (https://github.com/dzhng/claude-agent-server)
#
# Authentication:
#   For local dev: Mount ~/.claude from host
#   For remote: Use CLAUDE_CODE_OAUTH_TOKEN environment variable (see ADR-0004)

FROM node:20-alpine AS base

# Install system dependencies and Claude Code
RUN apk add --no-cache \
    git \
    curl \
    ca-certificates \
    bash

# Install Claude Code CLI
RUN curl -fsSL https://claude.ai/install.sh | bash

# Add Claude to PATH
ENV PATH="/root/.claude/bin:${PATH}"

# Create workspace and credentials directories
RUN mkdir -p /root/agent-workspace /root/.claude

WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm ci

# Copy source code
COPY src ./src
COPY tsconfig.json ./

# Copy helper scripts (if any exist)
COPY scripts ./scripts
RUN chmod +x ./scripts/*.sh 2>/dev/null || true

# Expose server port and OAuth callback port
EXPOSE 3000
# Port 9876 is used by Claude Code for OAuth callback
# Forward this port when doing remote login: ssh -L 9876:localhost:9876 ...
EXPOSE 9876

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3000/health || exit 1

# Set environment variables
ENV PORT=3000
ENV WORKSPACE_DIR=agent-workspace

# Run the server
CMD ["npx", "tsx", "src/server.ts"]
