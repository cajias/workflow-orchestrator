# Agent Runtime Container
#
# Runs Claude Code agents in an isolated environment with WebSocket API.
# Based on claude-agent-server (https://github.com/dzhng/claude-agent-server)
#
# Authentication:
#   For local dev: Mount ~/.claude from host
#   For remote: Use port forwarding for OAuth login (see scripts/remote-login.sh)

FROM oven/bun:1.1-debian AS base

# Install system dependencies and Claude Code
RUN apt-get update && apt-get install -y \
    git \
    curl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Install Claude Code CLI
RUN curl -fsSL https://claude.ai/install.sh | bash

# Add Claude to PATH
ENV PATH="/root/.claude/bin:${PATH}"

# Create workspace and credentials directories
RUN mkdir -p /root/agent-workspace /root/.claude

WORKDIR /app

# Copy package files
COPY package.json bun.lock* ./

# Install dependencies
RUN bun install --frozen-lockfile

# Copy source code
COPY src ./src
COPY tsconfig.json ./

# Copy helper scripts
COPY scripts ./scripts
RUN chmod +x ./scripts/*.sh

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
CMD ["bun", "run", "src/server.ts"]
