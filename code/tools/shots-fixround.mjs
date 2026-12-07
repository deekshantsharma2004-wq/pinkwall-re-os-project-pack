// Own-eye screenshots for the 2026-12-05 tap-target/font fix round (WebKit).
import { webkit, devices } from "playwright";
import { mkdirSync } from "node:fs";
const BASE = process.env.BASE || "http://localhost:8821";
const OUT = new URL("../qc/phone-test/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const browser = await webkit.launch();
// Home 393 (iPhone 15)
let ctx = await browser.newContext({ ...devices["iPhone 15"] });
let page = await ctx.newPage();
await page.goto(BASE + "/", { waitUntil: "load" });
await page.waitForTimeout(600);
await page.screenshot({ path: OUT + "fix-home-393.png" });
// EMI 393 — sliders + result
await page.goto(BASE + "/emi-calculator/", { waitUntil: "load" });
await page.waitForTimeout(600);
await page.screenshot({ path: OUT + "fix-emi-393.png" });
// Book-visit consent checkbox close view
await page.goto(BASE + "/book-visit/", { waitUntil: "load" });
await page.waitForTimeout(500);
await page.evaluate(() => document.querySelector("#bk-consent")?.scrollIntoView({ block: "center" }));
await page.waitForTimeout(300);
await page.screenshot({ path: OUT + "fix-bookvisit-consent-393.png" });
await ctx.close();
// Project page 360 — breadcrumb + cards
ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, userAgent: devices["iPhone 15"].userAgent });
page = await ctx.newPage();
await page.goto(BASE + "/project/vedic-villa/", { waitUntil: "load" });
await page.waitForTimeout(600);
await page.screenshot({ path: OUT + "fix-project-360.png" });
// Toggles 393 — switches
await page.goto(BASE + "/", { waitUntil: "load" });
await page.evaluate(() => localStorage.setItem("reos_role", "owner"));
await page.goto(BASE + "/toggles/", { waitUntil: "load" });
await page.waitForTimeout(700);
await page.screenshot({ path: OUT + "fix-toggles-360.png" });
await ctx.close();
await browser.close();
console.log("screenshots saved to", OUT);
