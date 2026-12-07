// Consent checkbox close-up (checked + unchecked) — WebKit 393.
import { webkit, devices } from "playwright";
const BASE = process.env.BASE || "http://localhost:8821";
const OUT = new URL("../qc/phone-test/", import.meta.url).pathname;
const browser = await webkit.launch();
const ctx = await browser.newContext({ ...devices["iPhone 15"] });
const page = await ctx.newPage();
await page.goto(BASE + "/project/vedic-villa/", { waitUntil: "load" });
await page.waitForTimeout(500);
await page.evaluate(() => document.querySelector("#ef-consent")?.scrollIntoView({ block: "center" }));
await page.waitForTimeout(300);
await page.screenshot({ path: OUT + "fix-consent-unchecked-393.png" });
await page.tap("#ef-consent");
await page.waitForTimeout(300);
const checked = await page.evaluate(() => document.querySelector("#ef-consent")?.checked);
await page.screenshot({ path: OUT + "fix-consent-checked-393.png" });
console.log("checkbox checked after tap:", checked);
await browser.close();
