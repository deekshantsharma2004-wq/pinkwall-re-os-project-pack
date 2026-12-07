// Home screenshot helper — node shot-home.mjs <prefix>  (preview server on :8821)
import puppeteer from "puppeteer-core";
const prefix = process.argv[2] || "home";
const BASE = process.env.BASE || "http://localhost:8821";
const OUT = new URL("../qc/", import.meta.url).pathname;
const browser = await puppeteer.launch({ executablePath: "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome", headless: true, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
for (const [name, w, h, mobile] of [["mobile", 390, 844, true], ["desktop", 1440, 900, false]]) {
  await page.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 900));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await page.screenshot({ path: `${OUT}${prefix}-${name}.png` });
  console.log(`${prefix}-${name}.png overflow=${overflow}px`);
}
console.log("JS errors:", errs.length ? errs : "none");
await browser.close();
