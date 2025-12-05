# Architecture Diagrams

This directory contains comprehensive UML diagrams visualizing the Workflow Orchestrator architecture.

## Diagram Overview

### System Architecture (C4 Model)

1. **01-system-context.puml** - System Context (C4 Level 1)
   - Shows the Workflow Orchestrator system and its external dependencies
   - Actors: Developers, Admins
   - External systems: GitHub, Claude API, MCP Servers, Notification Services

2. **02-container-architecture.puml** - Container Architecture (C4 Level 2)
   - Three-layer architecture breakdown
   - Task Management Layer, Runtime/Agent Layer, MCP Tools Layer
   - Databases and data flows between containers

3. **03-component-diagram.puml** - Component Diagram (C4 Level 3)
   - Detailed components within each container
   - Activities, services, and their interactions
   - Data flow through the system

### Behavioral Diagrams

1. **04-sequence-task-execution.puml** - Single Task Execution Sequence
   - Complete flow from GitHub issue creation to completion
   - Shows all interactions: Webhook → Temporal → Agent → Claude → MCP → Approval → GitHub
   - Timeline of a single autonomous agent task

2. **05-sequence-multi-agent.puml** - Multi-Agent Coordination Sequence
   - Project-level orchestration with dependencies
   - Parallel execution of independent tasks
   - Sequential execution of dependent tasks

3. **06-state-workflow.puml** - Workflow State Machine
   - All states in the TaskExecutionWorkflow lifecycle
   - State transitions and conditions
   - Error handling paths

4. **10-activity-diagram.puml** - Agent Execution Activity Diagram
   - Step-by-step agent execution process
   - Decision points and branches
   - Human-in-the-loop approval flow

### Implementation Diagrams

1. **09-class-diagram.puml** - Class Diagram
   - Workflows, Activities, Domain Models
   - Agent components and MCP integration
   - Relationships and dependencies

### Deployment Diagrams

1. **07-deployment-development.puml** - Development Deployment
   - Docker Compose local setup
   - All services running on developer laptop
   - ngrok tunnel for GitHub webhooks

2. **08-deployment-production.puml** - Production Deployment (Kubernetes)
   - Kubernetes cluster with Temporal Cloud
   - Autoscaling workers with KEDA
   - Monitoring and observability stack

## Viewing the Diagrams

### Online Viewers

**PlantUML Online Editor**: <https://www.plantuml.com/plantuml/uml/>

1. Copy the contents of any `.puml` file
2. Paste into the online editor
3. View the rendered diagram

**VS Code Extension**:

- Install "PlantUML" extension by jebbs
- Open any `.puml` file
- Press `Alt+D` (or `Option+D` on Mac) to preview

### Local Rendering

**Install PlantUML**:

```bash
# macOS
brew install plantuml

# Generate PNG from PUML
plantuml diagrams/*.puml

# Generate SVG
plantuml -tsvg diagrams/*.puml
```

**Using Docker**:

```bash
docker run --rm -v $(pwd):/data plantuml/plantuml:latest /data/*.puml
```

## Diagram Categories

### For Decision Makers

Start with these high-level views:

- `01-system-context.puml` - What the system does
- `02-container-architecture.puml` - How it's structured
- `08-deployment-production.puml` - How it runs in production

### For Developers

These show implementation details:

- `03-component-diagram.puml` - Components to implement
- `04-sequence-task-execution.puml` - How components interact
- `09-class-diagram.puml` - Classes and interfaces
- `10-activity-diagram.puml` - Execution flow

### For DevOps/SRE

Deployment and operations:

- `07-deployment-development.puml` - Local dev setup
- `08-deployment-production.puml` - Production Kubernetes architecture
- `02-container-architecture.puml` - Container relationships

### For Architects

Complete system understanding:

- All diagrams (review in numerical order)
- Focus on `02-container-architecture.puml` for layer separation
- Review `05-sequence-multi-agent.puml` for coordination patterns

## Key Insights from Diagrams

### 1. Three-Layer Architecture

The system cleanly separates concerns:

- **Task Management**: GitHub integration, event handling
- **Runtime/Agent**: Temporal workflows, Claude agent execution
- **MCP Tools**: Tool discovery and execution

### 2. Event-Driven Flow

```text
GitHub Event → Webhook → Temporal Workflow → Agent Activities → MCP Tools
```

### 3. Human-in-the-Loop Pattern

Workflow pauses with `wait_condition` for human approval:

- Sends notification
- Waits up to 48 hours
- Resumes on signal (approve/reject)

### 4. Scalability Strategy

- **Development**: Docker Compose (all on laptop)
- **Production**: Kubernetes with KEDA autoscaling
  - Workers scale 2-20 pods based on queue depth
  - Temporal Cloud handles orchestration

### 5. Failure Recovery

All activities have:

- Retry policies (exponential backoff)
- Timeouts (appropriate per operation)
- Error states in state machine

## Diagram Conventions

### PlantUML Syntax

- `[]` - Component
- `()` - Interface
- `{}` - Package
- `--` - Association
- `..>` - Dependency
- `*--` - Composition
- `o--` - Aggregation
- `<|--` - Inheritance

### Color Coding (when rendered)

- Blue - Internal components
- Green - External services
- Gray - Databases
- Orange - User-facing components

## Updating Diagrams

When architecture changes:

1. **Update relevant .puml files**
2. **Regenerate images** (if committing images):

   ```bash
   plantuml -tsvg diagrams/*.puml
   ```

3. **Update this README** if new diagrams added
4. **Reference in ADRs** when making architecture decisions

## Related Documentation

- [Temporal Orchestration Architecture](../temporal-orchestration-architecture.md) - Full technical specification
- [Executive Summary](../../EXECUTIVE_SUMMARY.md) - High-level overview
- [ADR 0002](../../adr/0002-adopt-temporal-for-orchestration.md) - Decision record

## Questions?

For questions about specific diagrams or to request new visualizations, open an issue in the repository.

---

**Generated**: November 2025
**Tools**: PlantUML
**Status**: Complete - reflects proposed architecture
