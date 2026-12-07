// Project-page premium round: screenshots 390+1440 (viewport + full page), before/after via PREFIX env.
import puppeteer from "puppeteer-core";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = process.env.BASE || "http://localhost:8821";
const PREFIX = process.env.PREFIX || "after";
const OUT = "/home/hatch/workspace/instagram-edit-DgLErqDAg1V/re-os-pilot/qc/proj-premium/";
const SLUGS = (process.env.SLUGS || "maharaja-themed-mansion,swarn-nagari-vistar").split(",");
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
async function scrollThrough(p) {
  await p.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 110));
    }
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    await new Promise((r) => setTimeout(r, 300));
    window.scrollTo({ top: 0, behavior: "instant" });
    await new Promise((r) => setTimeout(r, 400));
  });
}
for (const slug of SLUGS) {
  for (const [name, vp] of [["390", { width: 390, height: 844, isMobile: true, hasTouch: true }], ["1440", { width: 1440, height: 900 }]]) {
    await page.setViewport(vp);
    await page.goto(`${BASE}/project/${slug}/`, { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 600));
    await page.screenshot({ path: `${OUT}${PREFIX}-${slug}-${name}-top.png` });
    await scrollThrough(page);
    await page.screenshot({ path: `${OUT}${PREFIX}-${slug}-${name}-full.png`, fullPage: true });
    // gallery mid-shot: scroll gallery into view
    await page.evaluate(() => document.querySelector(".gallery")?.scrollIntoView({ block: "center" }));
    await new Promise((r) => setTimeout(r, 500));
    await page.screenshot({ path: `${OUT}${PREFIX}-${slug}-${name}-gallery.png` });
    console.log(`shot ${PREFIX}-${slug}-${name}`);
  }
}
await browser.close();
