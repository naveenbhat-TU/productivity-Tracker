import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  workers: 1, // Extensions often conflict if multiple instances run at once
  // Total time allowed for a single test to finish (Start to Finish)
  timeout: 0,

  expect: {
    // How long expect(locator).toBeVisible() should wait before failing
    timeout: 30 * 1000, // 10 seconds 
  },

  use: {
    // How long page.click() or page.fill() should wait for an element to appear
    actionTimeout: 30 * 1000, // 15 seconds

    // How long page.goto() or page.waitForLoadState() should wait
    navigationTimeout: 30 * 1000, // 30 seconds

    headless: false, // Mandatory for extension testing
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'setup',
      testMatch: '**/auth.setup.ts',
    },
    {
      name: 'chromium',
      testMatch: '**/*.spec.ts',
      testIgnore: '**/auth.setup.ts',
      use: { 
        ...devices['Desktop Chrome'] , 
        //storageState: 'user.json',
       },
       //dependencies: ['setup'],
    },
  ],
});