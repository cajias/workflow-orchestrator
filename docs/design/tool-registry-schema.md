# Tool Registry Schema & API Design

## Overview

The **Tool Registry** is the central authority for what tools are available to agents and what
permissions are required to use them. It implements the security model defined in
[ADR-0003](../adr/0003-security-boundaries.md).

## Data Models

### 1. Tool Definition

Every tool registered in the system must adhere to this schema.

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "description": "Unique identifier for the tool (e.g., 'fs_read_file')"
    },
    "description": {
      "type": "string",
      "description": "Human-readable description for the LLM"
    },
    "risk_level": {
      "type": "string",
      "enum": ["read-only", "side-effect", "critical"],
      "description": "Security classification of the tool"
    },
    "input_schema": {
      "type": "object",
      "description": "JSON Schema for the tool arguments"
    },
    "tags": {
      "type": "array",
      "items": { "type": "string" },
      "description": "Capabilities required (e.g., ['filesystem', 'git'])"
    }
  },
  "required": ["name", "description", "risk_level", "input_schema"]
}
```

### 2. Role Definition

Roles define permission sets for "Agent Driven" mode.

```json
{
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "rules": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "action": { "enum": ["ALLOW", "DENY", "ASK"] },
          "patterns": {
            "type": "array",
            "items": { "type": "string" },
            "description": "Glob patterns matching tool names (e.g., 'git_*')"
          }
        }
      }
    }
  }
}
```

## API Interface

The Registry exposes a simple interface for the Orchestrator.

### `get_tools(context: AgentContext) -> List[ToolDefinition]`

Returns the list of tools visible to the agent.

- **Input**:
  - `context.mode`: "Agent Assisted" | "Agent Driven"
  - `context.role`: Role name (e.g., "CodeImplementer")
- **Logic**:
  - Filter tools based on `DENY` rules in the role.
  - (Optional) Filter tools based on capability availability (e.g., don't show `git` tools if no
    repo is mounted).

### `check_permission(tool_name: str, context: AgentContext) -> PermissionResult`

Called _before_ execution.

- **Output**:
  - `decision`: "ALLOW" | "DENY" | "ASK"
  - `reason`: String explanation
- **Logic**:
  1. **Global Checks**: Is tool enabled?
  2. **Mode Check**:
     - If `Assisted`: `risk_level == 'read-only' ? ALLOW : ASK`
     - If `Driven`: Evaluate Role Rules against `tool_name`. Default to `ASK` if no rule matches.

## Example: Role Configuration

```yaml
# roles/code-implementer.yaml
name: CodeImplementer
rules:
  - action: ALLOW
    patterns:
      - 'fs_read_*'
      - 'fs_write_*'
      - 'git_status'
      - 'git_diff'
      - 'git_add'
      - 'git_commit'
  - action: ASK
    patterns:
      - 'git_push'
  - action: DENY
    patterns:
      - 'deploy_*'
      - 'bash_execute'
```
