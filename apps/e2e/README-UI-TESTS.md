# E2E UI Tests

This directory contains end-to-end tests for the Workflow Orchestrator web UI using Cucumber and Playwright.

## Setup

### Install Dependencies

```bash
# Install Playwright
npm install -D playwright @playwright/test

# Install Playwright browsers
npx playwright install chromium
```

### Required Services

The UI tests require the web application to be running:

```bash
# Start the web app (in a separate terminal)
cd /Users/rc/Projects/workspace/workflow-orchestrator
npm run dev

# Or start specific web app
npx nx serve web
```

## Running Tests

### Run All UI Tests

```bash
# Run all MCP Tree View tests
npx cucumber-js features/mcp-tree-view.feature

# Run with visible browser (non-headless)
HEADLESS=false npx cucumber-js features/mcp-tree-view.feature

# Run with slow motion (for debugging)
SLOW_MO=100 npx cucumber-js features/mcp-tree-view.feature
```

### Run Specific Scenarios

```bash
# Run a specific scenario by name
npx cucumber-js features/mcp-tree-view.feature --name "Navigate to workflow editor"

# Run scenarios with specific tag
npx cucumber-js --tags "@error-handling"

# Skip API tests (run only UI tests)
npx cucumber-js --tags "not @api"
```

### Run API Tests (Original)

```bash
# Run original API/backend tests
npx cucumber-js features/task-execution.feature
```

## Environment Variables

- `WEB_URL` - Web application URL (default: `http://localhost:3000`)
- `HEADLESS` - Run browser in headless mode (default: `true`)
- `SLOW_MO` - Slow down operations by N milliseconds (default: `0`)
- `RECORD_VIDEO` - Record videos of test runs (default: `false`)

## Test Structure

```text
apps/e2e/
├── features/
│   ├── mcp-tree-view.feature      # UI tests for MCP Tree View
│   └── task-execution.feature     # API tests for workflow execution
├── step-definitions/
│   ├── mcp-tree-view.steps.ts     # UI test step definitions
│   └── task-execution.steps.ts   # API test step definitions
├── page-objects/
│   ├── HomePage.ts                # Homepage page object
│   └── WorkflowEditorPage.ts     # Workflow editor page object
├── support/
│   ├── world.ts                   # API test world (original)
│   ├── browser-world.ts          # UI test world with Playwright
│   ├── browser-hooks.ts          # Playwright setup/teardown
│   └── setup.ts                  # World selection logic
└── reports/
    ├── cucumber-report.html      # Test results
    ├── screenshots/              # Failure screenshots
    └── videos/                   # Test recordings (if enabled)
```

## Writing New UI Tests

### 1. Create Feature File

```gherkin
Feature: My New Feature
  As a user
  I want to do something
  So that I can achieve a goal

  Scenario: Do something
    Given I am on the page
    When I click a button
    Then something should happen
```

### 2. Create Page Object (Optional but Recommended)

```typescript
// page-objects/MyPage.ts
import type { Page, Locator } from 'playwright';

export class MyPage {
  readonly page: Page;
  readonly myButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.myButton = page.getByRole('button', { name: /my button/i });
  }

  async clickMyButton(): Promise<void> {
    await this.myButton.click();
  }
}
```

### 3. Create Step Definitions

```typescript
// step-definitions/my-feature.steps.ts
import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from 'playwright/test';
import type { BrowserWorld } from '../support/browser-world';
import { MyPage } from '../page-objects/MyPage';

Given('I am on the page', async function (this: BrowserWorld) {
  const myPage = new MyPage(this.page!);
  await myPage.goto();
});

When('I click a button', async function (this: BrowserWorld) {
  const myPage = new MyPage(this.page!);
  await myPage.clickMyButton();
});

Then('something should happen', async function (this: BrowserWorld) {
  await expect(this.page!.getByText('Result')).toBeVisible();
});
```

## Debugging Tests

### Visual Debugging

```bash
# Run with visible browser and slow motion
HEADLESS=false SLOW_MO=500 npx cucumber-js features/mcp-tree-view.feature
```

### Screenshots

Failed tests automatically capture screenshots in `reports/screenshots/`.

### Playwright Inspector

```bash
# Use Playwright's built-in debugger
PWDEBUG=1 npx cucumber-js features/mcp-tree-view.feature
```

## Common Issues

### Browser Not Launching

```bash
# Reinstall browsers
npx playwright install chromium
```

### Web App Not Running

```bash
# Make sure web app is running on port 3000
curl http://localhost:3000
```

### Tests Timing Out

```bash
# Increase timeout in page object
this.page.setDefaultTimeout(30000); // 30 seconds
```

## CI/CD Integration

Add to your CI pipeline:

```yaml
# .github/workflows/e2e-tests.yml
- name: Install Playwright Browsers
  run: npx playwright install chromium

- name: Start Web App
  run: npm run dev &

- name: Wait for App
  run: npx wait-on http://localhost:3000

- name: Run E2E Tests
  run: npx cucumber-js features/mcp-tree-view.feature

- name: Upload Screenshots
  if: failure()
  uses: actions/upload-artifact@v3
  with:
    name: test-screenshots
    path: apps/e2e/reports/screenshots/
```

## Best Practices

1. **Use Page Objects** - Encapsulate page interactions in page objects
2. **Explicit Waits** - Use `waitFor()` instead of arbitrary timeouts
3. **Unique Selectors** - Prefer `data-testid`, roles, and labels over CSS classes
4. **Independent Tests** - Each scenario should be independent
5. **Clean State** - Browser context is reset between scenarios
6. **Descriptive Names** - Use clear scenario and step names
7. **Screenshot on Failure** - Automatic screenshots help debugging

## Related Documentation

- [Cucumber Documentation](https://cucumber.io/docs/cucumber/)
- [Playwright Documentation](https://playwright.dev/)
- [QA Test Plans](./qa-test-plans/README.md)
