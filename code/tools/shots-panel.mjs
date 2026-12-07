// Panel screenshots (2026-12-05 Panel Polish Round 2): agent + calendar at 390 + 1440.
// Usage: PREFIX=after node shots-panel.mjs   (preview server on :8821)
import puppeteer from "puppeteer-core";
import fs from "node:fs";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";

const BASE = process.env.BASE || "http://localhost:8821";
const PREFIX = process.env.PREFIX || "panel";
const OUT = new URL("../qc/panel-round/", import.meta.url).pathname;
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu"] });
for (const [name, path, role] of [["agent", "/agent/", "agent"], ["calendar", "/calendar/", "agent"], ["agent-queue", "/agent/#queue", "agent"]]) {
  for (const w of [390, 1440]) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: w < 500 ? 844 : 1000, isMobile: w < 500, hasTouch: w < 500, deviceScaleFactor: 2 });
    await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
    await page.evaluate((r) => localStorage.setItem("reos_role", r), role);
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 900));
    await page.screenshot({ path: `${OUT}${PREFIX}-${name}-${w}-top.png` });
    await page.screenshot({ path: `${OUT}${PREFIX}-${name}-${w}-full.png`, fullPage: true });
    await page.close();
  }
  console.log("shot", PREFIX, name);
}
await browser.close();
