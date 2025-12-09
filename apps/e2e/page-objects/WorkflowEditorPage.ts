/**
 * Workflow Editor Page Object
 *
 * Page object for the workflow editor UI.
 */
import type { Page, Locator } from 'playwright';
import { expect } from 'playwright/test';

export class WorkflowEditorPage {
  readonly page: Page;
  readonly baseUrl: string;

  // Left Sidebar - Add Nodes Section
  readonly addNodesHeading: Locator;
  readonly agentTaskButton: Locator;
  readonly toolButton: Locator;
  readonly sequenceButton: Locator;
  readonly parallelButton: Locator;
  readonly conditionalButton: Locator;
  readonly sequenceContainerButton: Locator;
  readonly parallelContainerButton: Locator;

  // Left Sidebar - MCP Tools Section
  readonly mcpToolsHeading: Locator;
  readonly mcpSearchBox: Locator;
  readonly mcpServerList: Locator;
  readonly mcpLoadingSpinner: Locator;
  readonly mcpErrorMessage: Locator;
  readonly mcpEmptyState: Locator;

  // Canvas
  readonly canvas: Locator;
  readonly canvasNodes: Locator;

  // Properties Panel
  readonly propertiesPanel: Locator;
  readonly propertiesPanelCloseButton: Locator;

  constructor(page: Page, baseUrl = 'http://localhost:3000') {
    this.page = page;
    this.baseUrl = baseUrl;

    // Add Nodes Section
    this.addNodesHeading = page.getByText('Add Nodes', { exact: true });
    this.agentTaskButton = page.getByRole('button', { name: '+ Agent Task', exact: true });
    this.toolButton = page.getByRole('button', { name: '+ Tool', exact: true });
    this.sequenceButton = page.getByRole('button', { name: '+ Sequence', exact: true });
    this.parallelButton = page.getByRole('button', { name: '+ Parallel', exact: true });
    this.conditionalButton = page.getByRole('button', { name: '+ Conditional', exact: true });
    this.sequenceContainerButton = page.getByRole('button', {
      name: '+ Sequence Container',
      exact: true,
    });
    this.parallelContainerButton = page.getByRole('button', {
      name: '+ Parallel Container',
      exact: true,
    });

    // MCP Tools Section
    this.mcpToolsHeading = page.getByText('MCP Tools', { exact: true });
    this.mcpSearchBox = page.getByPlaceholder('Search tools...');
    this.mcpServerList = page.locator('[data-testid="mcp-server-list"]').or(
      // Fallback: find the container with server items
      page.locator('text=MCP Tools').locator('..').locator('[role="list"]')
    );
    this.mcpLoadingSpinner = page
      .locator('text=Loading...')
      .or(page.locator('[data-testid="loading-spinner"]'));
    this.mcpErrorMessage = page
      .locator('[role="alert"]')
      .or(page.locator('text=/failed to load/i'));
    this.mcpEmptyState = page
      .locator('text=/no tools match/i')
      .or(page.locator('text=/no mcp servers/i'));

    // Canvas
    this.canvas = page.locator('.react-flow').or(page.locator('[data-testid="flow-canvas"]'));
    this.canvasNodes = this.canvas.locator('.react-flow__node');

    // Properties Panel
    this.propertiesPanel = page
      .locator('[data-testid="properties-panel"]')
      .or(page.locator('aside').filter({ hasText: /properties/i }));
    this.propertiesPanelCloseButton = this.propertiesPanel.getByRole('button', {
      name: /close/i,
    });
  }

  /**
   * Navigate to the workflow editor page
   */
  async goto(): Promise<void> {
    await this.page.goto(this.baseUrl + '/workflows/new');
    // Wait for the page to be ready
    await this.addNodesHeading.waitFor({ state: 'visible' });
  }

  /**
   * Get all node creation buttons
   */
  getNodeCreationButtons(): Locator[] {
    return [
      this.agentTaskButton,
      this.toolButton,
      this.sequenceButton,
      this.parallelButton,
      this.conditionalButton,
      this.sequenceContainerButton,
      this.parallelContainerButton,
    ];
  }

  /**
   * Get a server by name
   */
  getMcpServer(serverName: string): Locator {
    return this.page.locator(`text="${serverName}"`).locator('..').first();
  }

  /**
   * Get server chevron icon
   */
  getServerChevron(serverName: string): Locator {
    const server = this.getMcpServer(serverName);
    return server.locator('[class*="chevron"]').or(server.locator('span').first());
  }

  /**
   * Get tools list for a server
   */
  getServerTools(serverName: string): Locator {
    const server = this.getMcpServer(serverName);
    return server
      .locator('..')
      .locator('[class*="tools"]')
      .or(server.locator('..').locator('div').filter({ hasText: /./ }));
  }

  /**
   * Get a specific tool by name
   */
  getTool(toolName: string): Locator {
    return this.page.locator(`text="${toolName}"`).first();
  }

  /**
   * Toggle MCP server expansion (expand or collapse)
   */
  async toggleServer(serverName: string): Promise<void> {
    const server = this.getMcpServer(serverName);
    await server.click();
    // Wait for animation
    await this.page.waitForTimeout(300);
  }

  /**
   * Expand an MCP server
   */
  async expandServer(serverName: string): Promise<void> {
    await this.toggleServer(serverName);
  }

  /**
   * Collapse an MCP server
   */
  async collapseServer(serverName: string): Promise<void> {
    await this.toggleServer(serverName);
  }

  /**
   * Search for tools
   */
  async searchTools(query: string): Promise<void> {
    await this.mcpSearchBox.fill(query);
    // Wait for filtering to complete
    await this.page.waitForTimeout(200); // Debounce delay
  }

  /**
   * Clear search
   */
  async clearSearch(): Promise<void> {
    await this.mcpSearchBox.clear();
    await this.page.waitForTimeout(200);
  }

  /**
   * Drag a tool to the canvas
   */
  async dragToolToCanvas(toolName: string, x: number, y: number): Promise<void> {
    const tool = this.getTool(toolName);
    const canvas = this.canvas;

    // Get bounding boxes
    const toolBox = await tool.boundingBox();
    const canvasBox = await canvas.boundingBox();

    if (!toolBox || !canvasBox) {
      throw new Error('Could not get bounding boxes for drag operation');
    }

    // Perform drag
    await this.page.mouse.move(toolBox.x + toolBox.width / 2, toolBox.y + toolBox.height / 2);
    await this.page.mouse.down();
    await this.page.mouse.move(canvasBox.x + x, canvasBox.y + y);
    await this.page.mouse.up();

    // Wait for node to be created
    await this.page.waitForTimeout(500);
  }

  /**
   * Get count of servers visible
   */
  async getVisibleServerCount(): Promise<number> {
    const servers = this.page
      .locator('text="MCP Tools"')
      .locator('..')
      .locator('[role="listitem"]')
      .or(
        // Fallback: count elements that look like servers
        this.page
          .locator('[class*="ServerNode"]')
          .or(this.page.locator('[class*="server"]').filter({ has: this.page.locator('span') }))
      );
    return await servers.count();
  }

  /**
   * Assert MCP section is in loading state
   */
  async assertLoading(): Promise<void> {
    await expect(this.mcpLoadingSpinner).toBeVisible();
  }

  /**
   * Assert MCP section shows error
   */
  async assertError(expectedMessage?: string): Promise<void> {
    await expect(this.mcpErrorMessage).toBeVisible();
    if (expectedMessage) {
      await expect(this.mcpErrorMessage).toContainText(expectedMessage);
    }
  }

  /**
   * Assert empty state is shown
   */
  async assertEmptyState(expectedMessage?: string): Promise<void> {
    await expect(this.mcpEmptyState).toBeVisible();
    if (expectedMessage) {
      await expect(this.mcpEmptyState).toContainText(expectedMessage);
    }
  }
}
