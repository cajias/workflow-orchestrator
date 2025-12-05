# Workflow Orchestrator - System Architecture v2

**Date:** November 26, 2025
**Status:** Draft - Revision based on Claude Code integration
**Previous Version:** [temporal-orchestration-architecture.md](./temporal-orchestration-architecture.md)

---

## Overview

This document describes the architecture for the Workflow Orchestrator platform, focusing on:

- Clean separation of abstraction levels
- Security boundaries as a first-class concern
- Deep integration with Claude Code's hook lifecycle
- Agent cancellation and control mechanisms

---

## 1. System Context (L1)

High-level view of actors and external systems. No implementation details.

```mermaid
graph TB
    subgraph Actors
        Developer["Developer"]
        Admin["Platform Admin"]
    end

    subgraph Platform["Workflow Orchestrator Platform"]
        Orchestrator["Orchestrator"]
    end

    subgraph External["External Systems"]
        GitHub["GitHub"]
        Claude["Claude API"]
        Notifications["Notifications"]
    end

    Developer -->|"Creates tasks<br/>Approves changes"| Orchestrator
    Admin -->|"Configures agents<br/>Monitors execution"| Orchestrator

    GitHub -->|"Task triggers"| Orchestrator
    Orchestrator -->|"Code changes"| GitHub

    Orchestrator -->|"Agent execution"| Claude
    Orchestrator -->|"Approval requests"| Notifications
```

**Actors:**

- **Developer**: Creates tasks (via GitHub issues), reviews and approves proposed changes
- **Platform Admin**: Configures agent policies, monitors system health, manages tool registry

**External Systems:**

- **GitHub**: Source of tasks, destination for code changes (PRs, commits)
- **Claude API**: Powers agent reasoning and tool use
- **Notifications**: Approval requests, status updates (Slack, email, etc.)

---

## 2. Logical Architecture (L2)

Conceptual components and their responsibilities. Technology-agnostic.

```mermaid
graph TB
    subgraph Control["Control Plane"]
        TaskManager["Task Manager"]
        WorkflowEngine["Workflow Engine"]
        PolicyEngine["Policy Engine"]
    end

    subgraph Execution["Execution Plane"]
        AgentPool["Agent Pool"]
        ToolRegistry["Tool Registry"]
        HookProcessor["Hook Processor"]
    end

    subgraph Observation["Observation Plane"]
        AuditLog["Audit Log"]
        Metrics["Metrics"]
        Alerts["Alerts"]
    end

    TaskManager -->|"schedules"| WorkflowEngine
    WorkflowEngine -->|"enforces"| PolicyEngine
    WorkflowEngine -->|"dispatches to"| AgentPool

    AgentPool -->|"queries"| ToolRegistry
    AgentPool -->|"triggers"| HookProcessor
    HookProcessor -->|"enforces"| PolicyEngine

    AgentPool -->|"emits"| AuditLog
    AgentPool -->|"reports"| Metrics
    PolicyEngine -->|"triggers"| Alerts
```

### Control Plane

| Component           | Responsibility                                           |
| ------------------- | -------------------------------------------------------- |
| **Task Manager**    | Receives tasks, manages lifecycle, tracks dependencies   |
| **Workflow Engine** | Orchestrates execution, handles state, manages approvals |
| **Policy Engine**   | Evaluates tool access, enforces security boundaries      |

### Execution Plane

| Component          | Responsibility                                                   |
| ------------------ | ---------------------------------------------------------------- |
| **Agent Pool**     | Manages Claude Code instances, routes tasks to agents            |
| **Tool Registry**  | Centralized catalog of available tools with access policies      |
| **Hook Processor** | Intercepts agent actions, applies policies, enables intervention |

### Observation Plane

| Component     | Responsibility                                     |
| ------------- | -------------------------------------------------- |
| **Audit Log** | Records all agent actions and decisions            |
| **Metrics**   | Tracks execution time, token usage, success rates  |
| **Alerts**    | Notifies on policy violations, failures, anomalies |

---

## 3. Security Boundaries

Security is enforced at multiple layers through Claude Code's native capabilities.

### 3.1 Permission Model (Antigravity Style)

We adopt a mode-based permission model similar to Antigravity:

| Mode               | Description                                        | Tool Policy                                                      |
| ------------------ | -------------------------------------------------- | ---------------------------------------------------------------- |
| **Agent Assisted** | Human-in-the-loop. Agent proposes, human approves. | `ALWAYS_ASK` for side-effect tools (write, run, git).            |
| **Agent Driven**   | Autonomous execution within guardrails.            | `ALLOW` for safe tools. `ASK` for critical tools (deploy, push). |

**Access Resolution:**

1. Agent requests tool from registry
2. Registry checks current **Mode** and **Role**
3. If `Agent Assisted` → Prompt user for approval
4. If `Agent Driven` → Check specific tool policy (Allow/Deny/Ask)

### 3.2 Claude Code Hook Integration

We leverage Claude Code's native hook system for deep intervention at the tool execution level.

| Hook Event              | Orchestrator Use                                                            |
| ----------------------- | --------------------------------------------------------------------------- |
| **PreToolUse**          | Validate tool against policy, block dangerous operations, modify parameters |
| **PostToolUse**         | Audit logging, anomaly detection, trigger alerts                            |
| **UserPromptSubmit**    | Inject context, validate task boundaries                                    |
| **Stop / SubagentStop** | Capture final state, trigger downstream workflows                           |
| **SessionStart**        | Initialize agent context, set environment variables                         |
| **SessionEnd**          | Cleanup, persist session summary                                            |

**Hook Decision Flow:**

```mermaid
flowchart TD
    A[Agent calls tool] --> B[PreToolUse Hook Fires]
    B --> C{Policy Check}
    C -->|ALLOW| D[Tool executes]
    C -->|DENY| E[Tool blocked, agent notified]
    C -->|ASK| F[Escalate to human approval]
    F -->|approved| D
    F -->|rejected| E
```

**Example Hook Configuration:**

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash|Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "orchestrator-policy-check --tool $TOOL_NAME --agent $AGENT_ID"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "orchestrator-audit-log --event tool_use"
          }
        ]
      }
    ]
  }
}
```

### 3.3 Security Layers

```mermaid
graph TB
    subgraph L1["Layer 1: Network Isolation"]
        L1a["Sandboxed execution (dev containers)"]
        L1b["Allowlisted domains only"]
        L1c["No credential overlap"]
    end

    subgraph L2["Layer 2: Tool Policy"]
        L2a["Centralized registry"]
        L2b["Role-based access"]
        L2c["Risk categorization"]
    end

    subgraph L3["Layer 3: Hook Enforcement"]
        L3a["PreToolUse validation"]
        L3b["Real-time policy evaluation"]
        L3c["Block, modify, or escalate"]
    end

    subgraph L4["Layer 4: Human Approval"]
        L4a["High-risk operations gated"]
        L4b["Time-bounded windows"]
        L4c["Full audit trail"]
    end

    L1 --> L2 --> L3 --> L4
```

---

## 4. Agent Lifecycle & Cancellation

### 4.1 Agent States

```mermaid
stateDiagram-v2
    [*] --> Initializing

    Initializing --> Running: context_loaded
    Initializing --> Failed: init_error

    Running --> AwaitingApproval: approval_needed
    Running --> Completed: task_done
    Running --> Failed: unrecoverable_error
    Running --> Cancelled: cancel_signal

    AwaitingApproval --> Running: approved
    AwaitingApproval --> Cancelled: rejected
    AwaitingApproval --> Cancelled: timeout

    Cancelled --> [*]
    Completed --> [*]
    Failed --> [*]
```

### 4.2 Cancellation Architecture

#### Strategy: Container Destruction

Agents execute in isolated containers. Cancellation is achieved by terminating the container.

- **Clean**: No lingering processes or partial file writes (if volume is not shared or is copy-on-write).
- **Safe**: Immediate stop.
- **State**: Partial state is lost unless explicitly checkpointed to external storage before termination.

```mermaid
flowchart TB
    subgraph Triggers["Cancellation Triggers"]
        Human["Human Stop"]
        Timeout["Timeout"]
        Policy["Policy Violation"]
    end

    subgraph Handler["Cancellation Handler"]
        S1["Signal Temporal workflow"]
        S2["Terminate Container"]
        S3["Mark Workflow Cancelled"]
    end

    Human --> Handler
    Timeout --> Handler
    Policy --> Handler
    S1 --> S2 --> S3
```

**Cancellation Signal Flow:**

```mermaid
sequenceDiagram
    participant T as Trigger
    participant W as Workflow Engine
    participant A as Agent Worker
    participant C as Claude Code

    T->>W: Cancel request
    W->>A: Temporal cancellation signal
    A->>C: Stop hook triggered
    C->>C: Save checkpoint
    C->>C: Close MCP connections
    C-->>A: Return partial result
    A-->>W: Workflow cancelled
```

### 4.3 Checkpointing Strategy

Leveraging Claude Code's native checkpointing for recovery:

| Checkpoint Type | When Created               | What's Captured                  |
| --------------- | -------------------------- | -------------------------------- |
| **Auto**        | Before each tool use       | Conversation state, file changes |
| **Milestone**   | After significant progress | Full context, proposed changes   |
| **Recovery**    | On failure/cancellation    | Error context, partial results   |

**Recovery Options:**

- **Resume**: Continue from last checkpoint (same session)
- **Fork**: Create new session with context from checkpoint
- **Rewind**: Roll back to specific point, retry with modifications

---

## 5. Claude Code Integration

### 5.1 Features We Leverage

> **Note**: We primarily use Claude Code's native hooks. If these prove insufficient or unstable,
> we will fall back to the `anthropic-agent-sdk` for lower-level control.

| Feature             | How We Use It                                          |
| ------------------- | ------------------------------------------------------ |
| **Hooks System**    | Policy enforcement, audit logging, intervention points |
| **Checkpointing**   | Recovery, resume, partial result capture               |
| **Sessions**        | Multi-turn workflows, context preservation             |
| **Sub-agents**      | Specialized tasks (review, security scan, etc.)        |
| **Headless Mode**   | Programmatic execution from orchestrator               |
| **MCP Integration** | Dynamic tool discovery and execution                   |
| **Sandboxing**      | Isolated execution environments                        |
| **CLAUDE.md**       | Shared conventions across all agents                   |

### 5.2 Agent Configuration Pattern

Each agent type has a configuration defining its capabilities:

```yaml
# .claude/agents/code-agent.yaml
---
name: 'CodeAgent'
description: 'Implements code changes based on task specifications'
model: 'claude-sonnet-4-5-20250929'

tools:
  allowed:
    - Read
    - Write
    - Edit
    - Glob
    - Grep
    - 'mcp__git__*'
  denied:
    - Bash
    - 'mcp__deploy__*'

hooks:
  PreToolUse:
    - matcher: 'Write|Edit'
      command: 'validate-file-path.sh'
  PostToolUse:
    - command: 'audit-tool-use.sh'

permissions:
  mode: 'ALWAYS_ASK' # Escalate to orchestrator

limits:
  max_tokens: 100000
  max_iterations: 20
  timeout_minutes: 30
---
You are a code implementation agent. Your role is to implement
changes according to the task specification...
```

### 5.3 Orchestrator ↔ Claude Code Communication

```mermaid
sequenceDiagram
    participant O as Orchestrator (Temporal)
    participant C as Claude Code (Headless)

    O->>C: Start session<br/>claude -p "task" --output-format stream-json
    C-->>O: Stream events (tool calls, thinking, progress)
    C->>O: Hook callback (PreToolUse)<br/>orchestrator-policy-check invoked
    O->>C: Hook response {"decision": "allow"} or "deny"
    C-->>O: Completion or Cancel signal
```

### 5.4 Session Management

```mermaid
graph LR
    subgraph Orchestrator["Orchestrator Maintains"]
        O1["Session ID → Agent mapping"]
        O2["Session state"]
        O3["Checkpoint references"]
        O4["Token budget tracking"]
    end

    subgraph ClaudeCode["Claude Code Provides"]
        C1["Automatic context compaction"]
        C2["Session resume (-r session-id)"]
        C3["Checkpoint snapshots"]
        C4["Fork capability"]
    end

    Orchestrator <--> ClaudeCode
```

---

## 6. Error Recovery

### 6.1 Recovery Patterns

| Failure Type                         | Strategy                | Implementation                         |
| ------------------------------------ | ----------------------- | -------------------------------------- |
| **Transient** (API timeout)          | Auto-retry with backoff | Temporal activity retry policy         |
| **Recoverable** (tool error)         | Checkpoint + retry      | Resume from Claude Code checkpoint     |
| **Unrecoverable** (policy violation) | Cancel + notify         | Trigger cancellation handler           |
| **Partial Success**                  | Commit completed work   | Save partial results, report remaining |

### 6.2 Error Escalation

```mermaid
flowchart TD
    A[Error Detected] --> B{Classify Error Type}

    B -->|Transient| C[Retry with backoff]
    C --> D{Success?}
    D -->|Yes| E[Continue]
    D -->|No, max retries| F[Escalate]

    B -->|Recoverable| G[Load checkpoint]
    G --> H[Retry with modified approach]

    B -->|Unrecoverable| I[Cancel workflow]
    I --> J[Preserve evidence]
    J --> K[Notify stakeholders]
```

---

## 7. Deployment Notes

_Detailed deployment architecture in separate document._

| Environment    | Temporal            | Agents                | Notes              |
| -------------- | ------------------- | --------------------- | ------------------ |
| **Dev**        | Dev server (Docker) | Local Claude Code     | ngrok for webhooks |
| **Production** | Temporal Cloud      | Containerized workers | KEDA autoscaling   |

---

## 8. Design Principles

### Stay Flexible Early

Define **core components and foundations** now. Application-layer specifics come later.

| Aspect            | Core (Define Now)                           | Pluggable (Define Later)             |
| ----------------- | ------------------------------------------- | ------------------------------------ |
| **Orchestration** | Temporal workflows, signals, activities     | Specific workflow patterns           |
| **Task Source**   | GitHub issues as initial source             | Other integrations                   |
| **Security**      | Hook integration points, registry interface | Specific policies, guardrails        |
| **Notifications** | Event bus abstraction, channel interface    | Specific channels (Slack, Web, etc.) |
| **Cancellation**  | Signal mechanism, graceful shutdown         | Automated trigger rules              |

### Decisions Made

| Topic                   | Decision                                                |
| ----------------------- | ------------------------------------------------------- |
| **Token budget**        | Uniform distribution. No per-agent budgets.             |
| **Multi-repo tasks**    | GitHub issue dependencies. Workflow problem.            |
| **Agent collaboration** | Child inherits parent context. Cross-workflow deferred. |

---

## 9. Notification & Approval Architecture

### Core Abstraction

```mermaid
flowchart TB
    subgraph EventBus["Event Bus"]
        Events["approval_requested<br/>task_completed<br/>error_occurred<br/>..."]
    end

    subgraph Channels["Notification Channels"]
        CLI["CLI<br/>(ref impl)"]
        Ch2["Channel<br/>(pluggable)"]
        Ch3["Channel<br/>(pluggable)"]
    end

    EventBus --> CLI
    EventBus --> Ch2
    EventBus --> Ch3
```

**Reference Implementation**: CLI (simple, local-first, proves the abstraction)

Other channels plug in later via same event bus interface.

### Approval Flow (Abstract)

```mermaid
sequenceDiagram
    participant A as Agent
    participant E as Event Bus
    participant C as Channel (any)
    participant W as Workflow

    A->>E: approval_requested event
    E->>C: Distribute to subscribed channels
    C->>C: User responds
    C->>E: Response received
    E->>W: Signal sent to workflow
```

---

## 10. Next Steps

1. [ ] Review and align on this architecture
2. [ ] Create ADR for security boundary decisions
3. [ ] Prototype hook integration with Claude Code
4. [ ] Design tool registry schema and API
5. [ ] Build cancellation handler proof-of-concept

---

## References

- [Claude Code Hooks Documentation](https://docs.anthropic.com/claude-code/hooks)
- [Claude Agent SDK](https://github.com/anthropics/claude-agent-sdk-python)
- [Temporal AI Solutions](https://temporal.io/solutions/ai)
- [Previous Architecture (v1)](./temporal-orchestration-architecture.md)
