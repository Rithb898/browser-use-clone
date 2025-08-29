import { tool } from "@openai/agents";
import z from "zod";
import { initBrowser, page } from "./initBrowser.js";

export const waitForElement = tool({
    name: 'wait_for_element',
    description: "Wait for an element to appear or become visible",
    parameters: z.object({
        text: z.string().optional().nullable().describe("Text content to wait for"),
        selector: z.string().optional().nullable().describe("CSS selector to wait for"),
        timeout: z.number().optional().nullable().describe("Timeout in milliseconds (default 5000)")
    }),
    async execute(input) {
        try {
            if (!page) {
                await initBrowser();
            }

            const timeout = input.timeout || 5000;
            let locator;

            if (input.text) {
                locator = page.locator(`text="${input.text}"`);
            } else if (input.selector) {
                locator = page.locator(input.selector);
            } else {
                return "Please provide either text or selector to wait for";
            }

            await locator.waitFor({ timeout, state: 'visible' });

            console.log(`\n ✅ Element appeared: ${input.text || input.selector}`);
            return `Element appeared: ${input.text || input.selector}`;

        } catch (error) {
            console.error(`\n ❌ Element did not appear:`, error.message);
            return `Element did not appear: ${error.message}`;
        }
    }
});