// Before screenshots for Agent zero-state round (fresh localStorage, local preview).
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = process.env.BASE || "http://localhost:8821";
const OUT = new URL("../qc/agent-zero/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 180000, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
async function shot(name, path, role, w, h, mobile) {
  await page.setViewport({ width: w, height: h, isMobile: !!mobile, hasTouch: !!mobile });
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await page.evaluate((r) => { localStorage.clear(); if (r) localStorage.setItem("reos_role", r); }, role);
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 900));
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 300));
  await page.screenshot({ path: `${OUT}${name}.png` });
  console.log("shot", name);
}
await shot("before-agent-390", "/agent/", "agent", 390, 844, true);
await shot("before-agent-1440", "/agent/", "agent", 1440, 900, false);
await shot("before-owner-390", "/owner/", "owner", 390, 844, true);
await shot("before-owner-1440", "/owner/", "owner", 1440, 900, false);
await shot("before-crm-390", "/crm/", "agent", 390, 844, true);
await shot("before-crm-1440", "/crm/", "agent", 1440, 900, false);
await browser.close();
console.log("done");
