import { tool } from "@openai/agents";
import z from "zod";
import { initBrowser, page } from "./initBrowser.js";

export const pressKey = tool({
    name: 'press_key',
    description: "Press any keyboard key",
    parameters: z.object({
        key: z.string().describe("Key to press (e.g., 'Enter', 'Tab', 'Escape', 'Space', 'ArrowDown', etc.)"),
        selector: z.string().optional().nullable().describe("Optional CSS selector to focus before pressing key"),
        modifiers: z.array(z.enum(['Alt', 'Control', 'Meta', 'Shift'])).optional().nullable().describe("Modifier keys to hold"),
        delay: z.number().optional().nullable().describe("Delay in ms after pressing key (default: 500)")
    }),
    async execute(input) {
        try {
            if (!page) await initBrowser();

            // Focus element if selector provided
            if (input.selector) {
                const element = page.locator(input.selector).first();
                if (await element.count() > 0) {
                    await element.focus();
                    await page.waitForTimeout(200);
                }
            }

            // Press key with optional modifiers
            if (input.modifiers && input.modifiers.length > 0) {
                const modifierString = input.modifiers.join('+') + '+' + input.key;
                await page.keyboard.press(modifierString);
            } else {
                await page.keyboard.press(input.key);
            }

            const delay = input.delay || 500;
            await page.waitForTimeout(delay);

            console.log(`\n 👆 Successfully pressed key: ${input.key}`);
            return `Successfully pressed key: ${input.key}`;

        } catch (error) {
            console.error(`\n ❌ Failed to press key:`, error.message);
            return `Failed to press key: ${error.message}`;
        }
    }
});