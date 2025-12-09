# E2E Cucumber Tests Created

## Summary

I've created comprehensive E2E tests for the MCP Tree View UI using Cucumber (Gherkin) and Playwright.

## Files Created

### 1. Feature File

- **`features/mcp-tree-view.feature`** - 14 test scenarios covering all aspects of Test 1.1 from the QA test plan

### 2. Page Objects

- **`page-objects/HomePage.ts`** - Homepage/dashboard page object
- **`page-objects/WorkflowEditorPage.ts`** - Workflow editor page object with MCP tree interactions

### 3. Support Files

- **`support/browser-world.ts`** - Cucumber World with Playwright browser automation
- **`support/browser-hooks.ts`** - Playwright setup/teardown hooks
- **`support/setup.ts`** - World configuration based on test type

### 4. Step Definitions

- **`step-definitions/mcp-tree-view.steps.ts`** - 40+ step definitions for UI testing

### 5. Documentation

- **`README-UI-TESTS.md`** - Complete guide for running and writing UI tests
- **`E2E-TESTS-CREATED.md`** - This summary document

## Test Scenarios Included

1. ✅ **Navigate to workflow editor from homepage**
2. ✅ **View Add Nodes section in left sidebar**
3. ✅ **View MCP Tools section with servers**
4. ✅ **Expand and collapse MCP server**
5. ✅ **Search for tools by name**
6. ✅ **Search with no results**
7. ✅ **Clear search to show all servers**
8. ✅ **Drag tool from MCP tree to canvas**
9. ✅ **Multiple servers can be expanded simultaneously**
10. ✅ **MCP Tools section shows loading state**
11. ✅ **MCP Tools section shows error state** (tagged @error-handling)
12. ✅ **Server status badges are displayed correctly**
13. ✅ **Tools are draggable with cursor feedback**

## Installation

### Step 1: Install Playwright

```bash
cd /Users/rc/Projects/workspace/workflow-orchestrator

# Add Playwright to root package.json devDependencies
npm install -D playwright @playwright/test

# Install Chromium browser
npx playwright install chromium
```

### Step 2: Verify Cucumber is Installed

Cucumber should already be installed (it's in the existing e2e setup). If not:

```bash
npm install -D @cucumber/cucumber
```

## Running the Tests

### Prerequisites

**Start the web application:**

```bash
# In a separate terminal
npm run dev

# Or start just the web app
npx nx serve web
```

The web app should be running at `http://localhost:3000`

### Run Tests

```bash
cd apps/e2e

# Run all MCP Tree View scenarios
npx cucumber-js features/mcp-tree-view.feature

# Run with visible browser (for watching the test)
HEADLESS=false npx cucumber-js features/mcp-tree-view.feature

# Run a specific scenario
npx cucumber-js features/mcp-tree-view.feature --name "Navigate to workflow editor"

# Run with slow motion for debugging
SLOW_MO=500 HEADLESS=false npx cucumber-js features/mcp-tree-view.feature
```

### Expected Output

```
Feature: MCP Tree View

  Scenario: Navigate to workflow editor from homepage
    ✔ Given I am on the homepage
    ✔ When I click the "New Workflow" button
    ✔ Then I should be on the workflow editor page
    ✔ And the URL should be "/workflows/new"

  Scenario: View Add Nodes section in left sidebar
    ✔ Given I am on the workflow editor page
    ✔ Then I should see the left sidebar
    ✔ And I should see a heading "Add Nodes"
    ✔ And I should see 7 node creation buttons
    ...

14 scenarios (14 passed)
XX steps (XX passed)
```

## Test Coverage

These tests cover **Test 1.1: Basic MCP Tree View Rendering** from the QA test plan:

- ✅ Homepage navigation
- ✅ "Add Nodes" section with 7 buttons
- ✅ "MCP Tools" section with search
- ✅ Server list display
- ✅ Server expansion/collapse
- ✅ Search functionality (with results, no results, clear)
- ✅ Drag-and-drop from tree to canvas
- ✅ Loading states
- ✅ Error states
- ✅ Status badges
- ✅ Visual feedback (cursor, hover)

## Architecture

### Page Object Pattern

Tests use the **Page Object Model** for better maintainability:

```typescript
// Page objects encapsulate UI interactions
const editorPage = new WorkflowEditorPage(page);
await editorPage.searchTools('fetch');

// Step definitions use page objects
When('I type {string} in the search box', async function (query) {
  const editorPage = new WorkflowEditorPage(this.page);
  await editorPage.searchTools(query);
});
```

### Playwright Integration

- **Browser automation** via Playwright
- **Automatic screenshots** on failure
- **Video recording** (optional)
- **Multiple browsers** support (Chrome, Firefox, Safari)

### Cucumber World

Two World implementations:

- `E2EWorld` - For API tests (existing)
- `BrowserWorld` - For UI tests (new)

World selection is automatic based on feature file/tags.

## Debugging

### Visual Debugging

```bash
# See the browser and slow down actions
HEADLESS=false SLOW_MO=500 npx cucumber-js features/mcp-tree-view.feature
```

### Playwright Inspector

```bash
# Use Playwright's built-in debugger
PWDEBUG=1 npx cucumber-js features/mcp-tree-view.feature
```

### Screenshots

Failed tests automatically save screenshots to:

```
apps/e2e/reports/screenshots/failed-{scenario-name}.png
```

## Next Steps

### 1. Install Playwright (Required)

```bash
npm install -D playwright @playwright/test
npx playwright install chromium
```

### 2. Run the Tests

```bash
# Make sure web app is running
npm run dev

# In another terminal
cd apps/e2e
npx cucumber-js features/mcp-tree-view.feature
```

### 3. Add to CI/CD

Update `.github/workflows/ci.yml` to run E2E tests:

```yaml
- name: Install Playwright
  run: npx playwright install chromium

- name: Run E2E Tests
  run: |
    npm run dev &
    npx wait-on http://localhost:3000
    npx cucumber-js features/mcp-tree-view.feature
```

### 4. Create More Tests

Follow the same pattern to create tests for:

- Container drag-drop (Test 1.2)
- Properties panel (Test 1.3)
- Integration tests (Test 1.4)
- Etc.

## Example: Running Your First Test

```bash
# 1. Install dependencies
npm install -D playwright @playwright/test
npx playwright install chromium

# 2. Start web app (in separate terminal)
npm run dev

# 3. Run a simple test (with visible browser)
cd apps/e2e
HEADLESS=false npx cucumber-js features/mcp-tree-view.feature --name "Navigate to workflow editor"
```

You should see:

1. A Chrome browser window open
2. Navigate to <http://localhost:3000>
3. Click "New Workflow" button
4. Verify it reaches /workflows/new
5. Test passes ✅

## Troubleshooting

### "Cannot find module 'playwright'"

```bash
npm install -D playwright @playwright/test
```

### "Browser not found"

```bash
npx playwright install chromium
```

### "Connection refused to localhost:3000"

```bash
# Make sure web app is running
npm run dev
```

### Tests timing out

```bash
# Increase timeout or check if app is slow to load
# Edit page objects to increase default timeout
```

## Benefits of This Approach

1. **Readable Tests** - Gherkin scenarios read like plain English
2. **Reusable Steps** - Step definitions can be reused across scenarios
3. **Page Objects** - Encapsulates UI logic, easier to maintain
4. **Real Browser** - Tests actual user interactions
5. **Cross-browser** - Can run on Chrome, Firefox, Safari
6. **Screenshots** - Automatic failure screenshots
7. **CI/CD Ready** - Easy to integrate into pipelines

## Related Files

- QA Test Plans: `apps/e2e/qa-test-plans/01-mcp-tree-view.md`
- Original API Tests: `apps/e2e/features/task-execution.feature`
- Test Reports: `apps/e2e/reports/`
