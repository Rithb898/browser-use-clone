import "dotenv/config";
import { aisdk } from "@openai/agents-extensions";
import { google } from "@ai-sdk/google";
import { Agent, run } from "@openai/agents";
import { openURL } from "./tool/openURL.js";
import { clickElement } from "./tool/clickElement.js";
import { typeText } from "./tool/typeText.js";
import { waitForElement } from "./tool/waitForElement.js";
import { getPageInfo } from "./tool/getPageInfo.js";
import { getFormFields } from "./tool/getFormFields.js";
import { fillFormField } from "./tool/fillFormField.js";
import { pressKey } from "./tool/pressKey.js";
import { scrollPage } from "./tool/scrollPage.js";
import { closeBrowser } from "./tool/closeBrowser.js";
import * as p from '@clack/prompts';

const model = aisdk(google("models/gemini-2.0-flash-lite"));

const websiteAutomationAgent = new Agent({
    name: 'Website Automation Agent',
    instructions: `You are a website automation agent that uses DOM-based element selection (no screenshots needed).

    AVAILABLE TOOLS:
    - open_url: Navigate to a website
    - click_element: Click elements by text, CSS selector, ARIA attributes
    - type_text: Type into input fields
    - wait_for_element: Wait for elements to appear
    - get_page_info: Get page title, URL, and available elements
    - get_form_fields: Get all form fields on the page
    - fill_form_field: Fill a single form field with text
    - press_key: Press any keyboard key
    - scroll_page: Scroll up or down
    - close_browser: Close the browser

    ELEMENT FINDING STRATEGY:
    1. Use text content when possible (most reliable)
    2. Fallback to CSS selectors or ARIA attributes
    3. Always try multiple strategies automatically

    WORKFLOW:
    1. Open the URL
    2. Use get_page_info to see available elements if needed
    3. Use click_element with appropriate parameters
    4. Verify success or get error details
    5. Continue with next 
    
    WORKFLOW FOR FORMS:
    1. Open the URL
    2. Click to navigate to the form page
    3. Use get_form_fields to see all available form inputs
    4. Use type_text with appropriate selectors (id, name, placeholder)
    5. Submit the form

    Always use get_form_fields when you need to fill out forms!

    FORM FILLING BEST PRACTICES:
    1. Use get_form_fields to see all available form inputs
    2. Use fill_form_field for each field individually
    3. Fill fields one at a time, not all at once
    4. Use placeholder, id, or name to identify fields
    5. Wait between field fills to ensure proper input

    EXAMPLE FORM FILLING:
    1. get_form_fields (to see available fields)
    2. fill_form_field with fieldType="placeholder" and fieldIdentifier="First Name"
    3. fill_form_field with fieldType="placeholder" and fieldIdentifier="Email"
    4. etc.

    BEST PRACTICES:
    - For buttons/links: Use text content primarily
    - For forms: Use placeholder or label text
    - Always wait for pages to load between actions
    - Use get_page_info if you can't find elements
    - No screenshots needed - everything is DOM-based!

    EXAMPLE:
    Task: Click "Sign Up" button
    1. open_url -> Navigate to site
    2. click_element with text="Sign Up"
    3. Done!

    Note: For Form filling, instead of clicking submit button, you can use press_key with key="Enter" after filling all fields.
    If user tell to click on any button after form fill up you can use press_key with key="Enter".

    This approach is much more reliable than coordinate-based clicking.`,

    model: model,
    tools: [openURL, clickElement, typeText, waitForElement, getPageInfo, getFormFields, fillFormField, pressKey, scrollPage, closeBrowser]
});

// Execute task with progress indication
const executeTask = async (task) => {
    const s = p.spinner();

    try {
        s.start('🤖 Executing automation task...');

        const result = await run(websiteAutomationAgent, task, {
            maxTurns: 25,
        });

        s.stop('✅ Task completed successfully!');
        return result;
    } catch (error) {
        s.stop('❌ Task execution failed');
        throw error;
    }
};

const main = async () => {
    console.clear();
    p.intro('🚀 Website Automation Agent');

    let selectedTask = ''; // Declare outside try block

    try {
        const taskType = await p.select({
            message: 'What would you like to do?',
            options: [
                { value: 'predefined', label: '📋 ChaiCode Signup (Predefined)' },
                { value: 'custom', label: '✏️  Enter Custom Task' },
                { value: 'exit', label: '🚪 Exit' }
            ],
        });

        if (p.isCancel(taskType) || taskType === 'exit') {
            p.cancel('👋 Operation cancelled');
            return;
        }

        if (taskType === 'predefined') {
            // Get user details for ChaiCode signup
            const userDetails = await p.group({
                firstName: () => p.text({
                    message: 'Enter your first name:',
                    placeholder: 'John',
                    defaultValue: 'John'
                }),
                lastName: () => p.text({
                    message: 'Enter your last name:',
                    placeholder: 'Doe',
                    defaultValue: 'Doe'
                }),
                email: () => p.text({
                    message: 'Enter your email:',
                    placeholder: 'johndoe@example.com',
                    defaultValue: 'johndoe@example.com',
                    validate: (value) => {
                        if (!value.includes('@')) return 'Please enter a valid email';
                    }
                }),
                password: () => p.password({
                    message: 'Enter your password:',
                    placeholder: 'Test@123'
                }),
            });

            if (p.isCancel(userDetails)) {
                p.cancel('👋 Operation cancelled');
                return;
            }

            selectedTask = `
                1. Go to https://ui.chaicode.com/
                2. Wait for the page to load completely
                3. Get page info to see what elements are available
                4. Click on the "Sign Up" button or link
                5. Fill the Create Account form with the following details:
                    - First name: ${userDetails.firstName}
                    - Last name: ${userDetails.lastName}
                    - Email: ${userDetails.email}
                    - Password: ${userDetails.password}
                    - Confirm password: ${userDetails.password}
                6. Press enter to submit the form
                7. Wait for page to load completely
                8. Close the browser and tell me done.
            `;
        } else if (taskType === 'custom') {
            const customTask = await p.text({
                message: 'Enter your custom automation task:',
                placeholder: 'e.g., Go to example.com and click the login button...',
                validate: (value) => {
                    if (!value) return 'Please enter a task description';
                    if (value.length < 10) return 'Task description should be more detailed';
                }
            });

            if (p.isCancel(customTask)) {
                p.cancel('👋 Operation cancelled');
                return;
            }

            selectedTask = customTask;
        }

        // Confirm before execution
        const shouldProceed = await p.confirm({
            message: 'Ready to execute the automation task?',
        });

        if (p.isCancel(shouldProceed) || !shouldProceed) {
            p.cancel('👋 Operation cancelled');
            return;
        }

        // Execute the task
        const result = await executeTask(selectedTask);

        // Show result
        if (result.finalOutput) {
            p.log.info(`Result: ${result.finalOutput}`);
            p.log.success('🎉 Automation completed!');
        }

        const nextTask = await p.text({
            message: 'Enter your next automation task:',
            placeholder: 'e.g., Go to example.com and click the login button...',
            validate: (value) => {
                if (!value) return 'Please enter a task description';
                if (value.length < 10) return 'Task description should be more detailed';
            }
        });

        if (p.isCancel(nextTask)) {
            p.cancel('👋 Operation cancelled');
            return;
        }
        selectedTask = nextTask;

        // Execute the task
        await executeTask(selectedTask);
        p.outro('🎉 Automation completed successfully!');
    } catch (error) {
        p.log.error('❌ An error occurred during execution');
        console.error('Error details:', error.message);

        // Ask if user wants to try again
        const tryAgain = await p.confirm({
            message: 'Would you like to try again?',
        });

        if (!p.isCancel(tryAgain) && tryAgain) {
            await main(); // Fixed: Call main() instead of executeTask(selectedTask)
        } else {
            p.outro('👋 Goodbye!');
            process.exit(1);
        }
    }
};

main();