# Workflow Orchestrator

n8n-based workflow orchestration with Claude CLI integration for
subscription-based authentication.

## Overview

Workflow Orchestrator enables n8n workflows to interact with Claude using your
existing Pro/Max subscription instead of API keys. A lightweight HTTP bridge
wraps the Claude CLI, making it accessible to n8n's HTTP Request nodes.

```text
┌─────────────────────────────────────────────────────────────────────┐
│                              Docker                                  │
│   ┌─────────────┐         ┌────────────────────────────────────┐    │
│   │ PostgreSQL  │◄────────│              n8n                   │    │
│   │   :5432     │         │             :5678                  │    │
│   └─────────────┘         └────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                                        │
                                        │ HTTP
                                        ▼
┌─────────────────────────────────────────────────────────────────────┐
│                           Host Machine                               │
│   ┌────────────────────────────────────────────────────────────┐    │
│   │                    Claude Bridge :3334                      │    │
│   │   POST /chat ──────► Claude CLI (subscription auth)         │    │
│   │   POST /grok ──────► Chrome automation (Grok.com)           │    │
│   └────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
```

## Quick Start

```bash
# Install dependencies
npm ci

# Set up Claude authentication
claude setup-token
echo "CLAUDE_CODE_OAUTH_TOKEN=your-token" > .env

# Start n8n and bridge
npm run up
```

Access n8n at `http://localhost:5678` (default: admin/admin).

## Using Claude in Workflows

Add an HTTP Request node with:

- **URL**: `http://host.docker.internal:3334/chat`
- **Method**: POST
- **Body**:

```json
{
  "prompt": "Your message",
  "systemMessage": "Optional system prompt"
}
```

## Documentation

- [Setup Guide](docs/setup.md) - Installation and configuration
- [Architecture](docs/architecture.md) - System design and components
- [API Reference](docs/api-reference.md) - Bridge endpoints
- [n8n Integration](docs/n8n-integration.md) - Workflow examples
- [Development](docs/development.md) - Contributing guide

## Project Structure

```text
workflow-orchestrator/
├── packages/n8n-nodes-claude/   # Claude bridge server
│   ├── src/bridge.ts            # HTTP bridge implementation
│   └── startup.sh               # Container entrypoint
├── docs/                        # Documentation
├── docker-compose.yml           # Container orchestration
├── start-bridge.sh              # Host bridge launcher
└── .env                         # Configuration (create from .env.example)
```

## License

MIT
