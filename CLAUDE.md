# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Workflow Orchestrator is a platform for orchestrating autonomous AI agents (Claude Code/SDK) to execute coding tasks.
It uses **Temporal.io** for durable workflow execution and integrates deeply with **Claude Code's hook lifecycle**
for security and control.

**Key characteristics:**

- Nx monorepo (currently in design/early implementation phase)
- Temporal-based orchestration with Python workflows/activities
- GitHub Issues as task source
- Human-in-the-loop approval gates
- Centralized tool registry with security boundaries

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

See `docs/architecture/system-architecture-v2.md` for the current architecture.

### Core Components

**Control Plane:**

- Task Manager - receives GitHub issues, tracks dependencies
- Workflow Engine - Temporal-based orchestration
- Policy Engine - enforces security boundaries

**Execution Plane:**

- Agent Pool - manages Claude Code instances
- Tool Registry - centralized, role-based tool access
- Hook Processor - intercepts agent actions via Claude Code hooks

**Observation Plane:**

- Audit Log, Metrics, Alerts

### Security Model (4 Layers)

1. **Network Isolation** - sandboxed execution (dev containers)
2. **Tool Policy** - centralized registry with role-based access
3. **Hook Enforcement** - PreToolUse/PostToolUse validation
4. **Human Approval** - high-risk operations gated

### Key Design Decisions

- **Orchestration**: Temporal workflows with Python SDK
- **Token budget**: Uniform distribution across agents
- **Multi-repo tasks**: GitHub issue dependencies
- **Notifications**: Event bus abstraction with pluggable channels (CLI ref impl first)

## Code Standards

**ESLint rules enforced:**

- `complexity: 10` max cyclomatic complexity
- `max-lines-per-function: 50` (warning)
- `@typescript-eslint/no-explicit-any: error`
- `import/order` with newlines between groups
- Prettier formatting required

## Documentation Structure

```text
docs/
├── architecture/
│   ├── system-architecture-v2.md    # Current architecture (start here)
│   └── temporal-orchestration-architecture.md  # Detailed Temporal patterns
├── adr/                             # Architecture Decision Records
├── design/                          # Component design docs
├── EXECUTIVE_SUMMARY.md             # High-level overview
└── QUICKSTART.md                    # Getting started guide
```

## Key Files

- `docs/architecture/system-architecture-v2.md` - main architecture reference
- `docs/adr/0002-adopt-temporal-for-orchestration.md` - why Temporal
- `eslint.config.mjs` - linting configuration
- `.github/workflows/ci.yml` - CI pipeline
