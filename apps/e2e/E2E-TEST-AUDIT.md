# E2E Test Implementation Audit

**Date:** December 7, 2025
**Auditor:** Claude Code

---

## Executive Summary

🔴 **CRITICAL ISSUES FOUND** - E2E tests are NOT testing real functionality properly:

- ❌ Tests run against dev server (localhost:3000) instead of full Docker stack
- ❌ No Docker Compose setup/teardown in test lifecycle
- ❌ UI tests don't verify real backend integration
- ❌ Task execution tests have no implementation
- ⚠️ Tests would pass even if Docker services are down

**Verdict:** Tests are currently **NOT E2E tests** - they are UI integration tests only.

---

## Current Test Setup Analysis

### 1. Test Infrastructure

**Files:**

- `apps/e2e/cucumber.js` - Cucumber configuration
- `apps/e2e/support/browser-hooks.ts` - Playwright setup/teardown
- `apps/e2e/project.json` - Nx targets

**What's Working:**

- ✅ Cucumber + Playwright integration
- ✅ Browser lifecycle management (BeforeAll/AfterAll)
- ✅ Screenshot capture on failure
- ✅ Page object pattern

**What's Broken:**

- ❌ No Docker Compose lifecycle management
- ❌ Tests run against dev server, not production build
- ❌ No wait for services to be healthy

### 2. Test Execution Modes

#### Mode 1: `npx nx e2e e2e` (Current Usage)

```json
{
  "e2e": {
    "executor": "nx:run-commands",
    "options": {
      "cwd": "apps/e2e",
      "command": "npx cucumber-js"
    }
  }
}
```

**Issues:**

- Just runs Cucumber directly
- Assumes services are already running
- No Docker Compose management
- **Used in our recent test runs** ❌

#### Mode 2: `npx nx e2e:ci e2e` (CI Mode - NOT USED)

```json
{
  "e2e:ci": {
    "executor": "nx:run-commands",
    "options": {
      "commands": [
        "docker compose up -d temporal postgresql",
        "sleep 20",
        "TEMPORAL_ADDRESS=localhost:7233 AGENT_TYPE=mock npx nx e2e e2e || EXIT_CODE=$?",
        "docker compose down",
        "exit ${EXIT_CODE:-0}"
      ]
    }
  }
}
```

**Issues with CI mode:**

- ⚠️ Only starts `temporal` and `postgresql` (missing `web`, `api`, `agent-runtime`, `zigflow`)
- ⚠️ Uses `sleep 20` instead of proper health checks
- ⚠️ Sets `AGENT_TYPE=mock` but tests expect real functionality
- ⚠️ Doesn't set `TEMPORAL_ADDRESS` for web/api services

### 3. Feature Test Types

#### A. UI Tests (workflow-editor-phase2.feature, mcp-tree-view.feature)

```gherkin
Given I am on the workflow editor
When I click on the node
Then the properties panel should slide in
```

**What they test:**

- ✅ React component rendering
- ✅ UI interactions (clicks, typing)
- ✅ DOM presence

**What they DON'T test:**

- ❌ Real MCP server integration (no MCP servers running)
- ❌ Real API calls to backend
- ❌ Data persistence
- ❌ Full Docker stack integration

**Verdict:** These are **component tests**, not E2E tests.

#### B. Orchestration Tests (task-execution.feature)

```gherkin
Given the orchestrator is running
When I trigger the task execution workflow
Then the workflow should execute the Claude agent
```

**Implementation Status:**

```typescript
Given('the orchestrator is running', async function (this: BrowserWorld) {
  const health = await this.orchestratorClient.healthCheck();
  assert.ok(health.ok, 'Orchestrator should be healthy');
});
```

**Issues:**

- ❌ `this.orchestratorClient` is undefined (not initialized in BrowserWorld)
- ❌ No actual Temporal workflow testing
- ❌ No agent runtime integration
- ❌ All scenarios fail immediately

**Verdict:** Tests **don't run at all**.

---

## What Should Be Tested (E2E)

### Proper E2E Test Flow

```
1. BeforeAll:
   - Start Docker Compose (all services)
   - Wait for health checks (temporal, api, web, agent-runtime)
   - Verify services are accessible

2. Test Execution:
   - UI tests hit http://localhost:3000 (Docker web service)
   - Web calls http://localhost:3002 (Docker API service)
   - API calls Temporal workflows
   - Workflows call agent-runtime
   - Agent runtime executes real Claude Code sessions

3. AfterAll:
   - Stop Docker Compose
   - Clean up volumes (optional)
```

### Real E2E Scenarios

**Scenario 1: Full Workflow Creation and Execution**

```gherkin
Given Docker Compose services are running
When I create a workflow in the UI
And I save the workflow
Then the workflow should be stored in the API
And I should be able to retrieve it via API

When I execute the workflow via Temporal
Then Temporal should invoke the agent runtime
And the agent should execute the task
And results should flow back to the UI
```

**Scenario 2: MCP Integration**

```gherkin
Given MCP servers are configured in agent-runtime
When I open the workflow editor
Then I should see the real MCP servers listed
When I drag an MCP tool to canvas
And I execute the workflow
Then the agent should have access to that MCP tool
```

---

## Critical Gaps

### 1. Docker Compose Lifecycle (CRITICAL)

**Current:** Tests assume services are running
**Required:** Tests should start/stop services

**Fix:** Add Docker hooks to `support/docker-hooks.ts`:

```typescript
BeforeAll(async () => {
  await execSync('docker compose up -d', { cwd: rootDir });
  await waitForHealth('http://localhost:3000/health');
  await waitForHealth('http://localhost:3002/health');
});

AfterAll(async () => {
  await execSync('docker compose down', { cwd: rootDir });
});
```

### 2. Service Health Checks (CRITICAL)

**Current:** `sleep 20` (unreliable)
**Required:** Actual health check polling

**Fix:**

```typescript
async function waitForHealth(url: string, timeout = 60000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch (e) {
      // Service not ready yet
    }
    await sleep(1000);
  }
  throw new Error(`Service ${url} failed to become healthy`);
}
```

### 3. Test Isolation (HIGH)

**Current:** Tests share state (nodes persist between scenarios)
**Required:** Clean state between scenarios

**Fix:** Reset database/Temporal state between tests

### 4. Real Backend Integration (HIGH)

**Current:** UI tests don't verify API responses
**Required:** Verify data flows through full stack

**Example:**

```typescript
When('I save the workflow', async () => {
  await page.click('button:has-text("Save")');

  // Verify API was called
  const savedWorkflow = await apiClient.getWorkflow(workflowId);
  assert.ok(savedWorkflow.name === 'Test Workflow');
});
```

### 5. Temporal Integration (HIGH)

**Current:** No Temporal workflow testing
**Required:** Actual workflow execution tests

**Fix:** Use Temporal client to verify workflows:

```typescript
const client = new TemporalClient({ address: 'localhost:7233' });
const handle = await client.workflow.start(AgentTaskWorkflow, { ... });
const result = await handle.result();
```

---

## Recommendations

### Immediate Actions (This Sprint)

1. **Add Docker Compose Lifecycle** (CRITICAL - 2 hours)
   - Create `support/docker-hooks.ts`
   - Add BeforeAll/AfterAll hooks
   - Implement health check waiting
   - Update `cucumber.js` to import docker hooks

2. **Separate UI vs E2E Tests** (HIGH - 1 hour)
   - Create `features/ui/` for component tests (keep current tests)
   - Create `features/e2e/` for full stack tests
   - Tag appropriately: `@ui` vs `@e2e`

3. **Implement One Real E2E Test** (HIGH - 3 hours)
   - Start with simplest: "Create and save workflow"
   - Verify data flows through: UI → API → Temporal
   - Document pattern for other tests

4. **Fix Task Execution Tests** (MEDIUM - 4 hours)
   - Implement OrchestrationWorld (separate from BrowserWorld)
   - Use Temporal client for workflow testing
   - Mock GitHub API for issue fetching

### Future Improvements

1. **Add MCP Server Setup** (MEDIUM - 4 hours)
   - Configure test MCP servers in Docker
   - Update MCP tests to verify real integration

2. **Add CI Pipeline** (MEDIUM - 2 hours)
   - Update `.github/workflows/ci.yml`
   - Run `e2e:ci` target instead of `e2e`
   - Parallelize UI tests vs E2E tests

3. **Performance Tests** (LOW)
   - Test with large workflows (100+ nodes)
   - Measure rendering performance
   - Stress test Temporal workflows

---

## Test Coverage Matrix

| Feature              | UI Test | API Test | E2E Test | Status  |
| -------------------- | ------- | -------- | -------- | ------- |
| Workflow Editor UI   | ✅      | ❌       | ❌       | Partial |
| MCP Tree View        | ✅      | ❌       | ❌       | Partial |
| Properties Panel     | ⚠️      | ❌       | ❌       | Broken  |
| Container Drag-Drop  | ✅      | ❌       | ❌       | Partial |
| Workflow Save        | ❌      | ❌       | ❌       | Missing |
| Workflow Execute     | ❌      | ❌       | ❌       | Missing |
| Task Execution       | ❌      | ❌       | ❌       | Broken  |
| Agent Runtime        | ❌      | ❌       | ❌       | Missing |
| Temporal Integration | ❌      | ❌       | ❌       | Missing |

**Overall Coverage:** ~15% (UI component tests only)

---

## Conclusion

### Current State

The E2E test suite is **not testing E2E functionality**. Tests are:

- Running against dev server (npm run dev)
- Testing React components in isolation
- Not verifying backend integration
- Not using Docker Compose
- Not testing real workflows

### What Works

- ✅ Playwright browser automation
- ✅ Cucumber BDD framework
- ✅ Page object pattern
- ✅ Screenshot on failure
- ✅ UI component rendering tests

### What Doesn't Work

- ❌ Full stack integration
- ❌ Docker Compose lifecycle
- ❌ Real backend API calls
- ❌ Temporal workflow execution
- ❌ Agent runtime integration
- ❌ MCP server integration

### Risk Assessment

**High Risk:** Tests give false confidence. They would pass even if:

- API server is down
- Temporal is not running
- Agent runtime doesn't work
- MCP servers fail
- Database is corrupted

### Next Steps

1. Decide: Keep as UI tests OR convert to real E2E tests
2. If E2E: Implement Docker Compose lifecycle (2 hours)
3. If UI only: Rename to "UI Integration Tests" and create separate E2E suite

---

**Recommendation:** Implement proper E2E tests with Docker Compose. Current tests should be reclassified as "UI Component Tests".
