# Workflow Orchestrator

An event-driven autonomous workflow platform for managing complex projects with AI agents.

## Vision

Workflow Orchestrator is designed to handle the complete lifecycle of project work, from ideation to execution, using autonomous AI agents that react to events in task management systems (like GitHub Issues).

## Architecture

The platform consists of three core layers:

### 1. Task Management Layer
- **Idea Capture**: Convert ideas into actionable tasks
- **Task Grooming**: Schedule, annotate, and organize tasks
- **Relationship Management**: Define dependencies, blockers, and task relationships
- **Metadata**: Track task status, assignments, priorities, and custom attributes

### 2. Runtime/Agent Layer
- **Autonomous Agents**: Self-directed agents using Claude Code or Claude Code SDK
- **Human-in-the-Loop**: Agents can request and wait for human intervention
- **Process Management**:
  - Visibility into active agents and subprocesses
  - Monitor what each process is doing
  - Background task execution
  - Multi-instance management
- **Orchestration**: Coordinate multiple agent instances working concurrently

### 3. MCP Tools Layer
- **API Tools**: External API integrations for task management, notifications, etc.
- **Local Tools**: Filesystem access, git operations, code analysis
- **Tool Registry**: Discover and manage available tools
- **Execution Context**: Shared context between tools and agents

## Design & Documentation

All design documentation, architecture decisions, and component diagrams are maintained in Notion:

**📋 [Agent Orchestration Platform - Design Documentation](https://www.notion.so/Agent-Orchestration-Platform-de01d330bc2645dfbe0cbd56cd171019)**

This repository contains:
- SDK implementation
- Runtime code
- ADRs (Architecture Decision Records) in `docs/adr/`
- Example workflows

## Status

🚧 **In Design Phase** - Architecture research complete. Ready for technical spike.

### Recent Updates

**November 2025**: Completed comprehensive research on orchestration platforms. **Recommendation: Adopt Temporal.io** for the Runtime/Agent Layer.

📄 **Read the Research**:
- [Executive Summary](docs/EXECUTIVE_SUMMARY.md) - 5-minute overview
- [Temporal Architecture](docs/architecture/temporal-orchestration-architecture.md) - Full technical specification
- [ADR 0002](docs/adr/0002-adopt-temporal-for-orchestration.md) - Architecture Decision Record
- [Quick Start Guide](docs/QUICKSTART.md) - Get running in 30 minutes
- [Research Report](docs/temporal-ai-orchestration-research.md) - Comprehensive state-of-the-art review

## Getting Started

### Prerequisites
- Python 3.9+
- Temporal CLI (`brew install temporal`)
- Anthropic API key

### Quick Start (30 minutes)

```bash
# 1. Install Temporal dev server
brew install temporal

# 2. Start Temporal (in one terminal)
temporal server start-dev

# 3. Install dependencies
pip install -e ".[dev]"

# 4. Start worker (in another terminal)
python worker.py

# 5. Trigger first workflow
curl -X POST http://localhost:8000/start-task \
  -H "Content-Type: application/json" \
  -d '{"task_id": "test-1", "task_spec": {"description": "Add type hints"}}'
```

See [Quick Start Guide](docs/QUICKSTART.md) for detailed instructions.

## Project Structure

```
workflow-orchestrator/
├── README.md                           # This file
├── docs/
│   ├── EXECUTIVE_SUMMARY.md           # 5-min overview of Temporal decision
│   ├── QUICKSTART.md                  # Get running in 30 minutes
│   ├── architecture/
│   │   └── temporal-orchestration-architecture.md  # Full technical spec
│   ├── temporal-ai-orchestration-research.md       # Comprehensive research
│   └── adr/                           # Architecture Decision Records
│       ├── 0001-use-notion-for-design-docs.md
│       └── 0002-adopt-temporal-for-orchestration.md
├── src/                                # Source code (coming soon)
│   ├── workflows/                      # Temporal workflows
│   ├── activities/                     # Temporal activities
│   ├── api/                            # GitHub webhook handlers
│   └── mcp/                            # MCP tool integration
├── worker.py                           # Temporal worker (coming soon)
├── examples/                           # Example workflows (coming soon)
└── tests/                              # Test suite (coming soon)
```

## Key Capabilities (Planned)

- ✅ Event-driven task processing
- ✅ Autonomous agent execution with human oversight
- ✅ Multi-agent coordination and parallelization
- ✅ Background process management
- ✅ Rich task relationship modeling
- ✅ MCP tool integration
- ✅ Real-time visibility into agent activities

## Contributing

This is a private repository. Design discussions happen in Notion, implementation happens here.

## License

_(To be determined)_
