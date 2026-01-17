# Architecture

Workflow Orchestrator uses a split architecture where n8n runs in Docker while
the Claude bridge runs on the host machine. This design enables browser
automation features that require access to Chrome.

## System Overview

```mermaid
graph TB
    subgraph Docker
        subgraph postgres_box["PostgreSQL :5432"]
            postgres_data["- Workflows<br/>- Credentials<br/>- Executions"]
        end
        subgraph n8n_box["n8n :5678"]
            n8n_features["- Workflow Engine<br/>- HTTP Request Nodes<br/>- Webhook Triggers"]
        end
        n8n_box --> postgres_box
    end

    subgraph Host["Host Machine"]
        subgraph bridge_box["Claude Bridge :3334"]
            chat_endpoint["POST /chat"]
            grok_endpoint["POST /grok"]
        end
        cli["Claude CLI<br/>(OAuth token)"]
        claude_api["Claude API"]
        chrome_cli["Claude --chrome<br/>(browser automation)"]
        chrome["Chrome"]
        grok["Grok"]

        chat_endpoint --> cli --> claude_api
        grok_endpoint --> chrome_cli --> chrome --> grok
    end

    n8n_box -->|HTTP via<br/>host.docker.internal| bridge_box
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

```mermaid
sequenceDiagram
    participant n8n as n8n Workflow
    participant bridge as Claude Bridge
    participant cli as Claude CLI
    participant api as Claude API

    n8n->>bridge: POST /chat<br/>{"prompt": "...", "systemMessage": "..."}
    bridge->>cli: spawn claude -p "..."
    cli->>api: HTTPS (OAuth token)
    api-->>cli: Response
    cli-->>bridge: stdout
    bridge-->>n8n: {"response": "...", "model": "sonnet"}
```

### Grok Request

```mermaid
sequenceDiagram
    participant n8n as n8n Workflow
    participant bridge as Claude Bridge
    participant cli as Claude CLI (Chrome mode)
    participant chrome as Chrome
    participant grok as Grok.com

    n8n->>bridge: POST /grok<br/>{"prompt": "...", "sessionId": "..."}
    bridge->>cli: spawn claude --chrome
    cli->>chrome: Browser automation
    chrome->>grok: Navigate & interact
    grok-->>chrome: Grok's response
    chrome-->>cli: Page content
    cli-->>bridge: stdout
    bridge-->>n8n: {"response": "...", "sessionId": "..."}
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

n8n uses database-backed user authentication. On first run, you create an owner
account through the setup wizard at `http://localhost:5678/setup`:

- Email: Must be valid format (e.g., `admin@example.com`)
- Password: 8+ characters with at least 1 number and 1 capital letter

User credentials are stored in the PostgreSQL database.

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
