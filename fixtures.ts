import { test as base, chromium, type BrowserContext, type Page } from '@playwright/test';
import path from 'path';
import fs from 'fs';

export const test = base.extend<{
  context: BrowserContext;
  extensionId: string;
  page: Page; 
}>({
  context: async ({}, use) => {
    const pathToExtension = path.join(__dirname, 'extension-files');
    const userDataDir = path.join(__dirname, 'user-data');
    
    const context = await chromium.launchPersistentContext(userDataDir, {
      headless: false,
      args: [
        `--disable-extensions-except=${pathToExtension}`,
        `--load-extension=${pathToExtension}`,
      ],
    });
    await use(context);
    await context.close();
  },

  extensionId: async ({ context }, use) => {
    let [background] = context.serviceWorkers();
    if (!background) {
      background = await context.waitForEvent('serviceworker');
    }
    const extensionId = background.url().split('/')[2];
    await use(extensionId);
  },

  // 🌟 THE FIX: Added 'testInfo' as the third argument here
  page: async ({ context, extensionId }, use, testInfo) => {
    let extensionPage = context.pages()[0];
    if (!extensionPage) extensionPage = await context.newPage();

    // 🌟 SMART CHECK: Only run login injection if we are NOT running the 'setup' project
    if (testInfo.project.name !== 'setup') {
      console.log("[Fixture] Main test detected. Injecting saved session data...");
      
      await extensionPage.goto(`chrome-extension://${extensionId}/index.html`);

      const sessionPath = path.resolve(process.cwd(), 'session.json');

      if (fs.existsSync(sessionPath)) {
        const sessionData = fs.readFileSync(sessionPath, 'utf8');
        await extensionPage.evaluate((data) => {
          const storage = JSON.parse(data);
          for (const key in storage) {
            localStorage.setItem(key, storage[key]);
          }
        }, sessionData);
        await extensionPage.reload();
      } else {
        console.warn("⚠️ session.json not found! Running test in an unauthenticated state.");
      }
    } else {
      // If it IS the setup project, we do absolutely nothing and let auth.setup.ts handle it
      console.log("[Fixture] Setup project detected. Handing over a clean browser page for a fresh login.");
    }

    // Hand the page over to whatever file called it
    await use(extensionPage);
  }
});

export const expect = test.expect;