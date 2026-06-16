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

  test('Verify campaign name  correctly displayed', async () => {
    //await sharedPage.getByText("Start Activity").click();
    const campaignContainer = sharedPage.locator('.campignHeadingContainer', { hasText: 'Campaign' });
    await expect(campaignContainer).toContainText('CantinaAI');
  });

  test('Verify the selection of form is mandatory field', async ()=>{
    const formLabel = sharedPage.locator('.campaignLabel', { hasText: 'Form' });
    const asterisk = formLabel.locator('.astrickDynamicForm');
    await expect(asterisk).toBeVisible();
    await expect(asterisk).toHaveText(' *');
    await sharedPage.getByPlaceholder("Select form").click();
    await sharedPage.getByText("T&S Content Moderation").click();
  });

  test('Verify the selection of Flagged ID is mandatory field', async()=>{
    const flaggedID = sharedPage.locator('.campaignLabel', { hasText: 'Flagged ID' });
    const asterisk = flaggedID.locator('.astrickDynamicForm');
    await expect(asterisk).toBeVisible();
    await expect(asterisk).toHaveText(' *');
  });

  test('Verify error message appears if user tries to start task without Flagged ID', async()=>{
    await sharedPage.getByText("Start Task").click();
    await expect(sharedPage.locator("//input[@placeholder='Enter Flagged ID']/../../p")).toHaveText("Flagged ID is required");
  });

  test('Verify user gets success message after starting the task', async ()=>{
    await sharedPage.getByPlaceholder("Enter Flagged ID").fill("001");
    await sharedPage.getByText("Start Task").click();
    const taskToast = sharedPage.locator('.Toastify__toast', { hasText: 'Task started successfully!' });
    await expect(taskToast).toBeVisible();
  });

  test('Verify the all the form field header are correct', async ()=>{
    const expectedList = ['Flagged ID *','TextArea','MultiSelect *','Reporter ID 2 *','Type *','Reporter ID *',
      "Empire's 'Created At' Date (PST) *","Empire's 'Created At' Time (PST) *",'Empire Tagged Status *',
      'Action Implemented *','Details About the reason for the action *']
    const listItems = sharedPage.locator("//form/div/div//p");
    await listItems.first().waitFor({state:'visible'});
    const acutalListItems = await listItems.allTextContents();
    console.log(acutalListItems);
    expect(acutalListItems).toEqual(expectedList);
  });

  





});