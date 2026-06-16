import { test as setup } from '../fixtures';
import fs from 'fs';
import path from 'path';

setup('authenticate', async ({ page, extensionId, context }) => {

  // 🌟 STEP 0: Prime the Cloudflare Cookies First!
  console.log("Checking Cloudflare Zero Trust gate...");
  await page.goto('https://dev.adminportal.app.taskus.com');
  await page.waitForLoadState('load');

  // If Cloudflare intercepts us, pause the script and let us log in manually
  if (page.url().includes('cloudflareaccess.com')) {
    console.log("🛑 Cloudflare Access Gate detected!");
    console.log("👉 Please complete the Cloudflare authentication in the browser window now.");
    console.log("👉 Once you are fully authenticated, click 'Resume' in the Playwright Inspector window.");
    
    await page.pause(); // ⏸️ This freezes the script and hands control to you!
  } else {
    console.log("✅ Cloudflare session already valid. Proceeding to extension...");
  }

  await page.goto(`chrome-extension://${extensionId}/index.html`);
  
  // Your existing login logic
  await page.getByPlaceholder('Enter Your Email').fill('naveen.bhat@taskus.com');
  const popupPromise = context.waitForEvent('page');
  await page.locator("//button[@type='submit']").click();
  
  const pingPage = await popupPromise;
  await pingPage.waitForLoadState();

  try {
  await pingPage.locator("#username").waitFor({ state: 'visible', timeout: 5000 });
  console.log("Ping Login page detected. Performing Ping Authentication...");

  await pingPage.locator("#username").fill("nb3294878");
  await pingPage.locator("#password").fill("Password@12345");
  await pingPage.locator("#signOnButton").click();
  
  // Handle the 'Verify it's you' and 'Continue' steps
  await pingPage.locator("//span[contains(text(),'Verify it')]").waitFor();
  await pingPage.locator("//span[text()='Continue']").click();
  await pingPage.locator("//span[text()='Choose an account']").waitFor();
  await pingPage.locator(".DOLDDf").click();
  }
  catch (error) {
    console.log("Ping auth was already saved in user-data! Bypassed straight to Google.");
    await pingPage.locator("//span[text()='Choose an account']").waitFor();
    await pingPage.locator(".DOLDDf").click();
  }
  await pingPage.waitForEvent('close').catch(() => console.log("Ping window closed"));
  const dashboardElement = page.locator("//button[text()='Start Activity']");
  await dashboardElement.waitFor({ state: 'visible', timeout: 30000 });
  // 7. CAPTURE & SAVE
  const storage = await page.evaluate(() => JSON.stringify(localStorage));
  const sessionPath = path.resolve(process.cwd(), 'session.json');
  fs.writeFileSync(sessionPath, storage);
  console.log("Success! Session captured and saved to:", sessionPath);
});