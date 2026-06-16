import { test, expect, type BrowserContext, type Page } from '@playwright/test';
import { bootstrapExtension } from '../utils/extensionUtils';

test.describe('Verifying the text', () => {
  test.describe.configure({ mode: 'serial' });

  let context: BrowserContext;
  let sharedPage: Page;

  // 🌟 Clean & Minimalist Initialization
  test.beforeAll(async () => {
    const setup = await bootstrapExtension();
    context = setup.context;
    sharedPage = setup.page;
  });

  test.afterAll(async () => {
    if (context) {
      await context.close();
    }
  });

  /* -------------------------------------------------------------------------
     THE TEST CASES (Clean, scannable, and easy to maintain)
     ------------------------------------------------------------------------- */

  test('Verify Main Dashboard display the correct application header title', async () => {
    const application_title = sharedPage.locator("//p[normalize-space()='Productivity Tracker']");
    await expect(application_title).toBeVisible();
  });

  test('Verify Main Dashboard should display the activity history filter section', async () => {
    await expect(sharedPage.getByText('Activity History')).toBeVisible();
  });

  test('Verify Main Dashboard should display total tickets card', async () => {
    await expect(sharedPage.getByText('Total Tickets')).toBeVisible();
  });

  test('Verify Main Dashboard should display total active time card', async () => {
    await expect(sharedPage.getByText('Total Active Time')).toBeVisible();
  });

  test('Verify Main Dashboard should display total productive time card', async () => {
    await expect(sharedPage.getByText('Total Productive Time')).toBeVisible();
  });

  test('Verify Main Dashboard should verify the start activity primary button is visible and active', async () => {
    const activity_button = sharedPage.locator("//button[normalize-space()='Start Activity']");
    await expect(activity_button).toBeVisible();
    await expect(activity_button).toBeEnabled();
  });

  test('Verify Main Dashboard should display company branding logo in the footer', async () => {
    const logo = sharedPage.locator('img[src*="task-us"]');
    await expect(logo).toBeVisible();
  });

  test('Verify Main Dashboard should verify the logout button is present and accessible', async () => {
    const logout_button = sharedPage.getByText("LogOut");
    await expect(logout_button).toBeVisible();
    await expect(logout_button).toBeEnabled();
  });
});