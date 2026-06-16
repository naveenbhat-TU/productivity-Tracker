import { test, expect } from '../fixtures';
import fs from 'fs';

test.describe('Verifying the text', () => {
  // 🌟 Forces tests to run sequentially inside the SAME browser context
  test.describe.configure({ mode: 'serial' });
  let sharedPage: any;
  test.beforeAll(async ({ page }) => {
    sharedPage = page;
  });

  test('Verify Main Dashboard display the correct application header title', async ({ page }) => {
    const application_title = page.locator("//p[normalize-space()='Productivity Tracker']");
    await expect(application_title).toHaveText('Productivity Tracker');
  });

  test('Verify Main Dashboard should display the activity history filter section', async ({ page }) => {
    await expect(page.getByText('Activity History')).toBeVisible();
  });

  test('Verify Main Dashboard should display total tickets card', async ({ page }) => {
    await expect(page.getByText('Total Tickets')).toBeVisible();
  });

  test('Verify Main Dashboard should display total active time card', async ({ page }) => {
    await expect(page.getByText('Total Active Time')).toBeVisible();
  });

  test('Verify Main Dashboard should display total productive time card', async ({ page }) => {
    await expect(page.getByText('Total Productive Time')).toBeVisible();
  });

  test('Verify Main Dashboard should verify the start activity primary button is visible and active', async ({ page }) => {
    const activity_button = page.locator("//button[text()='Start Activity']");
    await expect(activity_button).toBeVisible();
    await expect(activity_button).toBeEnabled();

  });

  test('Verify Main Dashboard should display company branding logo in the footer', async ({ page }) => {
    const logo = page.locator('img[src*="task-us"]');
    await expect(logo).toBeVisible();
  });

  test('Verify Main Dashboard should verify the logout button is present and accessible', async ({ page }) => {
    const logout_button = page.getByText("LogOut");
    await expect(logout_button).toBeVisible();
    await expect(logout_button).toBeEnabled();
  });
});


