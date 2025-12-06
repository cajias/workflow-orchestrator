# Hook Integration Strategy

## Overview

This document details how the **Workflow Orchestrator** integrates with the agent's execution
lifecycle to enforce security policies and manage state.

We primarily target **Claude Code's Native Hooks**, with a fallback design for the **Anthropic
Agent SDK**.

## Hook Points

We utilize the following hook points to inject control logic:

| Hook Name     | Trigger                         | Orchestrator Action                        |
| ------------- | ------------------------------- | ------------------------------------------ |
| `PreToolUse`  | Before any tool is executed.    | **Enforce Policy**: Call                   |
|               |                                 | `ToolRegistry.check_permission`. Block if  |
|               |                                 | `DENY`. Prompt if `ASK`.                   |
| `PostToolUse` | After tool execution completes. | **Audit**: Log result to Temporal history. |
|               |                                 | **Checkpoint**: Trigger auto-save if tool  |
|               |                                 | was a "write" operation.                   |
| `UserPrompt`  | When agent requests user input. | **Intercept**: If in `Agent Driven` mode,  |
|               |                                 | pause workflow and send notification.      |
| `Stop`        | When agent decides to stop.     | **Capture**: Save final artifacts.         |
|               |                                 | **Signal**: Notify Temporal workflow of    |
|               |                                 | completion.                                |

## Implementation Design

### 1. The "Sidecar" Interceptor

Since Claude Code runs as a subprocess (or in a container), we inject a lightweight "Sidecar"
script that acts as the hook handler.

```python
# hook_handler.py (Pseudo-code)

def handle_pre_tool_use(tool_name, tool_args):
    # 1. Identify Context (Agent ID, Mode, Role)
    context = load_context()

    # 2. Check Permission
    decision = registry_client.check_permission(tool_name, context)

    if decision.action == "DENY":
        return CancelTool(reason=decision.reason)

    if decision.action == "ASK":
        # Suspend execution and wait for Temporal signal
        approval = temporal_client.request_approval(tool_name, tool_args)
        if not approval.granted:
             return CancelTool(reason="User rejected")

    return Continue()
```

### 2. Configuration Injection

When spawning the agent container, we mount a dynamic configuration file:

```json
// /etc/claude/config.json
{
  "hooks": {
    "PreToolUse": "python3 /hooks/handler.py --event pre_tool",
    "PostToolUse": "python3 /hooks/handler.py --event post_tool"
  }
}
```

### 3. Handling "ASK" (Human-in-the-Loop)

The most complex flow is the `ASK` permission.

1. **Hook Pauses**: The `PreToolUse` hook sends a "Need Approval" signal to Temporal and enters a
   polling loop (or waits on a local socket).
2. **Temporal Notifies**: The Workflow sends a notification to the user.
3. **User Approves**: User clicks "Approve" in the UI/Slack.
4. **Temporal Signals**: The Workflow writes to the agent's socket (or updates a shared state).
5. **Hook Resumes**: The hook reads the approval and allows the tool execution.

## Fallback: Agent SDK

If native hooks prove too brittle (e.g., difficult to pause execution), we will wrap the agent
using the `anthropic-agent-sdk`.

```python
# sdk_wrapper.py
async def run_agent_step(agent):
    action = await agent.get_next_action()

    if isinstance(action, ToolUse):
        decision = check_policy(action.tool)
        if decision == "ASK":
            await wait_for_approval()

    result = await action.execute()
```

**Decision**: We will prototype with **Native Hooks** first (for "black box" agent support), but
keep the **SDK Wrapper** as the robust backup plan.
