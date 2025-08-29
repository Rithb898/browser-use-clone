import { tool } from "@openai/agents";
import z from "zod";
import { initBrowser, page } from "./initBrowser.js";

export const getFormFields = tool({
    name: 'get_form_fields',
    description: "Get all form fields on the current page",
    parameters: z.object({}),
    async execute() {
        try {
            if (!page) {
                await initBrowser();
            }

            await page.waitForLoadState('domcontentloaded');

            const formFields = await page.evaluate(() => {
                const inputs = document.querySelectorAll('input, textarea, select');

                return Array.from(inputs).map(el => {
                    const rect = el.getBoundingClientRect();
                    const isVisible = rect.width > 0 && rect.height > 0 &&
                        window.getComputedStyle(el).display !== 'none' &&
                        window.getComputedStyle(el).visibility !== 'hidden';

                    return {
                        tag: el.tagName.toLowerCase(),
                        type: el.type || 'text',
                        placeholder: el.placeholder || '',
                        id: el.id || '',
                        name: el.name || '',
                        value: el.value || '',
                        required: el.required || false,
                        visible: isVisible,
                        ariaLabel: el.getAttribute('aria-label') || '',
                        className: el.className || ''
                    };
                }).filter(el => el.visible);
            });

            if (formFields.length === 0) {
                return 'No form fields found on the page';
            }

            const result = formFields.map((field, index) => {
                let desc = `${index + 1}. ${field.tag}[${field.type}]`;
                if (field.placeholder) desc += ` placeholder="${field.placeholder}"`;
                if (field.id) desc += ` id="${field.id}"`;
                if (field.name) desc += ` name="${field.name}"`;
                if (field.ariaLabel) desc += ` aria-label="${field.ariaLabel}"`;
                if (field.required) desc += ` (required)`;
                return desc;
            }).join('\n');

            // console.log('Form fields found:', result);
            return result;

        } catch (error) {
            console.error('\n ❌ Failed to get form fields:', error.message);
            return `Failed to get form fields: ${error.message}`;
        }
    }
});