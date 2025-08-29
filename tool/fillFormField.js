import { tool } from "@openai/agents";
import z from "zod";
import { initBrowser, page } from "./initBrowser.js";

export const fillFormField = tool({
    name: 'fill_form_field',
    description: "Fill a single form field with text",
    parameters: z.object({
        fieldIdentifier: z.string().describe("How to identify the field (placeholder, id, name, or CSS selector)"),
        text: z.string().describe("Text to fill in the field"),
        fieldType: z.enum(['placeholder', 'id', 'name', 'selector']).describe("Type of identifier")
    }),
    async execute(input) {
        try {
            if (!page) await initBrowser();

            let selector = '';

            switch (input.fieldType) {
                case 'placeholder':
                    selector = `input[placeholder*="${input.fieldIdentifier}"], textarea[placeholder*="${input.fieldIdentifier}"]`;
                    break;
                case 'id':
                    selector = `#${input.fieldIdentifier}`;
                    break;
                case 'name':
                    selector = `[name="${input.fieldIdentifier}"]`;
                    break;
                case 'selector':
                    selector = input.fieldIdentifier;
                    break;
            }

            const element = page.locator(selector).first();

            if (await element.count() === 0) {
                return `Field not found with ${input.fieldType}: "${input.fieldIdentifier}"`;
            }

            // Wait for element and focus
            await element.waitFor({ state: 'visible', timeout: 5000 });
            await element.focus();
            await page.waitForTimeout(200);

            // Clear and fill
            await element.fill('');
            await page.waitForTimeout(100);
            await element.fill(input.text);
            await page.waitForTimeout(200);

            // Verify
            const value = await element.inputValue();
            console.log(`\n 🖊️  Filled field "${input.fieldIdentifier}" with "${input.text}" (actual: "${value}")`);

            return `Successfully filled field "${input.fieldIdentifier}" with "${input.text}"`;

        } catch (error) {
            console.error(`\n ❌ Failed to fill field:`, error.message);
            return `Failed to fill field: ${error.message}`;
        }
    }
});