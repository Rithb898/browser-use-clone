import { chromium } from "playwright";

export let browser;
export let page;

export const initBrowser = async () => {
    browser = await chromium.launch({
        headless: false,
        chromiumSandbox: true,
        env: {},
        args: ["--disable-extensions", "--disable-file-system", "--disable-dev-shm-usage", "--no-sandbox"],
    });
    page = await browser.newPage();
    await page.setViewportSize({ width: 1280, height: 1080 });
};