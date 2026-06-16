import { chromium, type BrowserContext, type Page } from '@playwright/test';
import path from 'path';
import fs from 'fs';

/**
 * Boots up the Chromium browser with the unpacked extension loaded,
 * injects saved session credentials, and hands back the active page context.
 */
export async function bootstrapExtension(): Promise<{ context: BrowserContext; page: Page }> {
  const pathToExtension = path.resolve(process.cwd(), 'extension-files');
  const userDataDir = path.resolve(process.cwd(), 'user-data');
  
  // 1. Launch browser process with extension arguments
  const context = await chromium.launchPersistentContext(userDataDir, {
    headless: false,
    args: [
      `--disable-extensions-except=${pathToExtension}`,
      `--load-extension=${pathToExtension}`,
    ],
  });

  // 2. Locate the extension ID dynamically
  let [background] = context.serviceWorkers();
  if (!background) {
    background = await context.waitForEvent('serviceworker');
  }
  const extensionId = background.url().split('/')[2];

  // 3. Navigate directly to the extension interface
  const page = context.pages()[0] || await context.newPage();
  await page.goto(`chrome-extension://${extensionId}/index.html`);

  // 4. Handle authentication injection
  const sessionPath = path.resolve(process.cwd(), 'session.json');
  if (fs.existsSync(sessionPath)) {
    const sessionData = fs.readFileSync(sessionPath, 'utf8');
    await page.evaluate((data) => {
      const storage = JSON.parse(data);
      for (const key in storage) {
        localStorage.setItem(key, storage[key]);
      }
    }, sessionData);
    
    await page.reload();
    console.log("[Setup] Shared browser session ready and fully authenticated!");
  } else {
    console.warn("⚠️ session.json not found! Running tests unauthenticated.");
  }

  return { context, page };
}