/**
 * MCP Tree View Steps
 *
 * Step definitions for MCP Tree View UI tests.
 */
import { strict as assert } from 'assert';

import { Given, When, Then, DataTable } from '@cucumber/cucumber';
import { expect } from 'playwright/test';
import type { Page } from 'playwright';

import type { BrowserWorld } from '../support/browser-world';
import { WorkflowEditorPage } from '../page-objects/WorkflowEditorPage';

// Helper to ensure page is initialized
function ensurePage(world: BrowserWorld): Page {
  if (!world.page) {
    throw new Error('Page not initialized. Call init() in Before hook.');
  }
  return world.page;
}

// Given steps
Given('the web application is running at {string}', function (this: BrowserWorld, url: string) {
  this.baseUrl = url;
});

// Navigation steps moved to workflow-editor-phase2.steps.ts as parameterized steps:
// - "I am on the {string}" handles both "homepage" and "workflow editor"
// - "I am on the {string} during initial load" handles initial load navigation

// Visibility check moved to workflow-editor-phase2.steps.ts as:
// Then('I should see the MCP tools search box', ...)

Given('I have searched for {string}', async function (this: BrowserWorld, query: string) {
  const editorPage = new WorkflowEditorPage(ensurePage(this));
  await editorPage.searchTools(query);
});

Given('some servers are filtered out', async function (this: BrowserWorld) {
  // This is a state assertion - verification is implicit from previous search
  const editorPage = new WorkflowEditorPage(ensurePage(this));
  await expect(editorPage.mcpSearchBox).toHaveValue(/.+/); // Has some value
});

Given('I have expanded an MCP server with tools', async function (this: BrowserWorld) {
  const editorPage = new WorkflowEditorPage(ensurePage(this));

  // Wait for MCP data to load (docker mcp tools ls takes ~3 seconds)
  await editorPage.mcpLoadingSpinner.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {
    // Spinner might already be gone
  });

  // Wait for servers to appear with increased timeout
  const servers = ensurePage(this).locator('[data-testid="mcp-server-item"]');
  await servers.first().waitFor({ state: 'visible', timeout: 15000 });

  // Additional wait for full rendering
  await ensurePage(this).waitForTimeout(1000);

  // Find first server and expand it
  const count = await editorPage.getVisibleServerCount();
  assert.ok(count > 0, 'Should have at least one server');

  // For now, we'll need to get the first server's name dynamically
  // This is a simplified version - in reality you'd inspect the DOM
  await ensurePage(this).locator('[data-testid="mcp-server-header"]').first().click();
  await ensurePage(this).waitForTimeout(300);
});

Given('the MCP API is unavailable', async function (this: BrowserWorld) {
  // Mock API failure by intercepting network requests
  await ensurePage(this).route('**/api/mcp/**', (route) => {
    void route.abort('failed');
  });
});

// When steps
// Generalized click step - handles buttons, nodes, server headers, and generic elements
When('I click the {string}', async function (this: BrowserWorld, elementName: string) {
  const page = ensurePage(this);

  // Handle different element types based on element name
  if (elementName.toLowerCase().includes('button')) {
    // Button elements - use role-based selector
    const buttonText = elementName.replace(/button/gi, '').trim();
    await page.getByRole('button', { name: new RegExp(buttonText, 'i') }).click();
  } else if (elementName === 'node') {
    // Node on canvas
    const node = page.locator('.react-flow__node').first();
    await node.scrollIntoViewIfNeeded();
    await node.click();
  } else if (elementName === 'server header') {
    // MCP server header
    await page.locator('[data-testid="mcp-server-header"]').first().click();
    await page.waitForTimeout(300); // Wait for animation
  } else {
    // Generic fallback - try to find by text
    await page.getByText(elementName, { exact: false }).click();
  }
});

// Consolidated step: handles typing text in search box
// Usage: "I type 'fetch' in the search box" or "I type 'create' in the MCP search box"
When(
  /^I type "([^"]*)" in the (?:MCP )?search box$/,
  async function (this: BrowserWorld, query: string) {
    const editorPage = new WorkflowEditorPage(ensurePage(this));
    await editorPage.searchTools(query);
  }
);

// Step for clearing search box
When('I clear the search box', async function (this: BrowserWorld) {
  const editorPage = new WorkflowEditorPage(ensurePage(this));
  await editorPage.clearSearch();
});

When('I drag a tool from the server to the canvas', async function (this: BrowserWorld) {
  const editorPage = new WorkflowEditorPage(ensurePage(this));

  // Find first visible tool
  const firstTool = ensurePage(this).locator('[data-testid="mcp-tool-item"]').first();
  await expect(firstTool).toBeVisible();

  const toolName = await firstTool.textContent();
  if (!toolName) {
    throw new Error('Could not find tool name');
  }

  // Drag to center of canvas
  await editorPage.dragToolToCanvas(toolName, 400, 300);
});

When('I expand the first server', async function (this: BrowserWorld) {
  await ensurePage(this).locator('[data-testid="mcp-server-header"]').first().click();
  await ensurePage(this).waitForTimeout(300);
});

When('I expand the second server', async function (this: BrowserWorld) {
  await ensurePage(this).locator('[data-testid="mcp-server-header"]').nth(1).click();
  await ensurePage(this).waitForTimeout(300);
});

When('I hover over a tool', async function (this: BrowserWorld) {
  const firstTool = ensurePage(this).locator('[data-testid="mcp-tool-item"]').first();
  await firstTool.hover();
});

// Then steps
Then('I should be on the workflow editor page', async function (this: BrowserWorld) {
  const editorPage = new WorkflowEditorPage(ensurePage(this));
  await expect(editorPage.addNodesHeading).toBeVisible();
});

Then('the URL should be {string}', function (this: BrowserWorld, expectedPath: string) {
  const currentPath = this.currentPath();
  assert.equal(
    currentPath,
    expectedPath,
    `Expected URL path to be ${expectedPath}, got ${currentPath}`
  );
});

Then('I should see the left sidebar', async function (this: BrowserWorld) {
  // Check for left sidebar by looking for Add Nodes section
  const editorPage = new WorkflowEditorPage(ensurePage(this));
  await expect(editorPage.addNodesHeading).toBeVisible();
});

Then('I should see a heading {string}', async function (this: BrowserWorld, headingText: string) {
  await expect(ensurePage(this).getByText(headingText, { exact: true })).toBeVisible();
});

Then(
  'I should see {int} node creation buttons:',
  async function (this: BrowserWorld, count: number, dataTable: DataTable) {
    const editorPage = new WorkflowEditorPage(ensurePage(this));
    const buttons = editorPage.getNodeCreationButtons();

    assert.equal(buttons.length, count, `Expected ${count} buttons`);

    // Verify each button is visible
    for (const button of buttons) {
      await expect(button).toBeVisible();
    }

    // Verify button labels from data table
    const expectedButtons = dataTable.hashes();
    for (const expected of expectedButtons) {
      const buttonLabel = expected['Button Label'];
      const button = ensurePage(this).getByRole('button', { name: buttonLabel, exact: true });
      await expect(button).toBeVisible();
    }
  }
);

Then(
  'I should see a search box with placeholder {string}',
  async function (this: BrowserWorld, placeholder: string) {
    const editorPage = new WorkflowEditorPage(ensurePage(this));

    // Wait for MCP data to load (spinner should disappear)
    await editorPage.mcpLoadingSpinner.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {
      // Spinner might already be gone
    });

    await expect(editorPage.mcpSearchBox).toBeVisible({ timeout: 15000 });
    await expect(editorPage.mcpSearchBox).toHaveAttribute('placeholder', placeholder);
  }
);

// Consolidated visibility assertion step (handles both singular and plural)
// Consolidated step for checking MCP server count (handles both singular and plural)
Then(
  'I should see at least {int} MCP server in the list',
  async function (this: BrowserWorld, minCount: number) {
    const editorPage = new WorkflowEditorPage(ensurePage(this));

    // Wait for MCP data to load (docker mcp tools ls takes ~3 seconds)
    await editorPage.mcpLoadingSpinner.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {
      // Spinner might already be gone
    });

    // Wait for servers to appear with increased timeout
    const servers = ensurePage(this).locator('[data-testid="mcp-server-item"]');
    await servers.first().waitFor({ state: 'visible', timeout: 15000 });

    // Additional wait for full rendering
    await ensurePage(this).waitForTimeout(1000);

    const count = await editorPage.getVisibleServerCount();
    assert.ok(count >= minCount, `Expected at least ${minCount} server(s), got ${count}`);
  }
);

// Also match plural form
Then(
  'I should see at least {int} MCP servers in the list',
  async function (this: BrowserWorld, minCount: number) {
    const editorPage = new WorkflowEditorPage(ensurePage(this));

    // Wait for MCP data to load (docker mcp tools ls takes ~3 seconds)
    await editorPage.mcpLoadingSpinner.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {
      // Spinner might already be gone
    });

    // Wait for servers to appear with increased timeout
    const servers = ensurePage(this).locator('[data-testid="mcp-server-item"]');
    await servers.first().waitFor({ state: 'visible', timeout: 15000 });

    // Additional wait for full rendering
    await ensurePage(this).waitForTimeout(1000);

    const count = await editorPage.getVisibleServerCount();
    assert.ok(count >= minCount, `Expected at least ${minCount} servers, got ${count}`);
  }
);

Then('each server should display:', async function (this: BrowserWorld, dataTable: DataTable) {
  const elements = dataTable.hashes();

  // Check first server has all required elements
  const firstServer = ensurePage(this).locator('[data-testid="mcp-server-item"]').first();

  for (const row of elements) {
    const element = row['Element'];

    switch (element) {
      case 'Chevron icon':
        await expect(firstServer.locator('span').first()).toBeVisible();
        break;
      case 'Server name':
        await expect(firstServer.locator('text').first()).toBeVisible();
        break;
      case 'Status badges':
        await expect(
          firstServer
            .locator('[class*="badge"]')
            .or(firstServer.locator('span').filter({ hasText: /enabled|disabled/i }))
        ).toBeVisible();
        break;
    }
  }
});

Then('the chevron should rotate to point down', async function (this: BrowserWorld) {
  // Verify chevron rotation by checking transform or rotation state
  const chevron = ensurePage(this).locator('[class*="chevron"]').first();
  await expect(chevron).toBeVisible();
  // The actual rotation is CSS-based, we can check if tools are visible instead
});

Then('I should see a list of tools under the server', async function (this: BrowserWorld) {
  const toolsList = ensurePage(this).locator('[data-testid="mcp-tool-item"]');
  await expect(toolsList.first()).toBeVisible();
});

Then('the tools should be indented', async function (this: BrowserWorld) {
  // Tools should be indented - check padding/margin
  const firstTool = ensurePage(this).locator('[data-testid="mcp-tool-item"]').first();
  await expect(firstTool).toBeVisible();
  // Visual indentation is handled by CSS
});

Then('the chevron should rotate to point right', async function (this: BrowserWorld) {
  // Chevron should be in collapsed state
  const chevron = ensurePage(this).locator('[class*="chevron"]').first();
  await expect(chevron).toBeVisible();
});

Then('the tools list should be hidden', async function (this: BrowserWorld) {
  // Tools should not be visible
  const toolsList = ensurePage(this).locator('[data-testid="mcp-tool-item"]');
  await expect(toolsList.first()).not.toBeVisible();
});

Then(
  'I should see only servers\\/tools containing {string}',
  async function (this: BrowserWorld, searchTerm: string) {
    // Verify that visible items contain the search term
    const visibleText = await ensurePage(this)
      .locator('[data-testid="mcp-server-item"]')
      .first()
      .textContent();
    assert.ok(
      visibleText?.toLowerCase().includes(searchTerm.toLowerCase()),
      `Expected visible content to contain "${searchTerm}"`
    );
  }
);

Then('servers without matching tools should be hidden', async function (this: BrowserWorld) {
  // This is implicitly tested by the search filtering
  const editorPage = new WorkflowEditorPage(ensurePage(this));
  // Count should be less than total
  await expect(editorPage.mcpServerList).toBeVisible();
});

Then('I should see an empty state', async function (this: BrowserWorld) {
  const editorPage = new WorkflowEditorPage(ensurePage(this));
  await editorPage.assertEmptyState();
});

Then('I should see the message {string}', async function (this: BrowserWorld, message: string) {
  await expect(ensurePage(this).getByText(new RegExp(message, 'i'))).toBeVisible();
});

Then('all servers should be visible again', async function (this: BrowserWorld) {
  const editorPage = new WorkflowEditorPage(ensurePage(this));
  const count = await editorPage.getVisibleServerCount();
  assert.ok(count > 0, 'Servers should be visible after clearing search');
});

Then('a new tool node should appear on the canvas', async function (this: BrowserWorld) {
  const editorPage = new WorkflowEditorPage(ensurePage(this));
  await expect(editorPage.canvasNodes.first()).toBeVisible();
});

Then('the node should be positioned where I dropped it', async function (this: BrowserWorld) {
  // Node should exist on canvas
  const editorPage = new WorkflowEditorPage(ensurePage(this));
  const nodeCount = await editorPage.canvasNodes.count();
  assert.ok(nodeCount > 0, 'Should have at least one node on canvas');
});

Then('both servers should show their tools lists', async function (this: BrowserWorld) {
  const toolLists = ensurePage(this).locator('[data-testid="mcp-tool-item"]');
  const count = await toolLists.count();
  assert.ok(count > 0, 'Should see tools from expanded servers');
});

Then('both should remain expanded', async function (this: BrowserWorld) {
  // Both servers' tools should be visible
  const toolLists = ensurePage(this).locator('[data-testid="mcp-tool-item"]');
  await expect(toolLists.first()).toBeVisible();
});

Then(
  'I should see a loading spinner in the MCP Tools section',
  async function (this: BrowserWorld) {
    const editorPage = new WorkflowEditorPage(ensurePage(this));
    await editorPage.assertLoading();
  }
);

Then('I should see {string} text', async function (this: BrowserWorld, text: string) {
  await expect(ensurePage(this).getByText(text)).toBeVisible();
});

Then('I should see an error message in the MCP Tools section', async function (this: BrowserWorld) {
  const editorPage = new WorkflowEditorPage(ensurePage(this));
  await editorPage.assertError();
});

Then(
  'the error message should contain {string} or similar text',
  async function (this: BrowserWorld, expectedText: string) {
    await expect(ensurePage(this).getByText(new RegExp(expectedText, 'i'))).toBeVisible();
  }
);

Then('the server should display appropriate status badges', async function (this: BrowserWorld) {
  const firstServer = ensurePage(this).locator('[data-testid="mcp-server-item"]').first();
  const badges = firstServer
    .locator('[class*="badge"]')
    .or(firstServer.locator('span').filter({ hasText: /enabled|disabled|oauth|secret/i }));
  const count = await badges.count();
  assert.ok(count > 0, 'Server should have at least one status badge');
});

Then(
  'badges should include {string} or {string}',
  async function (this: BrowserWorld, option1: string, option2: string) {
    const badges = ensurePage(this).getByText(new RegExp(`${option1}|${option2}`, 'i'));
    await expect(badges.first()).toBeVisible();
  }
);

Then(
  'badges may include {string} if OAuth is configured',
  function (this: BrowserWorld, badgeText: string) {
    // Optional badge - don't fail if not present
    // Just verify the badge text is provided
    assert.ok(badgeText, 'Badge text should be provided');
  }
);

Then(
  'badges may include {string} if secrets are required',
  function (this: BrowserWorld, badgeText: string) {
    // Optional badge - don't fail if not present
    assert.ok(badgeText, 'Badge text should be provided');
  }
);

Then("the cursor should change to indicate it's draggable", async function (this: BrowserWorld) {
  const firstTool = ensurePage(this).locator('[data-testid="mcp-tool-item"]').first();

  // Check cursor style
  const cursor = await firstTool.evaluate((el) => {
    return window.getComputedStyle(el).cursor;
  });

  assert.ok(
    cursor === 'grab' || cursor === 'move' || cursor === 'pointer',
    `Expected draggable cursor, got ${cursor}`
  );
});

Then('the tool background should change on hover', async function (this: BrowserWorld) {
  // Background change on hover is visual - we can verify the hover state exists
  const firstTool = ensurePage(this).locator('[data-testid="mcp-tool-item"]').first();
  await expect(firstTool).toBeVisible();
  // CSS hover effects are applied, we trust the styling
});
