/**
 * Browser Hooks
 *
 * Playwright setup and teardown for browser tests.
 */
import { Before, After, BeforeAll, AfterAll, Status } from '@cucumber/cucumber';
import { chromium, type Browser } from 'playwright';

import type { BrowserWorld } from './browser-world';

let browser: Browser | undefined;

/**
 * Start Playwright browser before all tests
 */
BeforeAll(async function () {
  browser = await chromium.launch({
    headless: process.env['HEADLESS'] !== 'false',
    slowMo: process.env['SLOW_MO'] ? parseInt(process.env['SLOW_MO']) : 0,
  });
});

/**
 * Close Playwright browser after all tests
 */
AfterAll(async function () {
  if (browser) {
    await browser.close();
    browser = undefined;
  }
});

/**
 * Initialize browser context and page before each scenario
 */
Before(async function (this: BrowserWorld) {
  // Only run for browser tests (check if this is BrowserWorld)
  if (typeof this.init !== 'function') {
    return; // Not a browser test, skip
  }

  if (!browser) {
    throw new Error('Browser not initialized');
  }

  // Attach browser to world
  this.browser = browser;

  // Initialize context and page
  await this.init();
});

/**
 * Cleanup browser context after each scenario
 */
After(async function (this: BrowserWorld, { result, pickle }) {
  // Only run for browser tests (check if this is BrowserWorld)
  if (typeof this.cleanup !== 'function') {
    return; // Not a browser test, skip
  }

  // Take screenshot on failure
  if (result?.status === Status.FAILED) {
    const scenarioName = pickle.name.replace(/\s+/g, '-').toLowerCase();
    if (typeof this.screenshot === 'function') {
      await this.screenshot(`failed-${scenarioName}`);
    }
  }

  await this.cleanup();
});
