import { tool } from "@openai/agents";
import z from "zod";
import { browser } from "./initBrowser.js";

export const closeBrowser = tool({
    name: 'close_browser',
    description: "Close the browser",
    parameters: z.object({}),
    async execute() {
        try {
            if (browser) {
                await browser.close();
                console.log('\n ✅ Browser closed successfully');
            }
            return 'Browser closed successfully';
        } catch (error) {
            console.error('\n ❌ Failed to close browser:', error.message);
            return 'Failed to close browser';
        }
    }
});