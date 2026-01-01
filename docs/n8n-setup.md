# n8n Setup Documentation

This document describes the n8n integration with the Claude bridge.

## Overview

n8n is a workflow automation platform integrated with a custom Claude CLI bridge.
The bridge enables n8n workflows to use Claude's subscription-based authentication.

## Architecture

### Services

- **n8n-postgres**: PostgreSQL database (port 5432) for n8n data persistence
- **n8n**: n8n application server (port 5678) with Claude bridge (port 3334)

### Data Persistence

- `n8n-postgres` volume: PostgreSQL data for workflows, credentials, and execution history
- `n8n-data` volume: n8n application data and settings

## Quick Start

### 1. Set up Claude Authentication

```bash
# Generate OAuth token
claude setup-token

# Copy token to .env file
echo "CLAUDE_CODE_OAUTH_TOKEN=your-token-here" >> .env
```

### 2. Start n8n

```bash
docker compose up -d
```

### 3. Access n8n

Open your browser and navigate to:

```text
http://localhost:5678
```

### 4. Login

Default credentials (from `.env` file):

- **Username**: `admin`
- **Password**: `admin`

> **Security Note**: Change these credentials in production environments!

## Using Claude in Workflows

### HTTP Request Node Setup

1. Add an **HTTP Request** node to your workflow
2. Configure:
   - **Method**: POST
   - **URL**: `http://127.0.0.1:3334/chat`
   - **Body Content Type**: JSON
3. Add JSON body:

```json
{
  "prompt": "Your message to Claude",
  "systemMessage": "Optional system prompt",
  "model": "sonnet",
  "maxTurns": 1
}
```

### Response Format

```json
{
  "response": "Claude's response text",
  "model": "sonnet",
  "stderr": null
}
```

## Configuration

### Environment Variables

All configuration is managed through environment variables in the `.env` file:

```bash
# Claude Authentication (required)
CLAUDE_CODE_OAUTH_TOKEN=your-token-here

# n8n PostgreSQL Database
N8N_POSTGRES_USER=n8n
N8N_POSTGRES_PASSWORD=n8n
N8N_POSTGRES_DB=n8n

# n8n Basic Authentication
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=admin

# Optional: Advanced Configuration
# N8N_HOST=localhost
# N8N_PROTOCOL=http
# N8N_WEBHOOK_URL=http://localhost:5678/
# N8N_TIMEZONE=America/New_York
```

## Troubleshooting

### Bridge Health Check

```bash
curl http://localhost:3334/health
```

### View Logs

```bash
# n8n logs
docker compose logs -f n8n

# All service logs
docker compose logs -f
```

### Common Issues

**"Connection refused" from HTTP Request node:**

- Use `127.0.0.1` instead of `localhost` in the URL
- Verify the bridge is running: `curl http://localhost:3334/health`

**Claude authentication errors:**

- Verify `CLAUDE_CODE_OAUTH_TOKEN` is set in `.env`
- Regenerate token: `claude setup-token`
- Rebuild container: `docker compose build n8n && docker compose up -d n8n`
