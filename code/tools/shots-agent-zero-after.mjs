// After screenshots for Agent zero-state round (fresh localStorage; data shot via real enquiry flow).
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = process.env.BASE || "http://localhost:8821";
const OUT = new URL("../qc/agent-zero/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 180000, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
async function freshAgent(w, h, mobile) {
  await page.setViewport({ width: w, height: h, isMobile: !!mobile, hasTouch: !!mobile });
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("reos_role", "agent"); });
  await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 1000));
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 300));
}
await freshAgent(390, 844, true);
await page.screenshot({ path: `${OUT}after-agent-zero-390.png` });
console.log("shot after-agent-zero-390");
await page.screenshot({ path: `${OUT}after-agent-zero-390-full.png`, fullPage: true });
console.log("shot after-agent-zero-390-full");
await freshAgent(1440, 900, false);
await page.screenshot({ path: `${OUT}after-agent-zero-1440.png` });
console.log("shot after-agent-zero-1440");
// Data state: one real enquiry through the website form (test browser only)
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/project/vedic-villa/`, { waitUntil: "networkidle0" });
await page.waitForFunction(() => document.querySelector(".enquiry-form")?.dataset.ready === "1");
await page.type("#ef-name", "Screenshot Banda");
await page.type("#ef-phone", "9811100088");
await page.select("#ef-budget", "₹50–75 Lakh");
await page.select("#ef-timeline", "1–3 months");
await page.click("#ef-consent");
await page.click('.enquiry-form button[type="submit"]');
await page.waitForFunction(() => getComputedStyle(document.querySelector(".ef-done")).display !== "none", { timeout: 8000, polling: 100 }).catch(() => {});
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 1000));
await page.evaluate(() => window.scrollTo(0, 0));
await new Promise((r) => setTimeout(r, 300));
await page.screenshot({ path: `${OUT}after-agent-data-390.png` });
console.log("shot after-agent-data-390");
await browser.close();
console.log("done");
