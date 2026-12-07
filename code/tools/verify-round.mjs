import puppeteer from "puppeteer-core";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = "http://localhost:8821";
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
const errs = [];
page.on("pageerror", e => errs.push(String(e)));

// --- Mobile 390: hero first paint (screenshot immediately at DOMContentLoaded + opacity read) ---
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
const heroOpacity = await page.evaluate(() => {
  const h = document.querySelector(".hero .content h1") || document.querySelector(".hero h1");
  return h ? getComputedStyle(h).opacity : "no-h1";
});
console.log("hero h1 opacity at first paint:", heroOpacity);
await page.screenshot({ path: "../qc/fixround-home-hero-mobile.png" });
await new Promise(r => setTimeout(r, 600));
await page.screenshot({ path: "../qc/fixround-home-hero-mobile-settled.png" });

// --- Footer mobile: tap heights + screenshot ---
const foot = await page.evaluate(() => {
  const links = [...document.querySelectorAll(".site-foot a")];
  return links.map(a => ({ text: a.textContent.trim().slice(0, 30), h: Math.round(a.getBoundingClientRect().height) }));
});
console.log("footer link heights:", JSON.stringify(foot));
console.log("footer min height:", Math.min(...foot.map(f => f.h)));
const footEl = await page.$(".site-foot");
await footEl.scrollIntoView();
await new Promise(r => setTimeout(r, 400));
await page.screenshot({ path: "../qc/fixround-footer-mobile.png" });

// --- Gallery: Vedic captions visible ---
await page.goto(`${BASE}/project/vedic-villa/`, { waitUntil: "networkidle0" });
const gal = await page.$(".gallery");
await gal.scrollIntoView();
await new Promise(r => setTimeout(r, 600));
await page.screenshot({ path: "../qc/fixround-gallery-vedic-mobile.png" });
const overflowM = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
console.log("vedic mobile overflow:", overflowM);

// --- Desktop 1440 ---
await page.setViewport({ width: 1440, height: 900 });
await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
await new Promise(r => setTimeout(r, 400));
await page.screenshot({ path: "../qc/fixround-home-hero-desktop.png" });
await page.goto(`${BASE}/project/ganesh-vihar-vistar/`, { waitUntil: "networkidle0" });
const gal2 = await page.$(".gallery");
await gal2.scrollIntoView();
await new Promise(r => setTimeout(r, 600));
await page.screenshot({ path: "../qc/fixround-gallery-ganesh-desktop.png" });
const overflowD = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
console.log("ganesh desktop overflow:", overflowD);
console.log("JS errors:", errs.length, errs.slice(0, 3));
await browser.close();
