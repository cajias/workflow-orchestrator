# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Workflow Orchestrator uses **n8n** as the workflow engine with a custom HTTP bridge to integrate Claude CLI.
This enables n8n workflows to use Claude's **subscription-based authentication** instead of API keys.

**Key characteristics:**

- n8n-based workflow orchestration
- HTTP bridge wrapping Claude CLI
- Subscription auth via `CLAUDE_CODE_OAUTH_TOKEN`
- Docker-based deployment

## Project Structure

```text
workflow-orchestrator/
├── packages/
│   └── n8n-nodes-claude/     # Claude bridge for n8n
│       ├── src/bridge.ts     # HTTP server wrapping Claude CLI
│       ├── Dockerfile.n8n    # Custom n8n image with Claude CLI
│       └── startup.sh        # Runs bridge alongside n8n
├── docs/
│   └── n8n-setup.md          # Setup documentation
├── docker-compose.yml        # n8n + PostgreSQL
└── package.json              # Root package
```

## Build & Development Commands

```bash
# Install dependencies
npm ci

# Linting (ESLint + markdownlint + yamllint)
npm run lint

# Fix lint issues
npm run lint:fix

# Format code
npm run format

# Start n8n with Claude bridge
docker-compose up -d

# View n8n logs
docker-compose logs -f n8n
```

## Claude Bridge API

The bridge exposes Claude CLI via HTTP at `http://127.0.0.1:3334`:

```bash
# Health check
curl http://127.0.0.1:3334/health

# Send message to Claude
curl -X POST http://127.0.0.1:3334/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello!", "systemMessage": "You are helpful"}'
```

**In n8n**: Use HTTP Request node to call `http://127.0.0.1:3334/chat`

## Code Standards

Uses shared ESLint config from `@lint-configs/eslint-config`:

- Strict TypeScript (no `any`)
- Prettier formatting required
- Import ordering enforced

## Key Files

- `packages/n8n-nodes-claude/src/bridge.ts` - Claude CLI HTTP wrapper
- `docker-compose.yml` - Container orchestration
- `docs/n8n-setup.md` - Setup guide
