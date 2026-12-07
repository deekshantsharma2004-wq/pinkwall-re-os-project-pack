// Retest .gal-btn (label button inside gallery figure) with proper puppeteer tap.
import puppeteer from "puppeteer-core";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = "http://localhost:8831";
const OUT = "/home/hatch/workspace/instagram-edit-DgLErqDAg1V/re-os-pilot/qc/user-test";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(String(e)));
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

for (const p of ["ganesh-vihar-vistar", "vedic-villa", "swarn-nagari-vistar", "pari-nature-farms"]) {
  await page.goto(`${BASE}/project/${p}/`, { waitUntil: "networkidle0" }); await sleep(600);
  // Tap the .gal-btn button itself (puppeteer scrolls into view)
  await page.tap(".gal-btn").catch((e) => console.log(p, "tap err", String(e).slice(0, 80)));
  await sleep(700);
  const lb = await page.evaluate(() => { const el = document.querySelector(".lightbox"); return el ? { display: getComputedStyle(el).display, img: el.querySelector("img")?.src?.slice(-40) } : null; });
  console.log(`${p}: tap .gal-btn → lightbox`, JSON.stringify(lb));
  if (lb?.display === "none") {
    // try tapping the figure instead
    await page.tap(".gal-item").catch(() => {});
    await sleep(700);
    const lb2 = await page.evaluate(() => { const el = document.querySelector(".lightbox"); return el ? { display: getComputedStyle(el).display, img: el.querySelector("img")?.src?.slice(-40) } : null; });
    console.log(`${p}: tap .gal-item (figure) → lightbox`, JSON.stringify(lb2));
    await page.screenshot({ path: `${OUT}/verify-galbtn-${p}.png` });
  }
  await page.keyboard.press("Escape").catch(() => {});
}
console.log("JS ERRORS:", JSON.stringify(errs));
await browser.close();
