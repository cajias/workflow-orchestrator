# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Workflow Orchestrator is a platform for orchestrating autonomous AI agents (Claude Code/SDK) to execute coding tasks.
It uses **n8n** as the workflow orchestration engine with plans for integration with Claude Code's hook lifecycle
for security and control.

**Key characteristics:**

- Nx monorepo
- n8n-based workflow orchestration (pivoted from custom UI)
- GitHub Issues as task source
- Human-in-the-loop approval gates
- Focus on composable, low-code workflow design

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

# Check formatting
npm run format:check

# Run all builds (Nx)
npx nx run-many -t build

# Run all tests (Nx)
npx nx run-many -t test

# Visualize project graph
npx nx graph
```

## Architecture

**Note**: The project has pivoted from a custom UI to n8n-based orchestration. Previous architecture documentation has been removed.

### Current Structure

This is an Nx monorepo with:

- `apps/api/` - API services (reserved for future use)
- `apps/agent-runtime/` - Agent runtime environment (reserved for future use)
- `apps/orchestrator/` - Core orchestration logic
- `libs/infra/` - Infrastructure as code
- `libs/agent-client/` - Client library for agent communication

### Integration Points

- n8n workflows for orchestration
- GitHub Issues as task source
- Claude Code SDK for agent execution
- Potential Temporal.io integration for durable workflows

## Code Standards

**ESLint rules enforced:**

- `complexity: 10` max cyclomatic complexity
- `max-lines-per-function: 50` (warning)
- `@typescript-eslint/no-explicit-any: error`
- `import/order` with newlines between groups
- Prettier formatting required

## Documentation

```text
docs/
├── EXECUTIVE_SUMMARY.md             # High-level overview
├── QUICKSTART.md                    # Getting started guide
└── implementation-plan-workflow-editor-v2.md  # Legacy workflow editor plan
```

## Key Files

- `README.md` - project overview and setup instructions
- `CLAUDE.md` - this file, guidance for AI assistants
- `eslint.config.mjs` - linting configuration
- `.github/workflows/ci.yml` - CI pipeline
- `package.json` - dependencies and scripts
