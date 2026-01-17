# Setup Guide

This guide walks through installing and configuring Workflow Orchestrator.

## Prerequisites

- **Node.js** 18 or later
- **Docker** and Docker Compose
- **Claude CLI** installed and authenticated
- **Chrome** (for Grok integration)

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/cajias/workflow-orchestrator.git
cd workflow-orchestrator
```

### 2. Install Dependencies

```bash
npm ci
```

### 3. Configure Claude Authentication

Generate an OAuth token from the Claude CLI:

```bash
claude setup-token
```

Create a `.env` file with your token:

```bash
# Required: Claude authentication
CLAUDE_CODE_OAUTH_TOKEN=your-token-here

# Optional: n8n database (defaults shown)
N8N_POSTGRES_USER=n8n
N8N_POSTGRES_PASSWORD=n8n
N8N_POSTGRES_DB=n8n

# Note: n8n authentication is handled via owner account setup (see step 5)

# Optional: n8n settings
N8N_HOST=localhost
N8N_PROTOCOL=http
N8N_WEBHOOK_URL=http://localhost:5678/
N8N_TIMEZONE=America/New_York
```

### 4. Start the Services

Start n8n (Docker) and the Claude bridge (host) together:

```bash
npm run up
```

Or start them separately:

```bash
# Terminal 1: Start n8n
docker compose up -d

# Terminal 2: Start bridge
./start-bridge.sh
```

### 5. Access n8n

Open your browser to:

```text
http://localhost:5678
```

On first run, you'll see the **Owner Account Setup** wizard:

1. Enter your email address (must be valid format, e.g., `admin@example.com`)
2. Enter first and last name
3. Create a password (8+ characters, at least 1 number and 1 capital letter)
4. Click **Next** to complete setup

This creates your admin account stored in the PostgreSQL database.

## Verifying the Installation

### Check n8n Status

```bash
docker compose ps
```

Both `n8n` and `n8n-postgres` should show as "running" or "healthy".

### Check Bridge Status

```bash
curl http://localhost:3334/health
```

Expected response:

```json
{ "status": "healthy", "service": "claude-bridge" }
```

### Test Claude Connection

```bash
curl -X POST http://localhost:3334/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Say hello"}'
```

Expected response:

```json
{ "response": "Hello! How can I help you today?", "model": "sonnet" }
```

## Stopping Services

Stop everything:

```bash
npm run down
```

This stops the bridge process and Docker containers.

## Upgrading

### Update n8n

Pull the latest n8n image:

```bash
docker compose pull n8n
docker compose up -d
```

### Update the Bridge

Pull the latest code and rebuild:

```bash
git pull
npm ci
cd packages/n8n-nodes-claude
npm run build
```

Restart the bridge:

```bash
npm run down
npm run up
```

## Troubleshooting

### Bridge Won't Start

**Error: `CLAUDE_CODE_OAUTH_TOKEN is not set`**

Ensure your `.env` file exists and contains a valid token:

```bash
cat .env | grep CLAUDE_CODE_OAUTH_TOKEN
```

Regenerate if needed:

```bash
claude setup-token
```

**Error: `Build completed but dist/bridge.js not found`**

Manually build the bridge:

```bash
cd packages/n8n-nodes-claude
npm run build
```

### n8n Can't Reach Bridge

**Error: `ECONNREFUSED` in HTTP Request node**

1. Verify the bridge is running:

```bash
curl http://localhost:3334/health
```

1. Use the correct URL from n8n:

```text
http://host.docker.internal:3334/chat
```

Not `localhost` or `127.0.0.1` (those refer to the container, not the host).

### Claude Timeouts

**Error: `Claude CLI timeout`**

The default timeout is 120 seconds. For long prompts, the CLI may need more time.

Check if Claude CLI works directly:

```bash
claude -p "Hello"
```

If this works but the bridge doesn't, the issue is likely with the bridge configuration.

### Database Connection Issues

**Error: `FATAL: password authentication failed`**

Ensure PostgreSQL credentials match between Docker and `.env`:

```bash
docker compose down -v  # Warning: deletes data
docker compose up -d
```

### Viewing Logs

```bash
# n8n logs
docker compose logs -f n8n

# Bridge logs (if running via npm run up)
# Logs appear in the terminal

# All Docker logs
docker compose logs -f
```
