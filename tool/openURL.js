import { tool } from "@openai/agents";
import z from "zod";
import { initBrowser, page } from "./initBrowser.js";

export const openURL = tool({
    name: 'open_url',
    description: "Open a URL in the browser",
    parameters: z.object({
        url: z.string()
    }),
    async execute(input) {
        try {
            if (!page) await initBrowser();

            await page.goto(input.url, {
                waitUntil: "domcontentloaded",
                timeout: 30000
            });

            // Wait for page to fully load
            await page.waitForTimeout(2000);

            console.log(`\n ✅ Successfully opened ${input.url}`);
            return `Successfully opened ${input.url}`;
        } catch (error) {
            console.error(`❌ Failed to open ${input.url}:`, error.message);
            return `Failed to open ${input.url}: ${error.message}`;
        }
    }
});