// CRM photo-card proof (2026-12-05): submit a real enquiry via the website form,
// then screenshot the CRM board — the lead card must show the property photo.
import puppeteer from "puppeteer-core";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = process.env.BASE || "http://localhost:8821";
const OUT = "/home/hatch/workspace/instagram-edit-DgLErqDAg1V/re-os-pilot/qc/panel-round/";
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1.5 });
await page.goto(`${BASE}/project/maharaja-themed-mansion/`, { waitUntil: "networkidle0" });
await page.waitForFunction(() => document.querySelector(".enquiry-form")?.dataset.ready === "1");
await page.type("#ef-name", "Demo Buyer");
await page.type("#ef-phone", "9812345678");
await page.select("#ef-budget", "₹50–75 Lakh");
await page.click("#ef-consent");
await page.click('.enquiry-form button[type="submit"]');
await page.waitForFunction(() => getComputedStyle(document.querySelector(".ef-done")).display !== "none", { timeout: 8000, polling: 100 }).catch(() => {});
await page.evaluate(() => localStorage.setItem("reos_role", "agent"));
await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" });
await page.waitForFunction(() => document.body.innerText.includes("Demo Buyer"), { timeout: 8000, polling: 100 }).catch(() => {});
await new Promise((r) => setTimeout(r, 1200));
await page.screenshot({ path: `${OUT}after-crm-photo-1440.png` });
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await page.reload({ waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 1000));
await page.screenshot({ path: `${OUT}after-crm-photo-390.png` });
const hasPhoto = await page.evaluate(() => !!document.querySelector(".lead-card .lc-photo"));
console.log("CRM card photo present:", hasPhoto);
await browser.close();
