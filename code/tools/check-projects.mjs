// Per-project gallery QC: screenshots 390+1440, overflow, labels, lightbox function.
import puppeteer from "puppeteer-core";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = "http://localhost:8821";
const OUT = "/home/hatch/workspace/instagram-edit-DgLErqDAg1V/re-os-pilot/qc/";
const PROJECTS = [
  ["vedic-villa", 6, true], ["swarn-nagari-vistar", 6, true], ["maharaja-themed-mansion", 5, false],
  ["pari-nature-farms", 7, true], ["vrindavan-city", 2, false], ["ganesh-vihar-vistar", 8, true],
  ["shyam-vatika", 2, false],
]; // slug, expected gallery count, hero should carry AI label
let pass = 0, fail = 0;
const t = (name, cond, extra = "") => { cond ? (pass++, console.log(`  PASS ${name}`)) : (fail++, console.log(`  FAIL ${name} ${extra}`)); };
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
const jsErrors = [];
page.on("pageerror", (e) => jsErrors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") jsErrors.push(m.text()); });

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

for (const [slug, count, heroLabel] of PROJECTS) {
  console.log(`== ${slug} ==`);
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.goto(`${BASE}/project/${slug}/`, { waitUntil: "networkidle0" });
  const info = await page.evaluate(() => ({
    galItems: document.querySelectorAll(".gal-item").length,
    slides: document.querySelectorAll(".gal-slide").length,
    layoutCards: document.querySelectorAll(".layout-card").length,
    dots: document.querySelectorAll(".gal-dot").length,
    counter: document.getElementById("galCounter")?.textContent.trim() || "",
    heroLabel: !!document.querySelector(".hero .ai-label"),
    tags: [...document.querySelectorAll(".gal-tag")].map((e) => e.textContent.trim()),
    brokenImgs: [...document.querySelectorAll(".gallery img")].filter((i) => i.complete && i.naturalWidth === 0).length,
    price: document.querySelector("[data-price-slug]")?.textContent.trim(),
    text: document.body.innerText,
  }));
  t(`${slug}: gallery count ${count}`, info.galItems === count, `got ${info.galItems}`);
  // Carousel (premium round): slides = all but layout; layout = own card; dots+counter match slides
  t(`${slug}: carousel slides ${count - 1}`, info.slides === count - 1, `got ${info.slides}`);
  t(`${slug}: layout plan own card`, info.layoutCards === 1, `got ${info.layoutCards}`);
  if (count - 1 > 1) {
    t(`${slug}: dots = slides`, info.dots === count - 1, `got ${info.dots}`);
    t(`${slug}: counter starts 1/${count - 1}`, info.counter === `1 / ${count - 1}`, `got "${info.counter}"`);
    await page.evaluate(() => { const tr = document.getElementById("galTrack"); tr.scrollLeft = tr.children[0].getBoundingClientRect().width + 12; });
    await new Promise((r) => setTimeout(r, 500));
    const counter2 = await page.evaluate(() => document.getElementById("galCounter")?.textContent.trim() || "");
    t(`${slug}: counter follows scroll -> 2/${count - 1}`, counter2 === `2 / ${count - 1}`, `got "${counter2}"`);
    await page.evaluate(() => { document.getElementById("galTrack").scrollLeft = 0; });
    await new Promise((r) => setTimeout(r, 300));
  } else {
    t(`${slug}: single slide = no dots/counter`, info.dots === 0 && info.counter === "", `dots=${info.dots} counter="${info.counter}"`);
  }
  t(`${slug}: hero label ${heroLabel ? "present" : "absent"}`, info.heroLabel === heroLabel);
  t(`${slug}: no broken gallery imgs`, info.brokenImgs === 0, `broken=${info.brokenImgs}`);
  t(`${slug}: Price on Request`, info.price === "Price on Request", `got "${info.price}"`);
  t(`${slug}: no OOOO/RAJ-A`, !/OOOO|RAJ\/A/.test(info.text));
  // Lightbox: open first, next, close
  await page.click("[data-gal-index='0']");
  await new Promise((r) => setTimeout(r, 250));
  const lbOpen = await page.evaluate(() => !document.getElementById("lightbox").hidden && document.getElementById("lbImg").naturalWidth > 0);
  t(`${slug}: lightbox opens with image`, lbOpen);
  if (count > 1) {
    const cap1 = await page.evaluate(() => document.getElementById("lbCap").textContent);
    await page.click("#lbNext");
    await new Promise((r) => setTimeout(r, 200));
    const cap2 = await page.evaluate(() => document.getElementById("lbCap").textContent);
    t(`${slug}: lightbox next changes caption`, cap1 !== cap2, `"${cap1}" -> "${cap2}"`);
  }
  await page.click("#lbClose");
  await new Promise((r) => setTimeout(r, 150));
  const lbClosed = await page.evaluate(() => document.getElementById("lightbox").hidden);
  t(`${slug}: lightbox closes`, lbClosed);
  await scrollThrough(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  t(`${slug}: mobile overflow 0`, overflow <= 0, `overflow=${overflow}px`);
  await page.screenshot({ path: `${OUT}project-${slug}-mobile.png`, fullPage: true });
  await page.setViewport({ width: 1440, height: 900 });
  await page.reload({ waitUntil: "networkidle0" });
  await scrollThrough(page);
  await page.screenshot({ path: `${OUT}project-${slug}-desktop.png`, fullPage: true });
}
t("JS errors 0 (all project pages)", jsErrors.length === 0, jsErrors.slice(0, 3).join(" | "));
console.log(`\nProject gallery checks: ${pass} PASS, ${fail} FAIL`);
await browser.close();
process.exit(fail ? 1 : 0);
