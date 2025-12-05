# Temporal Orchestration Architecture for Workflow Orchestrator

## State-of-the-Art Review & Implementation Guide

**Date:** November 21, 2025
**Status:** Architecture Recommendation
**Author:** AI Research & Design Team

---

## Executive Summary

This document provides a comprehensive state-of-the-art review of using **Temporal.io** to orchestrate
**Claude Code instances** and **Claude Agent SDK applications** for the Workflow Orchestrator platform.
The analysis concludes that Temporal is exceptionally well-suited for this use case and provides a minimal,
scalable architecture.

### Key Findings

✅ **Temporal + Claude Agents**: Proven pattern with production examples from OpenAI, Anthropic ecosystem
✅ **Minimal Start**: Can begin with ~300 lines of Python code and single dev server
✅ **Human-in-the-Loop**: Native signal/query patterns perfectly match your requirements
✅ **Scalability**: Grows from laptop development to production-grade infrastructure
✅ **State of the Art**: Recent integrations (OpenAI Agents SDK, Pydantic AI, MCP) validate approach

### Recommendation

**Adopt Temporal** as the orchestration layer for the Workflow Orchestrator platform using:

- **Language**: Python (best LLM ecosystem, familiar to AI developers)
- **Architecture**: Event-driven workflows with human approval gates
- **Deployment**: Start with dev server, scale to Temporal Cloud or self-hosted Kubernetes

---

## Table of Contents

1. [State of the Art Review](#1-state-of-the-art-review)
2. [Architecture for Workflow Orchestrator](#2-architecture-for-workflow-orchestrator)
3. [Minimal Implementation Roadmap](#3-minimal-implementation-roadmap)
4. [Integration Patterns](#4-integration-patterns)
5. [Scalability & Production](#5-scalability--production)
6. [Decision Rationale](#6-decision-rationale)

---

## 1. State of the Art Review

### Recent Developments (2024-2025)

#### OpenAI Agents SDK Integration (Sept 2025)

- **Public Preview**: Native Temporal support for OpenAI agents
- **Key Features**: Durable execution, automatic LLM retry, conversation state persistence
- **Pattern**: Every agent invocation wrapped in Temporal Activity
- **Validation**: OpenAI uses Temporal internally for async workflows and image generation

#### Pydantic AI + Temporal

- **Type-Safe Agents**: Structured agent definitions with full type safety
- **Multi-LLM Support**: Works with Claude (Anthropic), GPT-4 (OpenAI), via LiteLLM
- **Durability**: Native Temporal integration for reliable agent execution

#### Model Context Protocol (MCP) Integration

- **Durable MCP Tools**: Long-running MCP tool execution with state persistence
- **Resource Management**: MCP resources as Temporal activities
- **Tool Discovery**: Dynamic tool registry integration

#### Production Adoption Examples

##### 1. OpenAI Internal Use

- Asynchronous workflows and operations at scale
- Image generation features powered by Temporal
- Multi-step workflows with automatic recovery

##### 2. Ambient Trading Agents (Temporal Case Study)

- Three coordinated agents (Broker, Execution, Judge)
- Temporal Schedules for proactive execution
- Signals for inter-agent communication
- Long-running workflows as "agent actors"

##### 3. Anthropic Ecosystem

- `mcp-agent` framework implements "Building Effective Agents" patterns
- Pause/resume/recovery for sophisticated workflows
- Multi-agent research systems

### Why Temporal Excels for AI Orchestration

| Capability            | Traditional Systems             | Temporal                            |
| --------------------- | ------------------------------- | ----------------------------------- |
| **State Persistence** | Manual checkpointing, databases | Automatic event sourcing            |
| **Failure Recovery**  | Custom retry logic, lost work   | Replay from exact failure point     |
| **Human-in-Loop**     | Polling, webhooks, timeouts     | Native signals with wait conditions |
| **Long-Running**      | Complex job queues              | Workflows can run indefinitely      |
| **Observability**     | Custom logging, monitoring      | Built-in event history, UI          |
| **Multi-Agent**       | Manual coordination             | Child workflows, signals, queries   |

### Comparison with Alternatives

| Framework      | Durability | Human-in-Loop | State Management | Agent-Specific | Setup Complexity | CI/CD Integration | Caching |
| -------------- | ---------- | ------------- | ---------------- | -------------- | ---------------- | ----------------- | ------- |
| **Temporal**   | 5/5        | 5/5           | 5/5              | 3/5            | 3/5              | 3/5               | 3/5     |
| **Dagger**     | 2/5        | 2/5           | 2/5              | 3/5            | 3/5              | 5/5               | 5/5     |
| **LangGraph**  | 3/5        | 2/5           | 4/5              | 5/5            | 4/5              | 2/5               | 3/5     |
| **Dagster**    | 4/5        | 3/5           | 3/5              | 2/5            | 2/5              | 4/5               | 4/5     |
| **Airflow**    | 3/5        | 2/5           | 2/5              | 1/5            | 2/5              | 4/5               | 2/5     |
| **Plain Code** | 1/5        | 2/5           | 1/5              | 1/5            | 5/5              | 2/5               | 1/5     |

#### Framework Descriptions

**Temporal**: Durable execution platform with event sourcing, designed for long-running workflows
that must survive failures. Excellent for human-in-the-loop and multi-agent coordination.
Proven with OpenAI Agents SDK.

**Dagger**: Container-native workflow runtime (by Docker creators) with native LLM integration.
Excels at CI/CD, reproducible environments, and intelligent caching. Best for bounded workflows
(minutes to hours) with strong CI/CD requirements.

**LangGraph**: Agent-specific graph framework with stateful execution. Purpose-built for LLM
applications with complex agent reasoning patterns. Limited durability and human approval support.

**Dagster**: Data orchestration platform with software-defined assets. Strong for data pipelines
and batch processing. Moderate agent support and human interaction capabilities.

**Airflow**: Battle-tested DAG-based scheduler for batch workflows. Primarily for data pipelines.
Limited state management and human approval patterns.

**Plain Code**: Custom implementation. Maximum flexibility but requires building all orchestration
primitives yourself.

#### Key Tradeoffs

| Need                            | Best Option     | Why                                                     |
| ------------------------------- | --------------- | ------------------------------------------------------- |
| **Never lose agent progress**   | Temporal        | Automatic state persistence, replay from failure point  |
| **Wait for human approval**     | Temporal        | Native signals and wait conditions                      |
| **Multi-agent coordination**    | Temporal        | Child workflows, signals, queries                       |
| **Reproducible environments**   | Dagger          | Built-in containerization guarantees exact dependencies |
| **CI/CD integration**           | Dagger          | Purpose-built for software delivery pipelines           |
| **Intelligent caching**         | Dagger          | Automatic caching of operations and LLM calls           |
| **Agent-specific patterns**     | LangGraph       | Purpose-built for LLM agent reasoning graphs            |
| **Data pipeline orchestration** | Dagster/Airflow | Mature platforms for batch data processing              |

**Verdict**: Temporal provides the best balance of durability, human interaction, and production
readiness for coding agents. **Dagger is strong alternative if CI/CD integration and
containerization are primary requirements**, but lacks durability and human-in-the-loop support
essential for long-running agent workflows.

**Hybrid Approach**: Consider Temporal for orchestration with Dagger modules for containerized
execution of specific activities - combining Temporal's durability with Dagger's reproducibility.

### Deep Dive: Dagger for AI Agent Orchestration

Dagger emerged as a workflow orchestration option in 2024 with native LLM integration.
Here's a detailed evaluation:

#### What is Dagger?

Dagger is an open-source runtime for composable workflows, created by the founders of Docker.
It transforms code into containerized operations that run in isolated, reproducible environments.

**Core Philosophy**: "CI/CD as code that runs anywhere"
**Latest Development**: Native LLM primitive (v0.18+, experimental)
**Primary Strength**: Container-native execution with intelligent caching

#### Strengths for AI Agents

**1. Reproducibility** ⭐⭐⭐⭐⭐

- Every agent execution runs in defined container with exact dependencies
- Eliminates "works on my machine" problems
- Test agent workflows locally before deploying
- Example: Agent requiring Python 3.11, Node.js 20, git - Dagger guarantees exact environment

**2. CI/CD Integration** ⭐⭐⭐⭐⭐

- Purpose-built for software delivery pipelines
- Native integration with GitHub Actions, GitLab CI, Jenkins, Argo
- Agents can generate code → run tests → deploy seamlessly
- Unified workflow from code generation to production

**3. Intelligent Caching** ⭐⭐⭐⭐⭐

- Automatic caching of LLM responses and API calls
- Content-addressable storage - only rebuilds what changed
- Can significantly reduce costs on repeated agent runs
- Example: Agent analyzing codebase only processes changed files on subsequent runs

**4. Local Development** ⭐⭐⭐⭐⭐

- Run entire agent workflow on laptop identically to production
- Fast feedback loops with intelligent caching
- No cloud resources needed during development

**5. Multi-Language Ecosystem** ⭐⭐⭐⭐

- Mix Python AI libraries with Go services with TypeScript tools
- Universal type system connects across languages
- Agents can invoke best tool for each subtask regardless of language

#### Critical Limitations

**1. Limited Durability** ⭐⭐

- Workflows are ephemeral - no built-in state persistence across runs
- If workflow crashes, restart from beginning (not mid-point)
- Not suitable for workflows running hours/days
- **Impact**: Agent taking hours for large refactoring loses all progress on crash

**2. Weak Human-in-the-Loop** ⭐⭐

- No native patterns for approval gates or human interaction
- Must implement polling or webhooks manually
- Workflows can't naturally "pause and wait" for input
- **Impact**: Approval before applying changes requires custom state management

**3. No Multi-Agent Coordination** ⭐⭐

- No parent/child workflow relationships
- No built-in agent-to-agent communication
- Must use external message queues or shared state
- **Impact**: Orchestrating 3+ agents requires significant custom code

**4. Experimental AI Features** ⭐⭐

- LLM integration very new (v0.18, marked experimental)
- Limited production examples
- May have breaking changes
- **Impact**: Early adopter risk, less proven than Temporal for AI workloads

#### When to Choose Dagger

Choose Dagger if:

- CI/CD is core to your workflow (agents generate, test, deploy code)
- Containerization is essential (need reproducible environments)
- Workflows are bounded (minutes to 2 hours)
- Intelligent caching is critical (LLM costs are major concern)
- Local-first development is priority

Choose Temporal if:

- Durability is non-negotiable (expensive operations, can't lose progress)
- Human-in-the-loop is essential (approval workflows)
- Long-running workflows (hours to days)
- Multi-agent coordination is complex (3+ agents with dependencies)
- Mission-critical systems (exactly-once guarantees, audit trails)

#### Hybrid Architecture Pattern

```text
Temporal Workflow (Orchestration Layer)
├─ Activity 1: Analyze codebase
│  └─ Calls Dagger module (containerized analysis)
├─ Activity 2: Wait for approval (Temporal signal)
├─ Activity 3: Generate code
│  └─ Calls Dagger module (containerized generation)
└─ Activity 4: Deploy
   └─ Calls Dagger CI/CD pipeline
```

**Benefits**:

- Temporal provides durability, human-in-loop, multi-agent coordination
- Dagger provides reproducible, containerized execution of each step
- Best of both worlds

**Tradeoff**: Complexity of running two systems

---

## 2. Architecture for Workflow Orchestrator

### Architecture Diagrams

Complete architecture diagrams are embedded below. Each diagram is rendered natively in Notion
using Mermaid.

#### System Context Diagram

```mermaid
%% System Context Diagram (C4 Level 1)
%% Workflow Orchestrator - System Context

graph TB
    subgraph External["External Actors & Systems"]
        User["👤 Developer<br/>Creates tasks and<br/>approves changes"]
        Admin["👤 Admin<br/>Configures and monitors<br/>the system"]
        GitHub["📦 GitHub<br/>Task management<br/>(Issues, PRs)"]
        ClaudeAPI["🤖 Claude API<br/>Anthropic's Claude<br/>LLM service"]
        MCPServers["🔧 MCP Servers<br/>Tool servers providing<br/>code operations"]
        Notification["📧 Notification Services<br/>Email, Slack, etc."]
    end

    subgraph System["Workflow Orchestrator Platform"]
        Orchestrator["⚙️ Workflow Orchestrator<br/>Orchestrates autonomous AI agents
<br/>to execute coding tasks"]
    end

    User -->|Creates issues,<br/>reviews changes| GitHub
    User -->|Approves/rejects<br/>proposed changes| Orchestrator
    Admin -->|Monitors workflows,<br/>configures agents| Orchestrator

    GitHub -->|Sends webhooks<br/>when issues labeled| Orchestrator

    Orchestrator -->|Executes agent<br/>reasoning| ClaudeAPI
    Orchestrator -->|Invokes tools<br/>(git, file ops)| MCPServers
    Orchestrator -->|Updates issues,<br/>creates PRs| GitHub
    Orchestrator -->|Sends approval<br/>requests| Notification

    classDef external fill:#e1f5ff,stroke:#0066cc,stroke-width:2px
    classDef system fill:#fff4e6,stroke:#ff9800,stroke-width:3px
    classDef user fill:#e8f5e9,stroke:#4caf50,stroke-width:2px

    class GitHub,ClaudeAPI,MCPServers,Notification external
    class Orchestrator system
    class User,Admin user
```

---

#### Container Architecture

```mermaid
%% Container Architecture (C4 Level 2)
%% Workflow Orchestrator - Container Architecture

graph TB
    User["👤 Developer"]

    subgraph TaskLayer["Task Management Layer"]
        WebhookAPI["📥 Webhook API<br/>(FastAPI)<br/>Receives GitHub<br/>webhook events"]
        TaskRepo[("💾 Task Repository<br/>(PostgreSQL)<br/>Stores task metadata,<br/>dependencies")]
    end

    subgraph RuntimeLayer["Runtime/Agent Layer"]
        TemporalServer["⚡ Temporal Server<br/>(Go)<br/>Workflow orchestration<br/>engine"]
        Workers["🔄 Temporal Workers<br/>(Python)<br/>Execute workflows<br/>and activities"]
        AgentExec["🤖 Agent Executor<br/>(Python)<br/>Executes Claude agents<br/>with MCP tools"]
        WorkflowDB[("💾 Workflow Database<br/>(PostgreSQL)<br/>Event history and<br/>workflow state")]
    end

    subgraph MCPLayer["MCP Tools Layer"]
        MCPRegistry["📋 MCP Tool Registry<br/>(Python)<br/>Discovers and manages<br/>available tools"]
        ToolExec["🔧 Tool Executor<br/>(Python)<br/>Executes MCP tool<br/>invocations"]
    end

    subgraph UI["User Interfaces"]
        WebUI["💻 Web UI<br/>(React)<br/>View workflows,<br/>approve changes"]
        TemporalUI["📊 Temporal Web UI<br/>(Go/React)<br/>Monitor workflow<br/>execution"]
    end

    GitHub["📦 GitHub"]
    ClaudeAPI["🤖 Claude API"]
    MCPServers["🔧 MCP Servers"]

    User -->|Creates issues| GitHub
    User -->|Approves changes| WebUI
    User -->|Monitors workflows| TemporalUI

    GitHub -->|Webhook events| WebhookAPI
    WebhookAPI -->|Store task data| TaskRepo
    WebhookAPI -->|Start workflow| TemporalServer

    TemporalServer -->|Persist events| WorkflowDB
    TemporalServer -->|Schedule activities| Workers
    Workers -->|Execute agent| AgentExec
    Workers -->|Fetch context| TaskRepo

    AgentExec -->|LLM requests| ClaudeAPI
    AgentExec -->|Discover tools| MCPRegistry
    AgentExec -->|Execute tools| ToolExec

    ToolExec -->|Invoke tools| MCPServers
    MCPRegistry -->|Query capabilities| MCPServers

    Workers -->|Update issues| GitHub
    WebUI -->|Send signals| TemporalServer

    classDef taskLayer fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    classDef runtimeLayer fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef mcpLayer fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef ui fill:#e8f5e9,stroke:#388e3c,stroke-width:2px
    classDef external fill:#ffebee,stroke:#c62828,stroke-width:2px
    classDef db fill:#fce4ec,stroke:#c2185b,stroke-width:2px

    class WebhookAPI,TaskRepo taskLayer
    class TemporalServer,Workers,AgentExec,WorkflowDB runtimeLayer
    class MCPRegistry,ToolExec mcpLayer
    class WebUI,TemporalUI ui
    class GitHub,ClaudeAPI,MCPServers external
```

---

#### Task Execution Sequence

```mermaid
%% Task Execution Workflow - Sequence Diagram
%% Complete flow from GitHub issue creation to completion

sequenceDiagram
    actor User
    participant GitHub
    participant Webhook as Webhook API
    participant Temporal as Temporal Server
    participant Workflow
    participant Agent as Agent Activity
    participant Claude as Claude API
    participant MCP as MCP Tools
    participant Notify as Notification

    Note over User,Notify: Task Creation Phase
    User->>GitHub: Create issue with<br/>"agent-task" label
    GitHub->>Webhook: POST /webhooks/github<br/>(issue labeled event)
    Webhook->>Webhook: Validate event
    Webhook->>Temporal: Start TaskExecutionWorkflow
    Temporal->>Workflow: Create workflow instance

    Note over User,Notify: Context Preparation Phase
    Workflow->>Agent: execute_activity<br/>(fetch_task_context)
    Agent->>GitHub: GET /issues/:id
    GitHub-->>Agent: Issue details
    Agent-->>Workflow: Context data

    Note over User,Notify: Tool Discovery Phase
    Workflow->>Agent: execute_activity<br/>(discover_mcp_tools)
    Agent->>MCP: Query available tools
    MCP-->>Agent: Tool definitions
    Agent-->>Workflow: Available tools

    Note over User,Notify: Agent Execution Phase
    Workflow->>Agent: execute_activity<br/>(execute_claude_agent)
    Agent->>Claude: Create message with tools
    Claude-->>Agent: Thinking + tool calls

    loop Agent Reasoning Loop (max 10 iterations)
        Agent->>MCP: Execute tool
        MCP-->>Agent: Tool result
        Agent->>Claude: Continue with tool results
        Claude-->>Agent: Next step or completion
    end

    Agent-->>Workflow: Agent result with<br/>proposed changes

    Note over User,Notify: Human Approval Phase
    Workflow->>Workflow: Store proposed changes
    Workflow->>Agent: execute_activity<br/>(notify_approval_needed)
    Agent->>Notify: Send notification
    Notify-->>User: Email/Slack notification

    Workflow->>Workflow: wait_condition<br/>(approval_received, 48h)

    User->>Webhook: POST /approve<br/>{workflow_id, decision: true}
    Webhook->>Temporal: Send signal<br/>(approve_changes)
    Temporal->>Workflow: Signal received
    Workflow->>Workflow: approval_received = true

    Note over User,Notify: Apply Changes Phase
    alt Approved
        Workflow->>Agent: execute_activity<br/>(apply_changes)
        Agent->>GitHub: Create PR or commit
        GitHub-->>Agent: PR created
        Agent-->>Workflow: Changes applied
    else Rejected
        Workflow->>Workflow: Log rejection
    end

    Note over User,Notify: Update Task Phase
    Workflow->>Agent: execute_activity<br/>(update_task_status)
    Agent->>GitHub: POST /issues/:id/comments
    Agent->>GitHub: Update labels
    Agent-->>Workflow: Task updated

    Workflow-->>Temporal: Workflow complete
    Temporal-->>User: View results in<br/>Temporal UI
```

---

#### Multi-Agent Coordination

```mermaid
%% Multi-Agent Coordination - Sequence Diagram
%% Project-level orchestration with dependencies

sequenceDiagram
    participant GitHub
    participant Temporal as Temporal Server
    participant ProjectWF as Project Orchestration Workflow
    participant Task1 as Task 1 Workflow
    participant Task2 as Task 2 Workflow
    participant Task3 as Task 3 Workflow
    participant Agent as Agent Activities

    Note over GitHub,Agent: Project Initialization
    GitHub->>Temporal: Webhook: Project<br/>initialization event
    Temporal->>ProjectWF: Create workflow instance
    ProjectWF->>Agent: fetch_project_tasks(project_id)
    Agent-->>ProjectWF: List of tasks with dependencies

    ProjectWF->>ProjectWF: Build dependency graph:<br/>Task 1 (independent)<br/>
Task 2 (independent)<br/>Task 3 (depends on 1, 2)

    Note over GitHub,Agent: Wave 1: Parallel Execution
    par Execute Tasks 1 & 2 in parallel
        ProjectWF->>Task1: start_child_workflow<br/>(TaskExecutionWorkflow)
        Task1->>Agent: Execute agent for Task 1
        Agent-->>Task1: Result 1
        Task1-->>ProjectWF: Completed
    and
        ProjectWF->>Task2: start_child_workflow<br/>(TaskExecutionWorkflow)
        Task2->>Agent: Execute agent for Task 2
        Agent-->>Task2: Result 2
        Task2-->>ProjectWF: Completed
    end

    Note over GitHub,Agent: Wave 2: Dependent Task
    ProjectWF->>Task3: start_child_workflow<br/>(TaskExecutionWorkflow,
<br/>context={depends_on: [1, 2]})
    Task3->>Agent: Execute agent for Task 3<br/>(with Task 1 & 2 results)
    Agent-->>Task3: Result 3
    Task3-->>ProjectWF: Completed

    Note over GitHub,Agent: Project Completion
    ProjectWF->>ProjectWF: Aggregate results
    ProjectWF->>Agent: update_project_status<br/>(project_id, results)
    Agent->>GitHub: Update project board
    Agent-->>ProjectWF: Updated
    ProjectWF-->>Temporal: Project workflow complete
```

---

#### Workflow State Machine

```mermaid
%% Workflow State Machine
%% Task Execution Workflow - All States and Transitions

stateDiagram-v2
    [*] --> Initializing

    Initializing: entry / task_id = null
    Initializing: entry / agent_status = "initializing"
    Initializing --> PreparingContext: workflow.run() called

    PreparingContext: entry / agent_status = "preparing_context"
    PreparingContext: do / execute_activity(fetch_task_context)
    PreparingContext --> DiscoveringTools: context fetched
    PreparingContext --> Failed: timeout or error

    DiscoveringTools: entry / agent_status = "discovering_tools"
    DiscoveringTools: do / execute_activity(discover_mcp_tools)
    DiscoveringTools --> ExecutingAgent: tools discovered
    DiscoveringTools --> Failed: timeout or error

    ExecutingAgent: entry / agent_status = "executing_agent"
    ExecutingAgent: do / execute_activity(execute_claude_agent)
    ExecutingAgent --> CheckingChanges: agent completed
    ExecutingAgent --> Failed: max retries exceeded

    state CheckingChanges <<choice>>
    CheckingChanges --> AwaitingApproval: changes proposed
    CheckingChanges --> ApplyingChanges: no changes

    AwaitingApproval: entry / agent_status = "awaiting_approval"
    AwaitingApproval: do / notify_approval_needed()
    AwaitingApproval: do / wait_condition(approval_received, 48h)
    AwaitingApproval --> ApplyingChanges: approved = true
    AwaitingApproval --> Rejected: approved = false
    AwaitingApproval --> Timeout: 48 hours elapsed

    ApplyingChanges: entry / agent_status = "applying_changes"
    ApplyingChanges: do / execute_activity(apply_code_changes)
    ApplyingChanges --> UpdatingTask: changes applied
    ApplyingChanges --> Failed: apply failed

    UpdatingTask: entry / agent_status = "updating_task"
    UpdatingTask: do / execute_activity(update_task_status)
    UpdatingTask --> Completed: task updated
    UpdatingTask --> Failed: update failed

    Rejected: entry / agent_status = "rejected"
    Rejected: entry / store rejection reason
    Rejected --> UpdatingTask: update with rejection

    Timeout: entry / agent_status = "timeout"
    Timeout: entry / log timeout
    Timeout --> UpdatingTask: update with timeout

    Completed: entry / agent_status = "completed"
    Completed --> [*]

    Failed: entry / agent_status = "failed"
    Failed: entry / log error details
    Failed --> [*]

    note right of AwaitingApproval
        Signals handled:
        - approve_changes(decision, reason)
        - pause_execution()
        - resume_execution()

        Queries available:
        - get_status()
        - get_proposed_changes()
    end note
```

---

#### Development Deployment

```mermaid
%% Development Deployment Architecture
%% Docker Compose on Developer Laptop

graph TB
    subgraph Laptop["💻 Developer Laptop"]
        subgraph Compose["🐳 Docker Compose"]
            subgraph TemporalDev["Temporal Dev Server"]
                TempServer["Temporal Server"]
                TempUI["Temporal Web UI<br/>:8080"]
                SQLite[("SQLite<br/>Event Store")]
            end

            subgraph PostgresDB["PostgreSQL Container"]
                TaskDB[("task_db<br/>Database")]
            end

            subgraph WorkerContainer["Worker Container"]
                Worker["Temporal Worker"]
                AgentExec["Agent Executor"]
                MCPReg["MCP Tool Registry"]
            end

            subgraph APIContainer["API Container"]
                FastAPI["FastAPI<br/>:8000"]
                WebhookHandler["Webhook Handler"]
            end

            subgraph WebContainer["Web UI Container"]
                ReactApp["React App<br/>:3000"]
            end
        end

        subgraph LocalRepos["Local Repositories"]
            TestRepo1["Test Repo 1"]
            TestRepo2["Test Repo 2"]
        end
    end

    subgraph External["☁️ External Services"]
        GitHubAPI["GitHub API"]
        ClaudeAPI["Claude API"]
        Ngrok["ngrok Tunnel"]
    end

    Developer["👤 Developer"]

    %% Internal connections
    TempServer -->|Store events| SQLite
    Worker -->|gRPC :7233| TempServer
    FastAPI -->|Start workflows| TempServer
    ReactApp -->|REST API| FastAPI
    Worker -->|Query tasks| TaskDB
    AgentExec -->|LLM requests| ClaudeAPI
    AgentExec -->|File operations| LocalRepos

    %% External connections
    GitHubAPI -->|Webhook| Ngrok
    Ngrok -->|Forward| FastAPI
    Developer -->|Browser| ReactApp
    Developer -->|Browser| TempUI

    classDef compose fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    classDef service fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef db fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    classDef external fill:#e8f5e9,stroke:#388e3c,stroke-width:2px
    classDef user fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px

    class Compose compose
    class TempServer,Worker,FastAPI,ReactApp,AgentExec,WebhookHandler,MCPReg service
    class SQLite,TaskDB db
    class GitHubAPI,ClaudeAPI,Ngrok external
    class Developer user
```

---

#### Production Deployment

```mermaid
%% Production Deployment Architecture
%% Kubernetes with Temporal Cloud

graph TB
    Users["👥 Users"]
    LB["⚖️ Load Balancer"]

    subgraph K8s["☸️ Kubernetes Cluster"]
        subgraph TemporalNS["Temporal Namespace"]
            subgraph TemporalCloud["☁️ Temporal Cloud (Managed)"]
                TempServer["Temporal Server<br/>(Managed)"]
                TempUI["Temporal Web UI"]
                EventStore[("Event Store<br/>(Managed)")]
            end
        end

        subgraph AppNS["Application Namespace"]
            subgraph APIDeploy["API Deployment"]
                API1["API Pod 1"]
                API2["API Pod 2"]
                API3["API Pod 3"]
            end

            subgraph WorkerDeploy["Worker Deployment"]
                W1["Worker Pod 1<br/>Queue: general"]
                W2["Worker Pod 2<br/>Queue: general"]
                W3["Worker Pod 3<br/>Queue: general"]
                W4["Worker Pod 4<br/>Queue: compute"]
                W5["Worker Pod 5<br/>Queue: compute"]
            end

            subgraph WebDeploy["Web UI Deployment"]
                Web1["Web Pod 1"]
                Web2["Web Pod 2"]
            end

            Ingress["🌐 Ingress Controller"]
            KEDA["📊 KEDA Autoscaler"]
        end

        subgraph DataLayer["Data Layer"]
            Postgres[("PostgreSQL<br/>(RDS)<br/>task_db")]
            Redis[("Redis<br/>(ElastiCache)<br/>Cache & Sessions")]
        end

        subgraph Monitoring["Monitoring"]
            Prom["Prometheus"]
            Graf["Grafana"]
            DD["Datadog Agent"]
        end
    end

    subgraph ExtServices["☁️ External Services"]
        GitHub["GitHub API"]
        ClaudeAPI["Claude API"]
        MCPServers["MCP Servers"]
        Slack["Slack API"]
        Email["Email Service"]
    end

    %% External traffic
    Users -->|HTTPS| LB
    LB --> Ingress
    Ingress -->|/api/*| APIDeploy
    Ingress -->|/*| WebDeploy

    %% GitHub webhook
    GitHub -->|Webhook| LB
    LB --> Ingress
    Ingress -->|/webhooks/github| APIDeploy

    %% API to Temporal
    APIDeploy -->|Start workflows<br/>gRPC| TempServer

    %% Workers to Temporal
    WorkerDeploy -->|Poll activities<br/>gRPC| TempServer

    %% Workers to data
    WorkerDeploy --> Postgres
    WorkerDeploy --> Redis

    %% Workers to external services
    WorkerDeploy --> ClaudeAPI
    WorkerDeploy --> MCPServers
    WorkerDeploy --> GitHub
    WorkerDeploy --> Slack
    WorkerDeploy --> Email

    %% Autoscaling
    KEDA -->|Scale based on<br/>queue depth| WorkerDeploy

    %% Monitoring
    APIDeploy --> DD
    WorkerDeploy --> DD
    Prom --> APIDeploy
    Prom --> WorkerDeploy
    Graf --> Prom
    Graf --> TempServer

    classDef k8s fill:#e3f2fd,stroke:#1976d2,stroke-width:3px
    classDef temporal fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef app fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef data fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    classDef monitoring fill:#e8f5e9,stroke:#388e3c,stroke-width:2px
    classDef external fill:#ffebee,stroke:#c62828,stroke-width:2px

    class K8s k8s
    class TemporalCloud,TempServer,TempUI,EventStore temporal
    class APIDeploy,WorkerDeploy,WebDeploy,Ingress,KEDA app
    class Postgres,Redis data
    class Prom,Graf,DD monitoring
    class GitHub,ClaudeAPI,MCPServers,Slack,Email external
```

---

#### Class Diagram

```mermaid
%% Class Diagram
%% Workflow Orchestrator - Domain Models and Components

classDiagram
    %% Workflows
    class TaskExecutionWorkflow {
        -string task_id
        -string agent_status
        -List~Dict~ proposed_changes
        -bool approval_received
        -bool approved
        -bool paused
        +run(task_id, task_spec) Dict
        +approve_changes(decision, reason)
        +pause_execution()
        +resume_execution()
        +get_status() Dict
        +get_proposed_changes() List
    }

    class ProjectOrchestrationWorkflow {
        -string project_id
        -Dict task_results
        +run(project_id) Dict
        -build_dependency_graph(tasks) Graph
        -execute_wave(tasks) List~Result~
    }

    %% Activities
    class Activity {
        <<abstract>>
        +execute(*args, **kwargs) Any
        +heartbeat(details)
        +get_info() ActivityInfo
    }

    class FetchTaskContext {
        +execute(task_id) TaskContext
        -fetch_from_github(task_id) Dict
        -fetch_metadata(task_id) Dict
    }

    class ExecuteClaudeAgent {
        +execute(task_spec, context, tools) AgentResult
        -initialize_agent(spec) Agent
        -reasoning_loop(agent) AgentResult
        -execute_tool(tool_call) ToolResult
    }

    class DiscoverMCPTools {
        +execute(domain) List~ToolDefinition~
        -query_registry() List~Tool~
        -convert_to_claude_format(tools) List~Dict~
    }

    class ApplyChanges {
        +execute(task_id, changes) ApplyResult
        -create_branch(repo) string
        -apply_file_changes(changes) List~string~
        -create_pull_request(branch) string
    }

    class UpdateTaskStatus {
        +execute(task_id, status, result)
        -update_github_issue(task_id, result)
        -update_labels(task_id, status)
    }

    %% Domain Models
    class TaskContext {
        +string task_id
        +string title
        +string description
        +List~string~ labels
        +List~string~ assignees
        +List~Comment~ comments
        +Repository repository
        +List~string~ dependencies
    }

    class AgentResult {
        +string status
        +List~Change~ proposed_changes
        +List~Step~ reasoning_trace
        +int iterations
        +List~ToolCall~ tool_calls
    }

    class Change {
        +string file_path
        +string original_code
        +string modified_code
        +string explanation
        +string change_type
    }

    class ToolDefinition {
        +string name
        +string description
        +Dict input_schema
        +Dict output_schema
    }

    class ToolCall {
        +string id
        +string name
        +Dict parameters
        +ToolResult result
    }

    class ToolResult {
        +bool success
        +Any data
        +string error
    }

    %% Agent Components
    class ClaudeAgent {
        -Anthropic client
        -string model
        -string system_prompt
        -List~ToolDefinition~ tools
        -List~Message~ conversation_history
        +step() AgentStep
        +is_complete() bool
        +get_final_result() AgentResult
        +add_tool_result(call_id, result)
    }

    class AgentExecutor {
        -ClaudeAgent agent
        -int max_iterations
        +execute(task, context, tools) AgentResult
        -reasoning_loop() AgentResult
        -handle_tool_calls(calls) List~ToolResult~
    }

    %% MCP Components
    class MCPToolRegistry {
        -Dict~string,Tool~ tools
        -List~MCPServer~ servers
        +discover_tools(filters) List~Tool~
        +get_tool(name) Tool
        +register_server(server)
    }

    class ToolExecutor {
        -MCPToolRegistry registry
        +execute_tool(name, params) ToolResult
        -validate_parameters(tool, params) Dict
        -invoke_mcp_server(server, tool, params) Any
    }

    class Tool {
        <<interface>>
        +string name
        +string description
        +Dict schema
        +execute(params) ToolResult
        +validate(params) bool
    }

    %% GitHub Integration
    class GitHubClient {
        -string token
        -string base_url
        +get_issue(repo, number) Issue
        +create_comment(repo, issue, body)
        +create_pull_request(repo, head, base, title) PullRequest
        +update_labels(repo, issue, labels)
    }

    class WebhookHandler {
        -Client temporal_client
        +handle_issue_event(payload) WorkflowHandle
        +handle_comment_event(payload) WorkflowHandle
        -validate_signature(payload, signature) bool
    }

    %% Relationships
    TaskExecutionWorkflow ..> FetchTaskContext: uses
    TaskExecutionWorkflow ..> ExecuteClaudeAgent: uses
    TaskExecutionWorkflow ..> DiscoverMCPTools: uses
    TaskExecutionWorkflow ..> ApplyChanges: uses
    TaskExecutionWorkflow ..> UpdateTaskStatus: uses

    ProjectOrchestrationWorkflow ..> TaskExecutionWorkflow: spawns

    Activity <|-- FetchTaskContext
    Activity <|-- ExecuteClaudeAgent
    Activity <|-- DiscoverMCPTools
    Activity <|-- ApplyChanges
    Activity <|-- UpdateTaskStatus

    FetchTaskContext ..> TaskContext: returns
    FetchTaskContext ..> GitHubClient: uses

    ExecuteClaudeAgent ..> AgentExecutor: uses
    ExecuteClaudeAgent ..> AgentResult: returns

    AgentExecutor *-- ClaudeAgent
    AgentExecutor ..> ToolExecutor: uses

    DiscoverMCPTools ..> MCPToolRegistry: uses
    DiscoverMCPTools ..> ToolDefinition: returns

    ApplyChanges ..> GitHubClient: uses
    UpdateTaskStatus ..> GitHubClient: uses

    ClaudeAgent ..> ToolCall: creates
    AgentResult *-- Change
    AgentResult *-- ToolCall

    MCPToolRegistry o-- Tool
    ToolExecutor ..> MCPToolRegistry: uses
    ToolExecutor ..> ToolResult: returns

    ToolCall *-- ToolResult

    WebhookHandler ..> TaskExecutionWorkflow: starts
```

---

#### Activity Diagram

```mermaid
%% Activity Diagram
%% Agent Execution with Human Approval - Activity Flow

flowchart TD
    Start([Start]) --> IssueLabeled[GitHub Issue Labeled<br/>'agent-task']
    IssueLabeled --> WebhookReceived[Webhook Received]
    WebhookReceived --> ValidateEvent{Valid Event?}

    ValidateEvent -->|No| LogInvalid[Log invalid event]
    LogInvalid --> End1([End])

    ValidateEvent -->|Yes| StartWorkflow[Start TaskExecutionWorkflow]

    StartWorkflow --> Phase1[Phase 1: Preparation]
    Phase1 --> FetchContext[Fetch Task Context from GitHub]
    FetchContext --> ExtractDetails[Extract issue details,<br/>comments, dependencies]
    ExtractDetails --> QueryMetadata[Query task metadata<br/>from database]

    QueryMetadata --> Phase2[Phase 2: Tool Discovery]
    Phase2 --> QueryRegistry[Query MCP Tool Registry]
    QueryRegistry --> DiscoverTools[Discover available tools<br/>for domain]
    DiscoverTools --> ConvertTools[Convert tools to<br/>Claude format]

    ConvertTools --> Phase3[Phase 3: Agent Execution]
    Phase3 --> InitAgent[Initialize Claude Agent]
    InitAgent --> AgentLoop{Agent Complete?}

    AgentLoop -->|No| GenerateStep[Agent generates next step]
    GenerateStep --> NeedTool{Tool call<br/>required?}

    NeedTool -->|Yes| ParseTool[Parse tool call parameters]
    ParseTool --> ExecTool[Execute MCP tool]
    ExecTool --> CaptureTool[Capture tool result]
    CaptureTool --> FeedResult[Feed result back to agent]
    FeedResult --> AgentLoop

    NeedTool -->|No| ContinueReason[Continue reasoning]
    ContinueReason --> AgentLoop

    AgentLoop -->|Yes| ExtractChanges[Extract proposed changes]
    ExtractChanges --> HasChanges{Changes<br/>proposed?}

    HasChanges -->|No| NoChanges[No changes to apply]
    NoChanges --> Phase6[Phase 6: Update Task]

    HasChanges -->|Yes| Phase4[Phase 4: Human Approval]
    Phase4 --> StoreChanges[Store proposed changes<br/>in workflow state]
    StoreChanges --> SendNotif[Send notification to user]

    SendNotif --> WaitApproval[Wait for approval signal<br/>max 48 hours]
    WaitApproval --> ApprovalReceived{Approval<br/>received?}

    ApprovalReceived -->|Timeout| LogTimeout[Log timeout]
    LogTimeout --> UpdateTimeout[Update task status = timeout]
    UpdateTimeout --> End2([End])

    ApprovalReceived -->|Yes| IsApproved{Approved?}

    IsApproved -->|No| LogReject[Log rejection reason]
    LogReject --> UpdateReject[Update task status = rejected]
    UpdateReject --> PostComment1[Post comment to GitHub]
    PostComment1 --> End3([End])

    IsApproved -->|Yes| Phase5[Phase 5: Apply Changes]
    Phase5 --> CreateBranch[Create git branch]
    CreateBranch --> ApplyLoop{More changes?}

    ApplyLoop -->|Yes| ApplyChange[Apply file change]
    ApplyChange --> ApplyLoop

    ApplyLoop -->|No| CommitChanges[Commit changes]
    CommitChanges --> CreatePR[Create pull request]
    CreatePR --> LinkPR[Link PR to original issue]
    LinkPR --> Phase6

    Phase6 --> PostResults[Post results as<br/>GitHub comment]
    PostResults --> UpdateLabels[Update issue labels]
    UpdateLabels --> WereChangesApplied{Changes<br/>applied?}

    WereChangesApplied -->|Yes| AddLabelComplete[Add label 'agent-completed']
    WereChangesApplied -->|No| AddLabelNoChange[Add label 'agent-no-changes']

    AddLabelComplete --> MarkComplete[Mark workflow as completed]
    AddLabelNoChange --> MarkComplete
    MarkComplete --> End4([End])

    classDef phaseStyle fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    classDef decisionStyle fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    classDef actionStyle fill:#e8f5e9,stroke:#388e3c,stroke-width:2px
    classDef errorStyle fill:#ffebee,stroke:#c62828,stroke-width:2px

    class Phase1,Phase2,Phase3,Phase4,Phase5,Phase6 phaseStyle
    class ValidateEvent,NeedTool,AgentLoop,HasChanges,ApprovalReceived,IsApproved decisionStyle
    class ApplyLoop,WereChangesApplied decisionStyle
    class LogInvalid,LogTimeout,LogReject,UpdateTimeout,UpdateReject errorStyle
```

---

## 3. Minimal Implementation Roadmap

### Phase 1: Local Development Setup (Week 1)

**Goal**: Get basic workflow running locally

**Steps**:

1. Install Temporal dev server
2. Create minimal Python project structure
3. Implement single workflow + 3 activities
4. Test with mock GitHub webhook

**Deliverables**:

- `temporal server start-dev` running
- Worker executing workflows
- FastAPI webhook endpoint
- Single task execution end-to-end

**Code Structure**:

```text
workflow-orchestrator/
├── pyproject.toml
├── .env.example
├── src/
│   ├── __init__.py
│   ├── workflows/
│   │   ├── __init__.py
│   │   └── task_execution.py      # TaskExecutionWorkflow
│   ├── activities/
│   │   ├── __init__.py
│   │   ├── agent.py                # execute_claude_agent
│   │   ├── github.py               # fetch_task_context, update_task_status
│   │   └── mcp_tools.py            # discover_mcp_tools
│   ├── api/
│   │   ├── __init__.py
│   │   └── webhooks.py             # GitHub webhook handler
│   └── mcp/
│       ├── __init__.py
│       └── registry.py             # MCP tool registry
├── worker.py                       # Temporal worker
└── tests/
    ├── test_workflows.py
    └── test_activities.py
```

### Phase 2: Human-in-the-Loop (Week 2)

**Goal**: Implement approval workflow with UI

**Steps**:

1. Add signal handlers for approvals
2. Create simple web UI for viewing/approving changes
3. Test approval timeout scenarios
4. Add notification system (email/Slack)

**Deliverables**:

- Approval UI dashboard
- Signal-based approval flow
- Notification integration
- Timeout handling

### Phase 3: Multi-Agent Coordination (Week 3)

**Goal**: Execute multiple tasks in parallel

**Steps**:

1. Implement ProjectOrchestrationWorkflow
2. Add dependency graph builder
3. Test parallel task execution
4. Add resource limits (max concurrent agents)

**Deliverables**:

- Project-level orchestration
- Dependency handling
- Parallel execution
- Resource management

### Phase 4: MCP Integration (Week 4)

**Goal**: Connect to real MCP tool servers

**Steps**:

1. Integrate with mcp-aas or local MCP servers
2. Implement tool discovery
3. Add tool execution in agent activity
4. Test with real coding tools (git, file ops, etc.)

**Deliverables**:

- MCP tool registry
- Dynamic tool discovery
- Tool execution in workflows
- End-to-end agent with tools

### Phase 5: Production Deployment (Week 5-6)

**Goal**: Deploy to production environment

**Steps**:

1. Set up Temporal Cloud or self-hosted cluster
2. Deploy workers on Kubernetes
3. Add monitoring and alerting
4. Implement autoscaling (KEDA)
5. Set up CI/CD pipeline

**Deliverables**:

- Production Temporal cluster
- Kubernetes deployment
- Monitoring dashboards
- Autoscaling configuration

---

## 4. Integration Patterns

### GitHub Issues → Temporal Workflows

```text
GitHub Issue Lifecycle:

Created → Labeled "agent-task" → Webhook → Start Workflow
                                              │
                                              ▼
                                    Execute Agent (Activity)
                                              │
                                              ▼
                                    Propose Changes
                                              │
                                              ▼
                                    Wait for Approval (Signal)
                                              │
                                   ┌──────────┴──────────┐
                                   ▼                     ▼
                              Approved              Rejected
                                   │                     │
                                   ▼                     ▼
                            Apply Changes        Update Issue
                                   │                     │
                                   ▼                     ▼
                            Update Issue → Close  Add Comment
```

### Claude Agent Execution Pattern

```python
# Pseudocode for agent execution pattern

def execute_agent_with_mcp_tools(task, context, tools):
    """
    Pattern for executing Claude agent with MCP tools.
    """

    # 1. Initialize agent
    agent = ClaudeAgent(
        model="claude-sonnet-4-5",
        system_prompt=build_system_prompt(task, context),
        tools=tools
    )

    # 2. Reasoning loop
    max_iterations = 10
    for i in range(max_iterations):
        # Agent thinks and decides next action
        step = agent.step()

        # Heartbeat to show progress
        activity.heartbeat(f"Agent iteration {i+1}/{max_iterations}")

        # If tool use requested
        if step.tool_calls:
            for tool_call in step.tool_calls:
                # Execute MCP tool
                result = execute_mcp_tool(
                    tool_call.name,
                    tool_call.parameters
                )

                # Provide result back to agent
                agent.add_tool_result(tool_call.id, result)

        # Check if agent is done
        if step.is_complete:
            return agent.get_final_result()

    # Max iterations reached
    return {
        "status": "max_iterations_reached",
        "partial_result": agent.get_current_state()
    }
```

### Human Approval Flow

```text
Agent Proposes Changes:
    │
    ▼
Send Notification (Activity)
    │
    ▼
Workflow Wait (Signal with Timeout)
    │
    ├─────────────────┬──────────────────┐
    │                 │                  │
    ▼                 ▼                  ▼
Approved         Rejected           Timeout
(within 48h)    (within 48h)       (48h expired)
    │                 │                  │
    ▼                 ▼                  ▼
Apply Changes    Log Rejection    Escalate to Human
    │                 │                  │
    ▼                 ▼                  ▼
Update Issue     Update Issue      Notify & Close
```

---

## 5. Scalability & Production

### Scaling Strategy

#### Development (Local)

```yaml
# docker-compose.yml
version: '3.8'
services:
  temporal:
    image: temporalio/auto-setup:latest
    ports:
      - '7233:7233' # gRPC
      - '8080:8080' # Web UI

  worker:
    build: .
    command: python worker.py
    environment:
      - TEMPORAL_ADDRESS=temporal:7233
    replicas: 1
```

#### Production (Kubernetes)

```yaml
# worker-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: workflow-orchestrator-worker
spec:
  replicas: 3 # Start with 3, autoscale to 20
  selector:
    matchLabels:
      app: workflow-worker
  template:
    spec:
      containers:
        - name: worker
          image: workflow-orchestrator:latest
          env:
            - name: TEMPORAL_ADDRESS
              value: 'temporal.temporal.svc.cluster.local:7233'
            - name: ANTHROPIC_API_KEY
              valueFrom:
                secretKeyRef:
                  name: llm-secrets
                  key: anthropic-api-key
          resources:
            requests:
              cpu: 500m
              memory: 1Gi
            limits:
              cpu: 2000m
              memory: 4Gi

---
# keda-scaler.yaml
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: worker-autoscaler
spec:
  scaleTargetRef:
    name: workflow-orchestrator-worker
  minReplicaCount: 2
  maxReplicaCount: 20
  triggers:
    - type: temporal
      metadata:
        address: temporal.temporal.svc.cluster.local:7233
        taskQueue: coding-agent-queue
        threshold: '10' # Scale up when >10 tasks pending
```

### Cost Optimization

#### Temporal Cloud vs Self-Hosted

| Factor                 | Temporal Cloud | Self-Hosted (K8s)            |
| ---------------------- | -------------- | ---------------------------- |
| **Setup Time**         | Minutes        | Days                         |
| **Management**         | None           | Ongoing                      |
| **Cost (low volume)**  | $200-500/mo    | $100-300/mo (infrastructure) |
| **Cost (high volume)** | $1000+/mo      | $500+/mo + DevOps time       |
| **Scaling**            | Automatic      | Manual/KEDA                  |
| **Reliability**        | 99.99% SLA     | Self-managed                 |

**Recommendation**: Start with Temporal Cloud for fastest time-to-value. Consider self-hosted if
cost becomes significant at scale.

### Monitoring & Observability

```python
# Activity with instrumentation
from temporalio import activity
import time

@activity.defn
async def instrumented_activity():
    """Activity with built-in monitoring"""
    start_time = time.time()

    try:
        # Do work
        result = await do_work()

        # Success metrics
        duration = time.time() - start_time
        activity.heartbeat({
            "status": "success",
            "duration_ms": duration * 1000,
            "result_size": len(str(result))
        })

        return result

    except Exception as e:
        # Error metrics
        duration = time.time() - start_time
        activity.heartbeat({
            "status": "error",
            "duration_ms": duration * 1000,
            "error": str(e)
        })
        raise
```

**Temporal automatically tracks**:

- Workflow execution time
- Activity success/failure rates
- Queue depths
- Worker health
- Event history size

**Additional monitoring** (recommended):

- Prometheus for custom metrics
- Grafana for dashboards
- Datadog/New Relic for APM
- Sentry for error tracking

---

## 6. Decision Rationale

### Why Temporal?

✅ **Durable Execution**: Never lose work on crashes/failures
✅ **State Management**: Automatic persistence, no manual checkpointing
✅ **Human-in-the-Loop**: Native signals/queries for approval workflows
✅ **Multi-Agent Coordination**: Child workflows, signals for agent communication
✅ **Observability**: Complete audit trail of all agent actions
✅ **Production-Proven**: Used by OpenAI, Snap, Datadog, Netflix
✅ **Scalability**: Handles 100s of millions of workflows
✅ **Developer Experience**: Clean SDK, good documentation, active community

### Why Python?

✅ **Best LLM Ecosystem**: Native support for Anthropic, OpenAI, etc.
✅ **Code Analysis Tools**: Rich AST tools, static analysis libraries
✅ **Team Familiarity**: Most AI developers know Python
✅ **Pydantic**: Type-safe data validation
✅ **Async/Await**: Clean concurrent code
✅ **Temporal SDK**: Mature, feature-complete

### Trade-offs

**Complexity**: Temporal adds infrastructure (server, workers)
→ _Mitigated by_: Temporal dev server for local dev, Temporal Cloud for production

**Learning Curve**: Understanding workflows, activities, signals
→ _Mitigated by_: Excellent docs, many examples, clear mental model

**Latency**: Adds 10-100ms overhead vs plain code
→ _Acceptable for_: Long-running tasks (minutes to hours)

**Cost**: Infrastructure or cloud service costs
→ _Justified by_: Eliminated development time for state management, retries, observability

---

## Appendix: Key Resources

### Documentation

- **Temporal AI Solutions**: <https://temporal.io/solutions/ai>
- **Python SDK**: <https://docs.temporal.io/develop/python>
- **AI Cookbook**: <https://docs.temporal.io/ai-cookbook>

### Blog Posts

- **Durable AI Agents with Pydantic**: <https://temporal.io/blog/build-durable-ai-agents-pydantic-ai-and-temporal>
- **Durable MCP**: <https://temporal.io/blog/durable-mcp-how-to-give-agentic-systems-superpowers>

### GitHub Examples

- **Temporal AI Agent**: <https://github.com/temporal-community/temporal-ai-agent>
- **Python Samples**: <https://github.com/temporalio/samples-python>

### Community

- **Discord**: <https://temporal.io/slack>
- **Forum**: <https://community.temporal.io>

---

## Next Steps

1. **Review & Approve**: Team reviews this architecture
2. **ADR**: Create Architecture Decision Record for Temporal adoption
3. **Spike**: 1-week technical spike implementing Phase 1
4. **Decision**: Go/no-go based on spike results
5. **Implementation**: Execute roadmap if approved

---

**Status**: ✅ Ready for Review
**Confidence Level**: High (based on extensive research and production examples)
**Recommendation**: **Adopt Temporal** for Workflow Orchestrator platform
