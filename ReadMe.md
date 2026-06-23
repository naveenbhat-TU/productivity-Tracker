npx playwright test --project=setup // Run this command once to save the login data and it runs the auth.setup.ts file

npx playwright test extension.spec.ts // To run the specific test file

$x("//xpath") $\rightarrow$ Use when you have slashes and brackets.

$('.css-selector') $\rightarrow$ Use when you have dots, classes, or IDs.

//input[@placeholder='Enter Flagged ID']/../../p Traversing Upward 

$x("//p[normalize-space()='Productivity Tracker']") // this is used when we have multiple space present in html

setTimeout(() => { debugger; }, 3000); //If selectorhub debugger doesn't work use this in console

//ul/li/div//p

placeholder Enter Reporter ID 2
Select Type
//ul/li
Enter Reporter ID
.datePickerInput 
//div[contains(@class, 'datepicker__day') and @tabindex='0']
.nativeTimeInput

