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
    await sharedPage.getByText("Start Activity").click();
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
      'Action Implemented *','Details About the reason for the action *'];
    const listItems = sharedPage.locator("//form/div/div//p");
    await listItems.first().waitFor({state:'visible'});
    const acutalListItems = await listItems.allTextContents();
    console.log(acutalListItems);
    expect(acutalListItems).toEqual(expectedList);
  });

  test('Verify error message appears for all mandatory field if user tries to End task', async ()=>{
    await sharedPage.getByText("End Task").click();
    const expectedErrorList = ["MultiSelect is required","Reporter ID 2 is required","Type is required",
      "Reporter ID is required","Empire's 'Created At' Date (PST) is required","Empire's 'Created At' Time (PST) is required",
      "Empire Tagged Status is required","Action Implemented is required","Details About the reason for the action is required"];

    const actualList = sharedPage.locator("//p[contains(@class,'Mui-error')]");
    await actualList.first().waitFor({state:'visible'});
    const actualListAllItems = await actualList.allTextContents();
    expect(actualListAllItems).toEqual(expectedErrorList);
  });

  test('Verify user can select mutiple option for MultiSelect Dropdown', async ()=>{
    
    async function selectOptions(page: any, optionsToSelect:string[]){
      await page.getByText("Select MultiSelect").click();
      for(const option of optionsToSelect){
        const optionLocator = page.locator(`//ul/li/div//p[normalize-space()='${option}']`);
        await optionLocator.waitFor({ state: 'visible' });
        await optionLocator.click();
      }
      await page.keyboard.press('Escape');
    }
    await selectOptions(sharedPage, ['Audio', 'Message', '24 hour suspension']);
  });

  test("Fill all other fields", async ()=>{
    await sharedPage.getByPlaceholder("Enter Reporter ID 2", { exact: true }).fill("13");
    await sharedPage.getByPlaceholder("Select Type", { exact: true }).click();

    async function selectSingleType(baseXpath:string, page:any, option:string) {
    const targetOption = page.locator(`${baseXpath}[normalize-space(.)='${option}']`);
    await targetOption.waitFor({ state: 'visible' });
    await targetOption.click();
    }
    await selectSingleType("//ul/li",sharedPage, "Blocked Media");
    await sharedPage.getByPlaceholder("Enter Reporter ID", { exact: true }).fill("12");
    await sharedPage.locator(".datePickerInput").click();
    await sharedPage.locator("//div[contains(@class, 'datepicker__day') and @tabindex='0']").click();
    await sharedPage.locator(".nativeTimeInput").click();
await sharedPage.locator(".nativeTimeInput").pressSequentially("1111A");
    await sharedPage.getByPlaceholder("Select Empire Tagged Status", { exact: true }).click();
    await selectSingleType("//ul/li",sharedPage, "Valid");
    await sharedPage.getByPlaceholder("Select Action Implemented", { exact: true }).click();
    await selectSingleType("//ul/li",sharedPage, "24 hour suspension");
    await sharedPage.getByPlaceholder("Enter Details About the reason for the action", { exact: true }).fill("Testing");
  });

  test("Success Message appears after submitting the form", async ()=>{
    await sharedPage.getByText("End Task").click();
    const taskToast = sharedPage.locator('.Toastify__toast', { hasText: "Task Completed successfully!'" });
    await expect(taskToast).toBeVisible();
    await sharedPage.getByText("End Session").click();
    await sharedPage.pause();
  })







});