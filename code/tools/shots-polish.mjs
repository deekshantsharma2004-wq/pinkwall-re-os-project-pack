import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = "http://localhost:8821";
const OUT = new URL("../qc/polish/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox","--disable-gpu"] });
const page = await browser.newPage();
const shot = async (name) => { await page.screenshot({ path: OUT + name + ".png" }); console.log("shot", name); };

// Home mobile — logo animation mid-flight + settled
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(BASE + "/", { waitUntil: "networkidle0" });
await new Promise(r => setTimeout(r, 450));
await shot("home-logo-mid-390");
await new Promise(r => setTimeout(r, 1200));
await shot("home-logo-settled-390");

// Enquiry success (animated check)
await page.goto(BASE + "/project/vedic-villa/", { waitUntil: "networkidle0" });
await page.waitForFunction(() => document.querySelector(".enquiry-form")?.dataset.ready === "1");
await page.type("#ef-name", "Polish Test");
await page.type("#ef-phone", "9812345699");
await page.evaluate(() => { document.getElementById("ef-consent").click(); document.querySelector('.enquiry-form button[type="submit"]').click(); });
await page.waitForFunction(() => getComputedStyle(document.querySelector(".ef-done")).display !== "none", { timeout: 8000 });
await new Promise(r => setTimeout(r, 900));
await page.evaluate(() => document.querySelector(".ef-done")?.scrollIntoView({ block: "center" }));
await new Promise(r => setTimeout(r, 300));
await shot("enquiry-success-390");

// About brand film
await page.goto(BASE + "/about/", { waitUntil: "networkidle0" });
await page.evaluate(() => document.getElementById("brandVideo")?.scrollIntoView({ block: "center" }));
await new Promise(r => setTimeout(r, 1600));
await shot("about-brand-390");

// CRM desktop + mobile + drawer open
await page.setViewport({ width: 1440, height: 900 });
await page.evaluate(() => localStorage.setItem("reos_role", "agent"));
await page.goto(BASE + "/crm/", { waitUntil: "networkidle0" });
await new Promise(r => setTimeout(r, 700));
await shot("crm-desktop-1440");
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.reload({ waitUntil: "networkidle0" });
await new Promise(r => setTimeout(r, 700));
await shot("crm-mobile-390");
await page.evaluate(() => document.querySelector("[data-open]")?.click());
await new Promise(r => setTimeout(r, 600));
await shot("crm-drawer-open-390");

// Owner dashboard (count-ups + bars)
await page.setViewport({ width: 1440, height: 900 });
await page.evaluate(() => localStorage.setItem("reos_role", "owner"));
await page.goto(BASE + "/owner/", { waitUntil: "networkidle0" });
await new Promise(r => setTimeout(r, 1000));
await shot("owner-1440");

// Morning list mobile
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.evaluate(() => localStorage.setItem("reos_role", "agent"));
await page.goto(BASE + "/agent/", { waitUntil: "networkidle0" });
await new Promise(r => setTimeout(r, 700));
await shot("agent-mobile-390");

await browser.close();
console.log("done");
