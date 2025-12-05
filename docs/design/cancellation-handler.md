# Cancellation Handler Architecture

## Overview

This document defines the mechanism for safely and reliably cancelling running agents.

We define two distinct control signals:

1. **Interrupt**: Stop the current tool execution or generation, but keep the agent session alive.
2. **Abort**: Terminate the agent process immediately.

## State Machine

```mermaid
stateDiagram-v2
    [*] --> Running

    state Running {
        [*] --> Idle
        Idle --> ToolExecuting
        ToolExecuting --> Idle : Tool Complete
        ToolExecuting --> Idle : Interrupted (SIGINT)
    }

    Running --> Aborted : Abort Signal (SIGTERM/KILL)
    Aborted --> [*]
```

## Detailed Flow

### 1. Trigger

A cancellation request can come from:

- **User**: Clicking "Stop" in the UI.
- **Timeout**: Workflow exceeds `execution_timeout`.
- **Policy**: Budget exceeded or prohibited action attempted.

### 2. The Handler (Temporal Activity)

We implement a granular handler that attempts graceful stopping first.

```python
# control_activity.py

def send_control_signal(session_id: str, signal_type: str):
    container = docker_client.containers.get(f"agent-{session_id}")
    pid = get_agent_pid(container)

    if signal_type == "INTERRUPT":
        # Send SIGINT to the agent process
        # This stops the current generation or tool use but keeps the session alive.
        container.exec_run(f"kill -SIGINT {pid}")

    elif signal_type == "ABORT":
        # Send SIGTERM to the agent process
        container.exec_run(f"kill -SIGTERM {pid}")

        # Wait for graceful exit, then force kill if needed
        try:
            wait_for_process_exit(container, pid, timeout=5)
        except TimeoutError:
            container.exec_run(f"kill -SIGKILL {pid}")

        # We do NOT remove the container immediately.
        # It is left in a "Stopped" state for inspection.
```

### 3. Data Consistency

- **Interrupt**: Safe. The agent handles the `KeyboardInterrupt` and returns to the main loop.
- **Abort**: The process dies. Files on disk persist (volume mount). In-memory state is lost.

## Recovery Workflow

After an **Abort**:

1. **Inspect**: Admin can `docker exec` into the stopped container (if we just killed the process, the
   container might exit, so we restart it with `sleep infinity` for inspection).
2. **Resume**: Start a new agent process attached to the _same_ workspace volume.

## API Interface

```python
class AgentControlService:
    async def interrupt_session(self, session_id: str):
        """Sends SIGINT to running tool/generation."""
        await self._signal_workflow(session_id, "INTERRUPT")

    async def abort_session(self, session_id: str, reason: str):
        """Terminates the agent process."""
        await self._signal_workflow(session_id, "ABORT", reason)
```
