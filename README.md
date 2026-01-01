# Workflow Orchestrator

**n8n-based workflow orchestration platform for autonomous AI agents.**

## Overview

This project provides workflow orchestration for autonomous AI agents (Claude Code/SDK) using n8n as the workflow engine. The platform integrates with GitHub Issues as task sources and provides durable execution with security controls.

## Architecture

This is an Nx monorepo containing:

- `apps/api/` - API services (reserved for future use)
- `apps/agent-runtime/` - Agent runtime environment (reserved for future use)
- `apps/orchestrator/` - Core orchestration logic
- `libs/infra/` - Infrastructure components
- `libs/agent-client/` - Client library for agent communication

**Current Focus**: Migrating to n8n-based workflows. The custom UI approach has been deprecated.

## Development

### Prerequisites

- Node.js 20+
- npm

### Setup

```bash
# Install dependencies
npm ci

# Run linting
npm run lint

# Fix lint issues
npm run lint:fix

# Format code
npm run format

# Build all projects
npx nx run-many -t build

# Run tests
npx nx run-many -t test
```

## Project Status

This project is currently being refactored to use n8n as the primary workflow orchestration engine. The previous custom React-based UI has been removed in favor of n8n's built-in workflow designer.

## Documentation

- `docs/EXECUTIVE_SUMMARY.md` - High-level project overview
- `docs/QUICKSTART.md` - Getting started guide
- `CLAUDE.md` - Developer guidance for Claude Code

## Code Standards

- TypeScript strict mode
- ESLint + Prettier formatting
- Max complexity: 10
- Max lines per function: 50 (warning)
- Comprehensive type safety

## License

MIT
