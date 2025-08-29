import { tool } from "@openai/agents";
import z from "zod";
import { initBrowser, page } from "./initBrowser.js";

export const getPageInfo = tool({
    name: 'get_page_info',
    description: "Get information about the current page",
    parameters: z.object({
        getElements: z.boolean().optional().nullable().describe("Whether to get clickable elements"),
        getTitle: z.boolean().optional().nullable().describe("Whether to get page title"),
        getUrl: z.boolean().optional().nullable().describe("Whether to get current URL")
    }),
    async execute(input) {
        try {
            if (!page) {
                await initBrowser();
            }

            // Wait for page to be ready
            await page.waitForLoadState('domcontentloaded');
            await page.waitForTimeout(1000);

            const info = {};

            if (input.getTitle !== false) {
                try {
                    info.title = await page.title();
                } catch (e) {
                    info.title = 'Could not get title';
                }
            }

            if (input.getUrl !== false) {
                try {
                    info.url = page.url();
                } catch (e) {
                    info.url = 'Could not get URL';
                }
            }

            if (input.getElements) {
                try {
                    info.elements = await getPageElements();
                } catch (e) {
                    info.elements = `Could not get elements: ${e.message}`;
                }
            }

            // console.log('Page info:', info);
            return JSON.stringify(info, null, 2);

        } catch (error) {
            console.error('Failed to get page info:', error.message);
            return `Failed to get page info: ${error.message}`;
        }
    }
});