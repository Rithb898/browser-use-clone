import { tool } from "@openai/agents";
import z from "zod";
import { page } from "./initBrowser.js";

export const typeText = tool({
    name: 'type_text',
    description: "Type text into an input field",
    parameters: z.object({
        text: z.string().describe("Text to type"),
        selector: z.string().optional().nullable().describe("CSS selector for the input"),
        placeholder: z.string().optional().nullable().describe("Placeholder text of the input"),
        label: z.string().optional().nullable().describe("Label text associated with the input"),
        clear: z.boolean().optional().nullable().describe("Whether to clear the field first (default: true)")
    }),
    async execute(input) {
        try {
            if (!page) await initBrowser();

            let element = null;
            let strategy = '';

            // Find input element
            if (input.selector) {
                element = page.locator(input.selector).first();
                strategy = `CSS selector "${input.selector}"`;
            } else if (input.placeholder) {
                element = page.locator(`input[placeholder*="${input.placeholder}"], textarea[placeholder*="${input.placeholder}"]`).first();
                strategy = `placeholder "${input.placeholder}"`;
            } else if (input.label) {
                element = page.locator(`input[aria-label*="${input.label}"], textarea[aria-label*="${input.label}"]`).first();
                strategy = `label "${input.label}"`;
            }

            if (!element || await element.count() === 0) {
                return `Input field not found. Please provide selector, placeholder, or label.`;
            }

            // Wait for element to be ready
            await element.waitFor({ state: 'visible', timeout: 5000 });

            // Focus the element
            await element.focus();
            await page.waitForTimeout(300);

            // Clear the field if requested (default: true)
            if (input.clear !== false) {
                await element.fill(''); // This clears the field
                await page.waitForTimeout(200);
            }

            // Fill the text all at once
            await element.fill(input.text);
            await page.waitForTimeout(300);

            // Verify the text was entered correctly
            const actualValue = await element.inputValue();
            if (actualValue !== input.text) {
                console.warn(`\n ❌ Expected "${input.text}" but got "${actualValue}"`);
                // Try again with a different approach
                await element.clear();
                await element.type(input.text, { delay: 50 });
            }

            console.log(`\n ✍️ Successfully typed "${input.text}" using ${strategy}`);
            return `Successfully typed "${input.text}" using ${strategy}`;

        } catch (error) {
            console.error(`\n ❌ Failed to type text:`, error.message);
            return `Failed to type text: ${error.message}`;
        }
    }
});