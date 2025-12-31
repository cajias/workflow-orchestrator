/**
 * Browser World
 *
 * Extended Cucumber World with Playwright browser automation.
 * Used for UI/frontend E2E tests.
 */
import { World, IWorldOptions, setWorldConstructor } from '@cucumber/cucumber';
import type { Browser, BrowserContext, Page } from 'playwright';

export interface BrowserWorldOptions extends IWorldOptions {
  browser?: Browser;
}

export class BrowserWorld extends World {
  public browser?: Browser;
  public context?: BrowserContext;
  public page?: Page;
  public baseUrl: string;

  constructor(options: BrowserWorldOptions) {
    super(options);
    this.browser = options.browser;
    this.baseUrl = process.env['WEB_URL'] || 'http://localhost:3000';
  }

  /**
   * Initialize a new browser context and page
   */
  async init(): Promise<void> {
    if (!this.browser) {
      // Playwright browser will be provided by Before hook
      throw new Error('Browser not initialized. Playwright setup may be missing.');
    }

    this.context = await this.browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: process.env['RECORD_VIDEO'] === 'true' ? { dir: 'reports/videos' } : undefined,
    });

    this.page = await this.context.newPage();

    // Set default timeout
    this.page.setDefaultTimeout(10000);
  }

  /**
   * Navigate to a path relative to base URL
   */
  async goto(path: string): Promise<void> {
    if (!this.page) {
      throw new Error('Page not initialized');
    }
    const url = path.startsWith('http') ? path : `${this.baseUrl}${path}`;
    await this.page.goto(url);
  }

  /**
   * Get current URL path
   */
  currentPath(): string {
    if (!this.page) {
      throw new Error('Page not initialized');
    }
    const url = new URL(this.page.url());
    return url.pathname;
  }

  /**
   * Take a screenshot
   */
  async screenshot(name: string): Promise<void> {
    if (!this.page) {
      throw new Error('Page not initialized');
    }
    await this.page.screenshot({
      path: `reports/screenshots/${name}.png`,
      fullPage: true,
    });
  }

  /**
   * Cleanup browser context and page
   */
  async cleanup(): Promise<void> {
    if (this.page) {
      await this.page.close();
      this.page = undefined;
    }
    if (this.context) {
      await this.context.close();
      this.context = undefined;
    }
  }
}

// Set BrowserWorld as the constructor for UI tests
// This will override the default E2EWorld set in world.ts
setWorldConstructor(BrowserWorld);
