# Architecture Diagrams - Visual Guide

This guide helps you navigate the architecture diagrams and understand what each one shows.

## Quick Visual Index

### 🎯 Start Here (High-Level)

```text
┌─────────────────────────────────────────────────┐
│  01. SYSTEM CONTEXT                             │
│  What: External view of the system              │
│  For: Executives, Stakeholders                  │
│  Shows: Users, external systems, boundaries     │
└─────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────┐
│  02. CONTAINER ARCHITECTURE                     │
│  What: Major containers and their relationships │
│  For: Architects, Tech Leads                    │
│  Shows: 3-layer architecture, databases, APIs   │
└─────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────┐
│  03. COMPONENT DIAGRAM                          │
│  What: Internal components of each container    │
│  For: Developers, Architects                    │
│  Shows: Activities, services, data flow         │
└─────────────────────────────────────────────────┘
```

### 🔄 Understanding Behavior

```text
┌─────────────────────────────────────────────────┐
│  04. TASK EXECUTION SEQUENCE                    │
│  What: Step-by-step single task flow           │
│  For: Developers, QA                            │
│  Shows: Timeline of interactions                │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│  05. MULTI-AGENT COORDINATION                   │
│  What: How multiple agents work together        │
│  For: Architects, Developers                    │
│  Shows: Parallel execution, dependencies        │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│  06. WORKFLOW STATE MACHINE                     │
│  What: All possible workflow states             │
│  For: Developers, QA                            │
│  Shows: State transitions, error paths          │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│  10. ACTIVITY DIAGRAM                           │
│  What: Agent execution process flow             │
│  For: Developers, QA                            │
│  Shows: Decision points, branches, loops        │
└─────────────────────────────────────────────────┘
```

### 💻 Implementation Details

```text
┌─────────────────────────────────────────────────┐
│  09. CLASS DIAGRAM                              │
│  What: Classes, interfaces, relationships       │
│  For: Developers                                │
│  Shows: Code structure, dependencies            │
└─────────────────────────────────────────────────┘
```

### 🚀 Deployment

```text
┌─────────────────────────────────────────────────┐
│  07. DEVELOPMENT DEPLOYMENT                     │
│  What: Local dev setup with Docker Compose     │
│  For: Developers, DevOps                        │
│  Shows: All services on laptop                  │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│  08. PRODUCTION DEPLOYMENT                      │
│  What: Kubernetes production architecture       │
│  For: DevOps, SRE, Architects                   │
│  Shows: Clusters, scaling, monitoring           │
└─────────────────────────────────────────────────┘
```

---

## Diagram Summaries

### 01. System Context Diagram (C4 Level 1)

**Purpose**: Show the big picture - what the system does and who/what interacts with it.

**Key Elements**:

- **Actors**: Developer (creates tasks), Admin (monitors)
- **Main System**: Workflow Orchestrator Platform
- **External Systems**: GitHub, Claude API, MCP Servers, Notifications

**Use When**:

- Explaining the project to non-technical stakeholders
- Writing proposals or presentations
- Onboarding new team members

**Key Insight**: The Workflow Orchestrator sits between GitHub (task source) and Claude API (agent execution),
coordinating everything.

---

### 02. Container Architecture (C4 Level 2)

**Purpose**: Show the major architectural containers and how they communicate.

**Key Elements**:

- **Task Management Layer**: Webhook API, Task Repository
- **Runtime/Agent Layer**: Temporal Server, Workers, Agent Executor
- **MCP Tools Layer**: Tool Registry, Tool Executor
- **Data Stores**: PostgreSQL (task DB, workflow DB)

**Use When**:

- Designing system architecture
- Planning deployment strategy
- Understanding data flows

**Key Insight**: Clean separation between task management (GitHub integration), orchestration (Temporal), and tool
execution (MCP).

---

### 03. Component Diagram (C4 Level 3)

**Purpose**: Show internal components of each container and their interactions.

**Key Elements**:

- **Webhook Components**: Handler, Starter, Validator
- **Activity Components**: Fetch Context, Execute Agent, Discover Tools, Apply Changes, Update Status
- **Agent Components**: Claude Client, Agent Loop, Tool Handler
- **MCP Components**: Tool Registry, Discovery, Execution Engine

**Use When**:

- Implementing specific components
- Understanding component responsibilities
- Debugging issues

**Key Insight**: Each activity is a separate component with clear responsibility. Agent Loop coordinates with both
Claude API and MCP Tools.

---

### 04. Task Execution Sequence

**Purpose**: Show the complete timeline of a single task execution from GitHub issue to completion.

**Key Elements**:

- **Phases**: Creation → Context Prep → Tool Discovery → Agent Execution → Approval → Apply Changes → Update
- **Participants**: User, GitHub, Webhook, Temporal, Workflow, Agent, Claude, MCP, Notification
- **Timing**: Shows which operations are sequential vs parallel

**Use When**:

- Understanding the happy path flow
- Debugging task execution issues
- Writing integration tests

**Key Insight**: Agent reasoning loop (agent ↔ Claude ↔ MCP) happens before any approval. Human only sees proposed
changes, not intermediate steps.

---

### 05. Multi-Agent Coordination Sequence

**Purpose**: Show how the system orchestrates multiple tasks with dependencies.

**Key Elements**:

- **Project Workflow**: Coordinates all tasks
- **Dependency Graph**: Tasks 1 & 2 (parallel), Task 3 (depends on 1 & 2)
- **Wave Execution**: Independent tasks run in parallel, dependent tasks wait

**Use When**:

- Implementing project-level orchestration
- Understanding parallelization
- Planning complex multi-task workflows

**Key Insight**: Temporal's child workflows enable true parallelism. Dependencies are managed at the project workflow level.

---

### 06. Workflow State Machine

**Purpose**: Show all possible states and transitions in the TaskExecutionWorkflow.

**Key Elements**:

- **States**: Initializing → Preparing → Discovering → Executing → Awaiting Approval → Applying → Updating → Completed
- **Error States**: Failed, Rejected, Timeout
- **Transitions**: Success paths and failure paths
- **Signals/Queries**: Shown as notes

**Use When**:

- Understanding workflow lifecycle
- Implementing error handling
- Writing state-based tests
- Debugging workflow issues

**Key Insight**: Awaiting Approval is the key state where workflow pauses. Multiple failure paths lead to different end states.

---

### 07. Development Deployment

**Purpose**: Show how everything runs on a developer's laptop for local development.

**Key Elements**:

- **Docker Compose**: All services containerized
- **Services**: Temporal Dev Server, PostgreSQL, Worker, API, Web UI
- **Local Resources**: Test repositories mounted
- **External**: ngrok tunnel for GitHub webhooks

**Use When**:

- Setting up local development
- Troubleshooting local issues
- Writing developer documentation

**Key Insight**: Complete system runs on laptop. ngrok tunnel allows GitHub webhooks to reach local API.

---

### 08. Production Deployment

**Purpose**: Show production Kubernetes architecture with scaling and monitoring.

**Key Elements**:

- **Temporal Cloud**: Managed orchestration (99.99% SLA)
- **Kubernetes Deployments**: API (3 pods), Workers (5 pods), Web (2 pods)
- **Autoscaling**: KEDA scales workers based on queue depth (2-20 pods)
- **Data Layer**: RDS PostgreSQL, ElastiCache Redis
- **Monitoring**: Prometheus, Grafana, Datadog

**Use When**:

- Planning production deployment
- Capacity planning
- Setting up monitoring
- Troubleshooting production issues

**Key Insight**: Workers autoscale based on Temporal queue depth. Temporal Cloud handles all orchestration complexity.

---

### 09. Class Diagram

**Purpose**: Show the object-oriented structure of the codebase.

**Key Elements**:

- **Workflows**: TaskExecutionWorkflow, ProjectOrchestrationWorkflow
- **Activities**: FetchTaskContext, ExecuteClaudeAgent, DiscoverMCPTools, ApplyChanges, UpdateTaskStatus
- **Domain Models**: TaskContext, AgentResult, Change, ToolDefinition
- **Components**: ClaudeAgent, AgentExecutor, MCPToolRegistry, ToolExecutor
- **Integrations**: GitHubClient, WebhookHandler

**Use When**:

- Implementing classes and interfaces
- Understanding relationships and dependencies
- Refactoring code structure
- Writing unit tests

**Key Insight**: Clear separation between workflows (orchestration), activities (work), and domain models (data).

---

### 10. Activity Diagram

**Purpose**: Show the step-by-step process of agent execution with decision points.

**Key Elements**:

- **Phases**: Mapped as swimlanes
- **Decision Points**: Valid event? Changes proposed? Approved? Timeout?
- **Loops**: Agent reasoning loop (repeat until complete)
- **Branches**: Approval paths, error paths

**Use When**:

- Understanding business logic flow
- Implementing conditional logic
- Writing acceptance tests
- Creating user documentation

**Key Insight**: Agent reasoning loop can iterate up to 10 times. Approval path has three outcomes: approved, rejected, timeout.

---

## Diagram Relationships

### How Diagrams Build on Each Other

```text
System Context (01)
    │
    └─▶ Shows WHAT the system does
        │
        ▼
Container Architecture (02)
    │
    └─▶ Shows HOW it's structured
        │
        ▼
Component Diagram (03)
    │
    └─▶ Shows WHAT'S INSIDE containers
        │
        ├─▶ Task Execution Sequence (04)
        │   │
        │   └─▶ Shows WHEN things happen
        │
        ├─▶ Workflow State Machine (06)
        │   │
        │   └─▶ Shows STATES & TRANSITIONS
        │
        ├─▶ Activity Diagram (10)
        │   │
        │   └─▶ Shows PROCESS FLOW
        │
        └─▶ Class Diagram (09)
            │
            └─▶ Shows CODE STRUCTURE
```

### Deployment Views

```text
Development (07) ──────────────▶ Production (08)
    │                               │
    │ Docker Compose                │ Kubernetes
    │ SQLite                        │ PostgreSQL RDS
    │ Single dev                    │ Multi-region
    │ ngrok tunnel                  │ Load balancer
```

---

## Reading Paths by Role

### For Decision Makers (30 min)

1. **01-system-context.puml** - Understand what the system does (5 min)
2. **02-container-architecture.puml** - See high-level structure (10 min)
3. **08-deployment-production.puml** - Understand production costs (10 min)
4. Review Executive Summary document (5 min)

### For Architects (2 hours)

1. **01-system-context.puml** - External view
2. **02-container-architecture.puml** - Layers and containers
3. **03-component-diagram.puml** - Component interactions
4. **04-sequence-task-execution.puml** - Interaction flows
5. **05-sequence-multi-agent.puml** - Coordination patterns
6. **06-state-workflow.puml** - State management
7. **08-deployment-production.puml** - Production architecture
8. **09-class-diagram.puml** - Code structure

### For Developers (3 hours)

1. **02-container-architecture.puml** - Understand layers
2. **03-component-diagram.puml** - Components to implement
3. **04-sequence-task-execution.puml** - How it all works
4. **06-state-workflow.puml** - Workflow states
5. **09-class-diagram.puml** - Classes and interfaces
6. **10-activity-diagram.puml** - Business logic flow
7. **07-deployment-development.puml** - Local setup
8. Review code examples in architecture doc

### For DevOps/SRE (1 hour)

1. **02-container-architecture.puml** - System components
2. **07-deployment-development.puml** - Dev environment
3. **08-deployment-production.puml** - Production setup
4. Focus on monitoring and scaling sections

### For QA/Testing (2 hours)

1. **04-sequence-task-execution.puml** - Happy path flow
2. **05-sequence-multi-agent.puml** - Multi-agent scenarios
3. **06-state-workflow.puml** - All states and error paths
4. **10-activity-diagram.puml** - Test scenarios
5. Create test cases from each diagram

---

## Common Questions Answered by Diagrams

**Q: How does a GitHub issue trigger an agent?**
→ See: 04-sequence-task-execution.puml (top section)

**Q: Where does human approval happen?**
→ See: 06-state-workflow.puml (AwaitingApproval state), 04-sequence-task-execution.puml (Human Approval section)

**Q: How do multiple agents coordinate?**
→ See: 05-sequence-multi-agent.puml (Wave 1 & Wave 2)

**Q: What happens when something fails?**
→ See: 06-state-workflow.puml (Failed, Rejected, Timeout states)

**Q: How does the agent call tools?**
→ See: 03-component-diagram.puml (Agent Loop → Tool Handler → Tool Execution)

**Q: What's running in production?**
→ See: 08-deployment-production.puml (all pods, databases, monitoring)

**Q: How do I set up locally?**
→ See: 07-deployment-development.puml (Docker Compose services)

**Q: What are all the components?**
→ See: 03-component-diagram.puml (complete component list)

**Q: What classes do I need to implement?**
→ See: 09-class-diagram.puml (all classes and relationships)

---

## Viewing the Diagrams

### Online (Easiest)

1. Go to <https://www.plantuml.com/plantuml/uml/>
2. Open any `.puml` file in this directory
3. Copy entire contents
4. Paste into online editor
5. View rendered diagram

### VS Code (Recommended for Development)

1. Install "PlantUML" extension by jebbs
2. Open any `.puml` file
3. Press `Alt+D` (Windows/Linux) or `Option+D` (Mac)
4. Preview pane shows diagram
5. Edit and see changes in real-time

### Command Line (For CI/CD)

```bash
# Install PlantUML
brew install plantuml  # macOS
apt install plantuml   # Linux

# Generate PNGs
plantuml diagrams/*.puml

# Generate SVGs (better for web)
plantuml -tsvg diagrams/*.puml

# Generate all to output directory
plantuml -o ../rendered diagrams/*.puml
```

### Docker (No Installation)

```bash
docker run --rm \
  -v $(pwd):/data \
  plantuml/plantuml:latest \
  /data/diagrams/*.puml
```

---

## Updating Diagrams

When architecture changes:

1. **Update relevant .puml file(s)**
2. **Test rendering** (VS Code or online)
3. **Update this guide** if behavior changes
4. **Regenerate images** (if committing PNGs/SVGs)
5. **Update architecture doc** to reference new diagrams
6. **Create ADR** if major architectural change

---

## Tips for Reading PlantUML

### Common Symbols

- `[]` = Component
- `()` = Interface
- `{}` = Package/Boundary
- `database` = Database
- `cloud` = External system
- `actor` = Human user
- `--` = Association
- `..>` = Dependency (dashed)
- `-->` = Flow/Message (directed)

### Sequence Diagrams

- `→` = Synchronous call
- `-->` = Return
- `↔` = Bidirectional
- `par/else/end` = Parallel execution
- `loop/end` = Loop
- `alt/else/end` = Conditional

### State Diagrams

- `[*]` = Start/End state
- `→` = Transition
- `entry/` = On entering state
- `do/` = While in state
- `exit/` = On leaving state

---

## Next Steps

1. **Browse diagrams** in recommended order for your role
2. **Ask questions** - create issues for unclear diagrams
3. **Propose improvements** - submit PRs for diagram updates
4. **Use in docs** - reference diagrams in code comments, ADRs
5. **Present** - use for architecture reviews and onboarding

**Need help?** Check [diagrams/README.md](./diagrams/README.md) for more details.
