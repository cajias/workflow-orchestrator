# Workflow Orchestrator

**n8n-based workflow orchestration with Claude CLI integration.**

## Overview

This project provides workflow orchestration for AI agents using n8n as the workflow engine.
A custom HTTP bridge enables n8n workflows to use Claude's **subscription-based authentication**
instead of API keys.

## Quick Start

```bash
# 1. Clone and install
git clone https://github.com/cajias/workflow-orchestrator.git
cd workflow-orchestrator
npm ci

# 2. Set up Claude authentication
claude setup-token
# Copy the token to .env file

# 3. Start n8n with Claude bridge
docker-compose up -d

# 4. Open n8n
open http://localhost:5678
```

## Architecture

```text
┌─────────────────────────────────────────────────────────────┐
│                         Docker                              │
│  ┌─────────────────┐    ┌─────────────────────────────────┐ │
│  │   PostgreSQL    │    │            n8n                  │ │
│  │   (n8n data)    │◄───│  ┌──────────┐  ┌─────────────┐  │ │
│  └─────────────────┘    │  │ Workflow │  │Claude Bridge│  │ │
│                         │  │  Engine  │  │ :3334       │  │ │
│                         │  └──────────┘  └──────┬──────┘  │ │
│                         └───────────────────────┼─────────┘ │
└─────────────────────────────────────────────────┼───────────┘
                                                  │
                                           ┌──────▼──────┐
                                           │ Claude CLI  │
                                           │ (Pro/Max)   │
                                           └─────────────┘
```

## Using Claude in n8n Workflows

1. Add an **HTTP Request** node
2. Set URL to `http://127.0.0.1:3334/chat`
3. Set method to **POST**
4. Add JSON body:

```json
{
  "prompt": "Your message here",
  "systemMessage": "Optional system prompt"
}
```

## Project Structure

```text
workflow-orchestrator/
├── packages/n8n-nodes-claude/   # Claude bridge
│   ├── src/bridge.ts            # HTTP server
│   ├── Dockerfile.n8n           # Custom n8n image
│   └── startup.sh               # Entrypoint
├── docs/n8n-setup.md            # Setup guide
├── docker-compose.yml           # Container config
└── .env.example                 # Environment template
```

## Development

```bash
# Linting
npm run lint

# Fix lint issues
npm run lint:fix

# Format code
npm run format
```

## License

MIT
