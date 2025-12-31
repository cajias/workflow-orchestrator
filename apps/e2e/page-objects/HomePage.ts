/**
 * Home Page Object
 *
 * Page object for the application homepage/dashboard.
 */
import type { Page, Locator } from 'playwright';

export class HomePage {
  readonly page: Page;
  readonly baseUrl: string;
  readonly newWorkflowButton: Locator;
  readonly recentExecutions: Locator;

  constructor(page: Page, baseUrl = 'http://localhost:3000') {
    this.page = page;
    this.baseUrl = baseUrl;
    this.newWorkflowButton = page
      .getByRole('button', { name: /new workflow/i })
      .or(page.getByRole('link', { name: /new workflow/i }));
    this.recentExecutions = page.getByText(/recent executions/i);
  }

  /**
   * Navigate to the homepage
   */
  async goto(): Promise<void> {
    await this.page.goto(this.baseUrl + '/');
  }

  /**
   * Click the "New Workflow" button to navigate to workflow editor
   */
  async clickNewWorkflow(): Promise<void> {
    await this.newWorkflowButton.click();
    // Wait for navigation
    await this.page.waitForURL(/\/workflows\/new/);
  }
}
