import { page } from "./initBrowser.js";

export const getPageElements = async () => {
    try {
        if (!page) {
            return 'Browser not initialized';
        }

        // Wait for page to be ready
        await page.waitForLoadState('domcontentloaded');

        const elements = await page.evaluate(() => {
            // Include form inputs in the selector
            const interactiveElements = document.querySelectorAll(`
                a, button, [onclick], [role="button"], 
                input[type="submit"], input[type="button"],
                input[type="text"], input[type="email"], input[type="password"],
                input[type="tel"], input[type="url"], input[type="search"],
                input:not([type]), textarea, select,
                [tabindex]
            `);

            return Array.from(interactiveElements).slice(0, 30).map(el => {
                const rect = el.getBoundingClientRect();
                const isVisible = rect.width > 0 && rect.height > 0 &&
                    window.getComputedStyle(el).display !== 'none' &&
                    window.getComputedStyle(el).visibility !== 'hidden';

                return {
                    tag: el.tagName.toLowerCase(),
                    type: el.type || '',
                    text: el.textContent?.trim().substring(0, 50) || '',
                    placeholder: el.placeholder || '',
                    id: el.id || '',
                    name: el.name || '',
                    class: el.className?.substring(0, 50) || '',
                    href: el.href || '',
                    visible: isVisible,
                    role: el.getAttribute('role') || '',
                    ariaLabel: el.getAttribute('aria-label') || ''
                };
            }).filter(el => el.text || el.id || el.href || el.role || el.placeholder || el.name);
        });

        if (elements.length === 0) {
            return 'No interactive elements found on the page';
        }

        return elements.map((el, index) => {
            let description = `${index + 1}. ${el.tag}`;
            if (el.type) description += `[${el.type}]`;
            if (el.text) description += `: "${el.text}"`;
            if (el.placeholder) description += ` (placeholder: "${el.placeholder}")`;
            if (el.id) description += ` (id: ${el.id})`;
            if (el.name) description += ` (name: ${el.name})`;
            if (el.ariaLabel) description += ` (aria-label: "${el.ariaLabel}")`;
            if (el.class) description += ` (class: ${el.class})`;
            description += ` ${el.visible ? '✓ visible' : '✗ hidden'}`;
            return description;
        }).join('\n');
    } catch (error) {
        console.error('Error getting page elements:', error.message);
        return `Could not get page elements: ${error.message}`;
    }
};