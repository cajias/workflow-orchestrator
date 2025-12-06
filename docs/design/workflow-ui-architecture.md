# Workflow UI & Orchestration Platform

**Date:** November 29, 2025
**Status:** Draft
**Feature Branch:** `feat/workflow-ui`
**Issue:** #5

---

## 1. Overview

This document describes the architecture for a complete workflow orchestration platform with:

- **Workflow Designer** - Create/edit workflows via YAML (Zigflow DSL)
- **Workflow Dashboard** - View executions, monitor state
- **Agent Terminal** - Connect to running agents, see streaming output, interact
- **Session Management** - Track agent sessions via Temporal queries/signals

### Goals

1. Users can define multi-agent workflows in YAML (Zigflow DSL)
2. Users can start workflows and see real-time execution state
3. Users can connect to running agents and observe/interact with them
4. Full E2E test coverage for all critical paths

---

## 2. System Architecture

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Frontend (apps/web)                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐                   │
│  │   Workflow    │  │   Execution   │  │    Agent      │                   │
│  │   Editor      │  │   Dashboard   │  │   Terminal    │                   │
│  │   (YAML)      │  │   (list/view) │  │   (xterm.js)  │                   │
│  └───────────────┘  └───────────────┘  └───────────────┘                   │
│         │                  │                   │                            │
│         └──────────────────┼───────────────────┘                            │
│                            │                                                │
│                     REST / WebSocket                                        │
└────────────────────────────┼────────────────────────────────────────────────┘
                             │
┌────────────────────────────┼────────────────────────────────────────────────┐
│                       API Layer (apps/api)                                   │
├────────────────────────────┼────────────────────────────────────────────────┤
│                            │                                                │
│  ┌─────────────────────────┼─────────────────────────────────────────────┐ │
│  │                         ▼                                              │ │
│  │  POST /workflows              - Create workflow definition             │ │
│  │  GET  /workflows              - List workflows                         │ │
│  │  GET  /workflows/:id          - Get workflow details                   │ │
│  │                                                                        │ │
│  │  POST /executions             - Start workflow execution               │ │
│  │  GET  /executions             - List executions                        │ │
│  │  GET  /executions/:id         - Get execution state (queries Temporal) │ │
│  │  POST /executions/:id/signal  - Send signal (approve, cancel)          │ │
│  │                                                                        │ │
│  │  WS   /executions/:id/agent   - Proxy to agent terminal                │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                            │                                                │
└────────────────────────────┼────────────────────────────────────────────────┘
                             │
┌────────────────────────────┼────────────────────────────────────────────────┐
│                     Temporal Cluster                                         │
├────────────────────────────┼────────────────────────────────────────────────┤
│                            │                                                │
│  ┌─────────────────────────┼─────────────────────────────────────────────┐ │
│  │                         ▼                                              │ │
│  │  Workflow State:                                                       │ │
│  │  ┌──────────────────────────────────────────────────────────────────┐ │ │
│  │  │  workflowId: "wf-abc123"                                         │ │ │
│  │  │  status: "executing_agent"                                       │ │ │
│  │  │  currentStep: 2                                                  │ │ │
│  │  │  agentSession: {                                                 │ │ │
│  │  │    sessionId: "sess-xyz",                                        │ │ │
│  │  │    runtimeUrl: "http://agent-runtime:3000",                      │ │ │
│  │  │    output: ["Analyzing code...", "Found 3 issues..."]            │ │ │
│  │  │  }                                                               │ │ │
│  │  └──────────────────────────────────────────────────────────────────┘ │ │
│  │                                                                        │ │
│  │  Queries:                                                              │ │
│  │    getStatus()       → { status, currentStep, agentSession }          │ │
│  │    getAgentOutput()  → string[]                                        │ │
│  │                                                                        │ │
│  │  Signals:                                                              │ │
│  │    agentOutput(chunk)  ← Agent sends streaming output                 │ │
│  │    agentComplete(res)  ← Agent finished                               │ │
│  │    userInput(msg)      → Send message to agent                        │ │
│  │    approve(bool)       → Approve/reject changes                       │ │
│  │    cancel(reason)      → Cancel execution                             │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                            │                                                │
│  ┌─────────────────────────┼─────────────────────────────────────────────┐ │
│  │  Zigflow Worker         │                                              │ │
│  │  (Go binary)            │                                              │ │
│  │                         ▼                                              │ │
│  │  Reads YAML workflows → Compiles to Temporal → Executes               │ │
│  │                                                                        │ │
│  │  Calls agent-runtime via HTTP for agent steps                         │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                            │                                                │
└────────────────────────────┼────────────────────────────────────────────────┘
                             │
┌────────────────────────────┼────────────────────────────────────────────────┐
│                      Agent Runtime                                           │
├────────────────────────────┼────────────────────────────────────────────────┤
│                            │                                                │
│  ┌─────────────────────────┼─────────────────────────────────────────────┐ │
│  │                         ▼                                              │ │
│  │  POST /execute                                                         │ │
│  │    - Receives: { prompt, workflowId, sessionId }                      │ │
│  │    - Starts Claude Code                                               │ │
│  │    - Sends output to Temporal via signals                             │ │
│  │    - Blocks until completion                                          │ │
│  │    - Returns: { status, result }                                      │ │
│  │                                                                        │ │
│  │  WS /ws?session=<id>                                                   │ │
│  │    - UI connects to observe/interact                                  │ │
│  │    - Streams same output being sent to Temporal                       │ │
│  │    - Accepts user input (forwarded to Claude Code)                    │ │
│  │                                                                        │ │
│  │  ┌──────────────────────────────────────────────────────────────────┐ │ │
│  │  │                    Claude Code CLI                               │ │ │
│  │  │                                                                  │ │ │
│  │  │  claude -p "prompt" --output-format stream-json                  │ │ │
│  │  │                                                                  │ │ │
│  │  └──────────────────────────────────────────────────────────────────┘ │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Session Discovery Flow

How the UI knows where to connect to a running agent:

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                              │
│  1. User clicks "View Agent" on execution dashboard                         │
│                                                                              │
│  2. UI calls GET /executions/:workflowId                                    │
│     └─► API queries Temporal: getStatus()                                   │
│         └─► Returns: { agentSession: { sessionId, runtimeUrl, status } }    │
│                                                                              │
│  3. UI opens WebSocket to /executions/:workflowId/agent                     │
│     └─► API proxies to agent-runtime at runtimeUrl/ws?session=sessionId    │
│                                                                              │
│  4. Agent output streams: Agent Runtime → API → UI                          │
│     User input streams:   UI → API → Agent Runtime → Claude Code           │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Key insight**: The workflow stores the agent runtime URL and session ID in its state. The UI
queries Temporal to discover this, then connects through the API (which proxies to the actual agent
container).

---

## 4. Workflow DSL (Zigflow)

### 4.1 Example Multi-Agent Workflow

```yaml
# workflows/code-review.yaml
document:
  dsl: 1.0.0
  namespace: orchestrator
  name: code-review
  version: 1.0.0

input:
  schema:
    type: object
    properties:
      repository:
        type: string
      issueNumber:
        type: integer

do:
  # Step 1: Analyze the codebase
  - analyze:
      call: http
      with:
        method: post
        endpoint: http://agent-runtime:3000/execute
        body:
          workflowId: ${ .workflow.id }
          sessionId: ${ "analyze-" + uuid }
          prompt: |
            Analyze the code in ${.input.repository} for issue #${.input.issueNumber}.
            Identify what needs to be changed.
      export:
        as: analysis

  # Step 2: Wait for approval to proceed
  - approveAnalysis:
      listen:
        to:
          one:
            with:
              id: approve
              type: signal
      metadata:
        timeout: 48h

  # Step 3: Implement the changes
  - implement:
      call: http
      with:
        method: post
        endpoint: http://agent-runtime:3000/execute
        body:
          workflowId: ${ .workflow.id }
          sessionId: ${ "implement-" + uuid }
          prompt: |
            Based on this analysis:
            ${.data.analysis.result}

            Implement the required changes.
      export:
        as: implementation

  # Step 4: Review the implementation
  - review:
      call: http
      with:
        method: post
        endpoint: http://agent-runtime:3000/execute
        body:
          workflowId: ${ .workflow.id }
          sessionId: ${ "review-" + uuid }
          prompt: |
            Review these changes for correctness and security:
            ${.data.implementation.result}
      export:
        as: review

  # Step 5: Create PR if review passes
  - createPR:
      switch:
        - approved:
            when: ${ .data.review.approved == true }
            then: finalizeChanges
        - rejected:
            then: requestRevision

  - finalizeChanges:
      call: http
      with:
        method: post
        endpoint: http://agent-runtime:3000/execute
        body:
          workflowId: ${ .workflow.id }
          sessionId: ${ "finalize-" + uuid }
          prompt: |
            Create a pull request with the implemented changes.
            Include a summary of what was changed and why.
```

### 4.2 Zigflow Integration

Zigflow is a Go binary that:

1. Reads YAML workflow definitions
2. Compiles them to Temporal workflows
3. Runs as a Temporal worker

We integrate it by:

1. Adding Zigflow to docker-compose
2. Mounting workflow YAML files
3. Connecting to our Temporal cluster
4. Calling our agent-runtime via `call: http`

---

## 5. Implementation Phases

### Phase 1: Agent Runtime Enhancements (Week 1)

**Goal**: Add synchronous HTTP endpoint and Temporal integration

1. Add `POST /execute` endpoint to agent-runtime
   - Accepts: `{ prompt, workflowId, sessionId, config }`
   - Starts Claude Code session
   - Sends output to Temporal via signals (if workflowId provided)
   - Blocks until completion
   - Returns: `{ status, result, error }`

2. Add session management
   - Track active sessions by sessionId
   - Allow WebSocket observers via `WS /ws?session=<id>`
   - Multiple observers per session

3. Add Temporal client to agent-runtime
   - Send `agentOutput` signals as Claude streams
   - Send `agentComplete` signal when done

**E2E Test**:

- Start agent via HTTP, query Temporal for output, verify streaming

### Phase 2: Workflow State Management (Week 2)

**Goal**: Enhance Temporal workflows with agent session tracking

1. Add agent session state to workflows

   ```typescript
   interface AgentSessionState {
     sessionId: string;
     runtimeUrl: string;
     status: 'starting' | 'running' | 'completed' | 'failed';
     output: string[]; // Last N lines
     startedAt: string;
   }
   ```

2. Add queries for UI

   ```typescript
   getAgentSession(): AgentSessionState | null
   getAgentOutput(): string[]
   ```

3. Add signals for interaction

   ```typescript
   agentOutput(chunk: string): void
   agentComplete(result: AgentResult): void
   userInput(message: string): void  // Forward to agent
   ```

**E2E Test**:

- Start workflow, query agent session, verify state updates

### Phase 3: API Layer (Week 3)

**Goal**: REST/WebSocket API for frontend

1. Create `apps/api` - Express/Fastify server

   ```text
   POST   /workflows              - Create workflow definition
   GET    /workflows              - List workflows
   GET    /workflows/:id          - Get workflow details
   DELETE /workflows/:id          - Delete workflow

   POST   /executions             - Start execution
   GET    /executions             - List executions
   GET    /executions/:id         - Get execution state
   POST   /executions/:id/signal  - Send signal

   WS     /executions/:id/agent   - Proxy to agent terminal
   ```

2. Workflow definition storage (start with file-based, add DB later)

3. WebSocket proxy to agent runtime

**E2E Test**:

- CRUD workflows via API, start execution, query state

### Phase 4: Zigflow Integration (Week 4)

**Goal**: Run Zigflow as a Temporal worker

1. Add Zigflow to docker-compose

   ```yaml
   zigflow:
     image: ghcr.io/mrsimonemms/zigflow:latest
     environment:
       - TEMPORAL_ADDRESS=temporal:7233
     volumes:
       - ./workflows:/workflows
     command: ['run', '-f', '/workflows']
   ```

2. Create sample workflow YAML files

3. Test Zigflow calling agent-runtime

**E2E Test**:

- Deploy Zigflow workflow, trigger execution, verify agent runs

### Phase 5: Frontend - Dashboard (Week 5)

**Goal**: Basic UI for viewing workflows and executions

1. Create `apps/web` - React + Vite
   - Tailwind CSS for styling
   - React Query for data fetching
   - React Router for navigation

2. Pages:
   - `/workflows` - List all workflows
   - `/workflows/:id` - Workflow details + editor
   - `/executions` - List all executions
   - `/executions/:id` - Execution details + state

3. Components:
   - WorkflowList
   - WorkflowEditor (Monaco/CodeMirror for YAML)
   - ExecutionList
   - ExecutionDetail
   - StatusBadge

**E2E Test** (Playwright):

- Navigate to workflows, view details

### Phase 6: Frontend - Agent Terminal (Week 6)

**Goal**: Interactive terminal for agent sessions

1. Add xterm.js for terminal rendering

2. AgentTerminal component:
   - Connects to `/executions/:id/agent` WebSocket
   - Displays streaming output
   - Allows input (forwarded to agent)

3. Attach terminal to execution view

**E2E Test** (Playwright):

- Start execution, open terminal, see agent output, send input

---

## 6. Data Models

### 6.1 Workflow Definition

```typescript
interface WorkflowDefinition {
  id: string;
  name: string;
  version: string;
  description?: string;
  yaml: string; // Raw YAML content
  createdAt: Date;
  updatedAt: Date;
}
```

### 6.2 Workflow Execution

```typescript
interface WorkflowExecution {
  workflowId: string;
  runId: string;
  definitionId: string;
  status: 'running' | 'completed' | 'failed' | 'cancelled';
  input: Record<string, unknown>;
  startedAt: Date;
  completedAt?: Date;
  result?: unknown;
  error?: string;

  // Current agent session (if any)
  agentSession?: AgentSessionState;
}
```

### 6.3 Agent Session

```typescript
interface AgentSessionState {
  sessionId: string;
  runtimeUrl: string;
  status: 'starting' | 'running' | 'waiting_input' | 'completed' | 'failed';
  output: string[]; // Circular buffer, last 1000 lines
  currentTool?: string; // Currently executing tool
  startedAt: Date;
  completedAt?: Date;
}
```

---

## 7. E2E Test Scenarios

### 7.1 Workflow Lifecycle

```gherkin
Feature: Workflow Lifecycle

  Scenario: Create and run a simple workflow
    Given I am on the workflows page
    When I create a new workflow with YAML:
      """
      document:
        dsl: 1.0.0
        name: hello-world
      do:
        - greet:
            call: http
            with:
              method: post
              endpoint: http://agent-runtime:3000/execute
              body:
                prompt: "Say hello"
      """
    And I start the workflow
    Then the execution should appear in the dashboard
    And the status should be "running"
    And eventually the status should be "completed"
```

### 7.2 Agent Terminal

```gherkin
Feature: Agent Terminal

  Scenario: Connect to running agent
    Given a workflow execution is running
    And the agent step is active
    When I open the agent terminal
    Then I should see streaming output
    And the output should include tool calls

  Scenario: Interact with agent
    Given I am connected to a running agent
    When I send message "What files did you modify?"
    Then I should see a response from the agent
```

### 7.3 Multi-Agent Workflow

```gherkin
Feature: Multi-Agent Workflow

  Scenario: Sequential agent handoff
    Given a workflow with analyzer and implementer agents
    When I start the workflow
    Then the analyzer agent should run first
    And I can observe the analyzer via terminal
    And after approval, the implementer should run
    And I can observe the implementer via terminal
    And the workflow should complete
```

---

## 8. Project Structure

```text
workflow-orchestrator/
├── apps/
│   ├── api/                    # NEW: REST/WebSocket API
│   │   ├── src/
│   │   │   ├── routes/
│   │   │   │   ├── workflows.ts
│   │   │   │   ├── executions.ts
│   │   │   │   └── agent-proxy.ts
│   │   │   ├── services/
│   │   │   │   ├── temporal.ts
│   │   │   │   └── storage.ts
│   │   │   └── main.ts
│   │   └── project.json
│   │
│   ├── web/                    # NEW: React frontend
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── WorkflowEditor.tsx
│   │   │   │   ├── ExecutionList.tsx
│   │   │   │   └── AgentTerminal.tsx
│   │   │   ├── pages/
│   │   │   │   ├── Workflows.tsx
│   │   │   │   └── Executions.tsx
│   │   │   └── main.tsx
│   │   └── project.json
│   │
│   ├── agent-runtime/          # EXISTING: Enhance
│   │   └── src/
│   │       ├── server.ts       # Add /execute endpoint
│   │       ├── temporal-client.ts  # NEW: Send signals
│   │       └── session-manager.ts  # NEW: Track sessions
│   │
│   ├── orchestrator/           # EXISTING: Enhance
│   │   └── src/
│   │       └── workflows/
│   │           └── agent-workflow.ts  # Add session tracking
│   │
│   └── e2e/                    # EXISTING: Expand
│       ├── features/
│       │   ├── workflow-ui.feature
│       │   └── agent-terminal.feature
│       └── playwright/
│           └── ...
│
├── workflows/                  # NEW: Zigflow YAML files
│   ├── code-review.yaml
│   └── simple-task.yaml
│
└── docker-compose.yml          # Add zigflow, api, web services
```

---

## 9. Docker Compose Updates

```yaml
services:
  # Existing services...
  temporal:
    # ...

  agent-runtime:
    # ... existing config
    environment:
      - TEMPORAL_ADDRESS=temporal:7233 # NEW: for signals

  # NEW: Zigflow worker
  zigflow:
    image: ghcr.io/mrsimonemms/zigflow:latest
    environment:
      - TEMPORAL_ADDRESS=temporal:7233
      - TEMPORAL_NAMESPACE=default
    volumes:
      - ./workflows:/workflows:ro
    command: ['run', '-f', '/workflows']
    depends_on:
      - temporal

  # NEW: API server
  api:
    build:
      context: .
      dockerfile: apps/api/Dockerfile
    ports:
      - '4000:4000'
    environment:
      - TEMPORAL_ADDRESS=temporal:7233
      - AGENT_RUNTIME_URL=http://agent-runtime:3000
    depends_on:
      - temporal
      - agent-runtime

  # NEW: Web frontend
  web:
    build:
      context: .
      dockerfile: apps/web/Dockerfile
    ports:
      - '3000:3000'
    environment:
      - API_URL=http://api:4000
    depends_on:
      - api
```

---

## 10. Success Criteria

1. **Workflow Definition**: User can create YAML workflows in UI
2. **Execution**: User can start workflow, see it running
3. **Agent Observation**: User can see streaming agent output in terminal
4. **Interaction**: User can send messages to agent, see responses
5. **State Queries**: UI shows real-time workflow/agent state via Temporal queries
6. **E2E Coverage**: All critical paths have passing Playwright tests

---

## 11. Open Questions

1. **Persistence**: File-based vs database for workflow definitions?
   - Start with files, migrate to Postgres later

2. **Auth**: How to authenticate UI users?
   - Defer to Phase 7, start with no auth for local dev

3. **Scaling**: Multiple agent containers?
   - Start with single container, add pool manager later

4. **Zigflow customization**: Need custom call types?
   - Start with `call: http`, evaluate after MVP

---

## 12. References

- [Zigflow](https://github.com/mrsimonemms/zigflow)
- [Serverless Workflow DSL](https://serverlessworkflow.io)
- [Temporal TypeScript SDK](https://docs.temporal.io/dev-guide/typescript)
- [xterm.js](https://xtermjs.org/)
- [System Architecture v2](../architecture/system-architecture-v2.md)
