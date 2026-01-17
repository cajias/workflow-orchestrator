# Architecture

Workflow Orchestrator uses a split architecture where n8n runs in Docker while
the Claude bridge runs on the host machine. This design enables browser
automation features that require access to Chrome.

## System Overview

```text
┌─────────────────────────────────────────────────────────────────────┐
│                              Docker                                  │
│                                                                      │
│   ┌─────────────────┐         ┌─────────────────────────────────┐   │
│   │   PostgreSQL    │         │              n8n                │   │
│   │    :5432        │◄────────│             :5678               │   │
│   │                 │         │                                 │   │
│   │  - Workflows    │         │  - Workflow Engine              │   │
│   │  - Credentials  │         │  - HTTP Request Nodes           │   │
│   │  - Executions   │         │  - Webhook Triggers             │   │
│   └─────────────────┘         └─────────────┬───────────────────┘   │
│                                             │                        │
└─────────────────────────────────────────────┼────────────────────────┘
                                              │
                                              │ HTTP via host.docker.internal
                                              │
┌─────────────────────────────────────────────▼────────────────────────┐
│                           Host Machine                                │
│                                                                       │
│   ┌───────────────────────────────────────────────────────────────┐  │
│   │                    Claude Bridge :3334                         │  │
│   │                                                                │  │
│   │   POST /chat ────────► Claude CLI ────────► Claude API        │  │
│   │                         (OAuth token)                          │  │
│   │                                                                │  │
│   │   POST /grok ────────► Claude --chrome ───► Chrome ──► Grok   │  │
│   │                         (browser automation)                   │  │
│   └───────────────────────────────────────────────────────────────┘  │
│                                                                       │
└───────────────────────────────────────────────────────────────────────┘
```

## Components

### n8n (Docker)

The workflow automation platform runs in a Docker container with:

- **Port 5678**: Web interface and API
- **PostgreSQL connection**: Persistent storage
- **Basic authentication**: Default admin/admin (configurable)

n8n executes workflows visually designed through its web interface.
HTTP Request nodes call the Claude bridge for AI capabilities.

### PostgreSQL (Docker)

Stores all n8n data:

- Workflow definitions
- Saved credentials
- Execution history
- User settings

Data persists in the `n8n-postgres` Docker volume.

### Claude Bridge (Host)

A Node.js HTTP server (`packages/n8n-nodes-claude/src/bridge.ts`) that:

1. Listens on port 3334
2. Receives HTTP requests from n8n
3. Spawns the Claude CLI with the provided prompt
4. Returns Claude's response as JSON

The bridge runs on the host machine (not in Docker) because:

- Chrome automation requires access to the host's Chrome installation
- The Claude CLI uses OAuth tokens stored in the host's configuration

## Communication Flow

### Chat Request

```text
n8n Workflow
     │
     │ POST /chat
     │ {"prompt": "...", "systemMessage": "..."}
     │
     ▼
Claude Bridge
     │
     │ spawn claude -p "..."
     │
     ▼
Claude CLI
     │
     │ HTTPS (OAuth token)
     │
     ▼
Claude API
     │
     │ Response
     │
     ▼
Claude Bridge
     │
     │ {"response": "...", "model": "sonnet"}
     │
     ▼
n8n Workflow
```

### Grok Request

```text
n8n Workflow
     │
     │ POST /grok
     │ {"prompt": "...", "sessionId": "..."}
     │
     ▼
Claude Bridge
     │
     │ spawn claude --chrome
     │
     ▼
Claude CLI (Chrome mode)
     │
     │ Browser automation
     │
     ▼
Chrome → Grok.com
     │
     │ Grok's response
     │
     ▼
Claude Bridge
     │
     │ {"response": "...", "sessionId": "..."}
     │
     ▼
n8n Workflow
```

## Authentication

### Claude CLI Authentication

The Claude CLI uses `CLAUDE_CODE_OAUTH_TOKEN` for authentication. This token
represents your Claude Pro or Max subscription.

Generate a token:

```bash
claude setup-token
```

The token is read from the `.env` file by `start-bridge.sh`.

### n8n Authentication

n8n uses basic authentication configured via environment variables:

```bash
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=admin
```

## Data Flow

### Volumes

| Volume         | Purpose                   |
| -------------- | ------------------------- |
| `n8n-postgres` | PostgreSQL database files |
| `n8n-data`     | n8n application data      |

### Ports

| Port | Service       | Access                          |
| ---- | ------------- | ------------------------------- |
| 5678 | n8n           | External (browser)              |
| 5432 | PostgreSQL    | Internal (Docker network)       |
| 3334 | Claude Bridge | Host (via host.docker.internal) |

## Security Considerations

1. **Network isolation**: PostgreSQL is only accessible within the Docker network
2. **OAuth tokens**: Never committed to version control; stored in `.env`
3. **API key removal**: The bridge explicitly removes `ANTHROPIC_API_KEY` to ensure OAuth is used
4. **Request size limits**: Bridge enforces 1MB max body size
5. **Timeout enforcement**: Requests timeout after 120 seconds (chat) or 180 seconds (Grok)
