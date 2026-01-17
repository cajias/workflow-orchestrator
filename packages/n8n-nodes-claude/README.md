# n8n Claude Bridge

HTTP bridge for integrating Claude CLI with n8n workflows.

## Overview

This package provides an HTTP bridge that wraps the Claude CLI, enabling n8n workflows
to use Claude's **subscription-based authentication** instead of API keys.

## How It Works

```mermaid
graph LR
    A[n8n Workflow] --> B[HTTP Request] --> C[Bridge :3334] --> D[Claude CLI] --> E[Response]
```

The bridge runs as a sidecar process inside the n8n Docker container and exposes
Claude CLI functionality via a simple REST API.

## API

### Health Check

```bash
GET /health

Response: {"status": "healthy", "service": "claude-bridge"}
```

### Chat

```bash
POST /chat
Content-Type: application/json

{
  "prompt": "Your message to Claude",
  "systemMessage": "Optional system prompt",
  "model": "sonnet",
  "maxTurns": 1
}

Response: {
  "response": "Claude's response",
  "model": "sonnet",
  "stderr": null
}
```

## Using in n8n

1. Add an **HTTP Request** node
2. Configure:
   - **Method**: POST
   - **URL**: `http://127.0.0.1:3334/chat`
   - **Body Content Type**: JSON
3. Set the JSON body with your prompt

> **Important**: Use `127.0.0.1` instead of `localhost` due to n8n security restrictions.

## Docker Setup

The package includes:

- `src/bridge.ts` - TypeScript HTTP server
- `Dockerfile.n8n` - Custom n8n image with Claude CLI
- `startup.sh` - Runs bridge alongside n8n

Build and run:

```bash
docker compose up -d
```

## Authentication

Set the `CLAUDE_CODE_OAUTH_TOKEN` environment variable:

```bash
# Generate token
claude setup-token

# Add to .env
CLAUDE_CODE_OAUTH_TOKEN=your-token-here
```

## Development

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Start bridge locally (for testing)
npm start
```

## License

MIT
