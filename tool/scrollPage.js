import { tool } from "@openai/agents";
import z from "zod";
import { initBrowser, page } from "./initBrowser.js";

export const scrollPage = tool({
    name: 'scroll_page',
    description: "Scroll the page",
    parameters: z.object({
        direction: z.enum(['up', 'down']),
        amount: z.number().optional().nullable().describe("Pixels to scroll (default 500)")
    }),
    async execute(input) {
        try {
            if (!page) await initBrowser();

            const amount = input.amount || 500;
            const deltaY = input.direction === 'down' ? amount : -amount;

            await page.mouse.wheel(0, deltaY);
            await page.waitForTimeout(1000);

            console.log(`\n 📜 Scrolled ${input.direction} by ${amount}px`);
            return `Scrolled ${input.direction} by ${amount}px`;

        } catch (error) {
            console.error('\n ❌ Failed to scroll:', error.message);
            return `Failed to scroll: ${error.message}`;
        }
    }
});