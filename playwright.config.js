import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/browser',
  timeout: 15000,
  expect: { timeout: 5000 },
  fullyParallel: true,
  workers: 4,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: { headless: true, browserName: 'chromium', actionTimeout: 5000, navigationTimeout: 10000 },
});
