import { tool } from "@openai/agents";
import z from "zod";
import { initBrowser, page } from "./initBrowser.js";

export const clickElement = tool({
    name: 'click_element',
    description: "Click on an element by finding it with various selectors",
    parameters: z.object({
        text: z.string().optional().nullable().describe("Text content of the element"),
        selector: z.string().optional().nullable().describe("CSS selector"),
        role: z.string().optional().nullable().describe("ARIA role"),
        ariaLabel: z.string().optional().nullable().describe("ARIA label"),
        placeholder: z.string().optional().nullable().describe("Placeholder text for inputs")
    }),
    async execute(input) {
        try {
            if (!page) {
                await initBrowser();
            }

            // Wait for page to be ready
            await page.waitForLoadState('domcontentloaded');
            await page.waitForTimeout(1000);

            let element = null;
            let strategy = '';

            // Try different strategies to find the element
            if (input.text) {
                // Strategy 1: Find by exact text
                try {
                    element = page.locator(`text="${input.text}"`);
                    if (await element.count() > 0) {
                        strategy = `exact text "${input.text}"`;
                    } else {
                        element = null;
                    }
                } catch (e) {
                    console.log('\n Strategy 1 failed:', e.message);
                }

                // Strategy 2: Find by partial text (case insensitive)
                if (!element || await element.count() === 0) {
                    try {
                        element = page.locator(`text=${input.text}`);
                        if (await element.count() > 0) {
                            strategy = `partial text "${input.text}"`;
                        } else {
                            element = null;
                        }
                    } catch (e) {
                        console.log('\n Strategy 2 failed:', e.message);
                    }
                }

                // Strategy 3: Find button/link with text (case insensitive)
                if (!element || await element.count() === 0) {
                    try {
                        const selectors = [
                            `button:has-text("${input.text}")`,
                            `a:has-text("${input.text}")`,
                            `[role="button"]:has-text("${input.text}")`,
                            `button >> text="${input.text}"`,
                            `a >> text="${input.text}"`
                        ];

                        for (const sel of selectors) {
                            element = page.locator(sel);
                            if (await element.count() > 0) {
                                strategy = `selector "${sel}"`;
                                break;
                            }
                        }

                        if (!element || await element.count() === 0) {
                            element = null;
                        }
                    } catch (e) {
                        console.log('\n Strategy 3 failed:', e.message);
                    }
                }
            }

            // Strategy 4: CSS selector
            if ((!element || await element.count() === 0) && input.selector) {
                try {
                    element = page.locator(input.selector);
                    if (await element.count() > 0) {
                        strategy = `CSS selector "${input.selector}"`;
                    } else {
                        element = null;
                    }
                } catch (e) {
                    console.log('\n Strategy 4 failed:', e.message);
                }
            }

            // Strategy 5: ARIA role
            if ((!element || await element.count() === 0) && input.role) {
                try {
                    const roleSelector = input.text ?
                        `[role="${input.role}"]:has-text("${input.text}")` :
                        `[role="${input.role}"]`;
                    element = page.locator(roleSelector);
                    if (await element.count() > 0) {
                        strategy = `ARIA role "${input.role}"`;
                    } else {
                        element = null;
                    }
                } catch (e) {
                    console.log('\n Strategy 5 failed:', e.message);
                }
            }

            // Strategy 6: ARIA label
            if ((!element || await element.count() === 0) && input.ariaLabel) {
                try {
                    element = page.locator(`[aria-label="${input.ariaLabel}"]`);
                    if (await element.count() > 0) {
                        strategy = `ARIA label "${input.ariaLabel}"`;
                    } else {
                        element = null;
                    }
                } catch (e) {
                    console.log('\n Strategy 6 failed:', e.message);
                }
            }

            if (!element || await element.count() === 0) {
                // Get available elements for debugging
                const availableElements = await getPageElements();
                return `Element not found with text "${input.text}". Available clickable elements:\n${availableElements}`;
            }

            // Take the first matching element
            element = element.first();

            // Check if element is visible and scroll to it if needed
            try {
                await element.scrollIntoViewIfNeeded({ timeout: 5000 });
                await page.waitForTimeout(500);
            } catch (e) {
                console.log('\n Scroll failed, continuing anyway:', e.message);
            }

            // Get element info before clicking
            let elementInfo = {};
            try {
                elementInfo = await element.evaluate(el => ({
                    tagName: el.tagName,
                    textContent: el.textContent?.trim().substring(0, 50),
                    className: el.className,
                    id: el.id,
                    href: el.href || null
                }));
            } catch (e) {
                console.log('\n Could not get element info:', e.message);
                elementInfo = { error: 'Could not get element info' };
            }

            // console.log(`Found element using ${strategy}:`, elementInfo);
            console.log(`\n ✅ Found element using ${strategy}.`,);

            // Click the element
            await element.click({ timeout: 10000 });
            await page.waitForTimeout(1500);

            console.log(`\n ✅ Successfully clicked element using ${strategy}`);
            return `Successfully clicked element: ${JSON.stringify(elementInfo)} using ${strategy}`;

        } catch (error) {
            console.error(`\n ❌ Failed to click element:`, error.message);

            // Try to get page elements as fallback
            try {
                const availableElements = await getPageElements();
                return `Failed to click element: ${error.message}\n\nAvailable elements:\n${availableElements}`;
            } catch (e) {
                return `Failed to click element: ${error.message}`;
            }
        }
    }
});