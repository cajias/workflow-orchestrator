# ADR-0003: Security Boundaries and Permission Model

## Status

Proposed

## Context

The Workflow Orchestrator executes autonomous agents that can access local files, run commands, and interact with
external APIs. We need a robust security model to prevent:

1. Accidental destruction of data (e.g., `rm -rf /`).
2. Unauthorized exfiltration of secrets.
3. Unintended side effects in production environments.

We previously identified a need for a "Tool Registry" and "Hook Enforcement". We now need to formalize the permission
logic, specifically adopting an "Antigravity-style" mode-based approach.

## Decision

We will implement a **Mode-Based Permission Model** that acts as the primary gatekeeper for tool execution.

### 1. Modes

The system will operate in one of two modes per agent session:

| Mode               | Description                                                                     | Default Policy                                    |
| ------------------ | ------------------------------------------------------------------------------- | ------------------------------------------------- |
| **Agent Assisted** | Human-in-the-loop. The agent proposes actions, and the human must approve them. | `ALWAYS_ASK` for any tool with side effects.      |
| **Agent Driven**   | Autonomous execution. The agent runs within pre-defined guardrails.             | `ALLOW` for safe tools. `ASK` for critical tools. |

### 2. Tool Classification

Every tool in the registry must be assigned a **Risk Level**:

| Risk Level      | Examples                                | Policy (Assisted) | Policy (Driven)   |
| --------------- | --------------------------------------- | ----------------- | ----------------- |
| **Read-Only**   | `read_file`, `ls`, `grep`               | `ALLOW`           | `ALLOW`           |
| **Side-Effect** | `write_file`, `edit_file`, `git_commit` | `ASK`             | `ALLOW`           |
| **Critical**    | `git_push`, `deploy`, `bash`            | `ASK`             | `ASK` (or `DENY`) |

### 3. Access Resolution Logic

When an agent attempts to use a tool, the **Policy Engine** evaluates the request in this order:

1. **Global Deny List**: Is this tool globally disabled? -> `DENY`
2. **Mode Check**:
   - If `Agent Assisted`:
     - Is tool `Read-Only`? -> `ALLOW`
     - Otherwise -> `ASK` (Prompt User)
   - If `Agent Driven`:
     - Check Agent's specific **Role Policy** (see below).

### 4. Role-Based Policies (for Agent Driven Mode)

In `Agent Driven` mode, the agent's **Role** determines its permissions.

**Example Role: `CodeImplementer`**

```yaml
allow:
  - file_read
  - file_write
  - git_commit
ask:
  - git_push
deny:
  - deploy_prod
```

## Consequences

### Positive

- **Safety**: "Assisted" mode ensures no surprises during interactive sessions.
- **Autonomy**: "Driven" mode allows for long-running background tasks without constant nagging, provided the tools are "safe".
- **Clarity**: The distinction between "safe" (read) and "unsafe" (write) is intuitive.

### Negative

- **Friction**: "Assisted" mode can be chatty if the agent does many small writes.
- **Complexity**: Need to maintain a database of tool risk levels.

## Implementation Notes

- The **Tool Registry** will store the `Risk Level` metadata for every tool.
- The **Orchestrator** (Temporal Worker) will perform the policy check _before_ sending the tool execution request to
  the actual tool implementation.
