// Verify remaining open items: lazy images, Ganesh label-button, role switch, 404.html content.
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

// 1. Lazy images: scroll slowly + wait for all complete
await page.goto(`${BASE}/project/swarn-nagari-vistar/`, { waitUntil: "networkidle0" });
await page.evaluate(async () => {
  for (let y = 0; y < document.documentElement.scrollHeight; y += 300) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 200)); }
});
await page.waitForFunction(() => [...document.querySelectorAll("img")].every((i) => i.complete), { timeout: 15000, polling: 200 }).catch(() => {});
await sleep(1000);
const imgs = await page.evaluate(() => [...document.querySelectorAll("img")].map((i) => ({ src: (i.getAttribute("src") || "").slice(-45), ok: i.complete && i.naturalWidth > 0, loading: i.loading })));
console.log("SWARN IMAGES:", JSON.stringify(imgs));
await page.screenshot({ path: `${OUT}/verify-swarn-gallery.png` });

// 2. Ganesh "Artist's Impression" button — what is it, real tap
await page.goto(`${BASE}/project/ganesh-vihar-vistar/`, { waitUntil: "networkidle0" }); await sleep(600);
const btnInfo = await page.evaluate(() => {
  const b = [...document.querySelectorAll("button")].find((x) => /Artist/i.test(x.innerText));
  if (!b) return null;
  b.scrollIntoView({ block: "center" });
  const r = b.getBoundingClientRect();
  return { cls: b.className, parentCls: b.parentElement?.className?.slice(0, 40), x: r.x + r.width / 2, y: r.y + r.height / 2, text: b.innerText.slice(0, 40) };
});
console.log("GANESH LABEL BUTTON:", JSON.stringify(btnInfo));
await sleep(400);
if (btnInfo) await page.touchscreen.tap(btnInfo.x, btnInfo.y);
await sleep(700);
const lb2 = await page.evaluate(() => { const el = document.querySelector(".lightbox"); return el ? { display: getComputedStyle(el).display, img: el.querySelector("img")?.src?.slice(-40) } : null; });
console.log("GANESH LIGHTBOX after tap:", JSON.stringify(lb2));

// 3. Role switch: Agent → Owner on /crm/ — what changes?
await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" });
await page.evaluate(() => localStorage.setItem("reos_role", "agent")); await page.reload({ waitUntil: "networkidle0" }); await sleep(600);
const before = await page.evaluate(() => ({ url: location.href, role: localStorage.getItem("reos_role"), nav: [...document.querySelectorAll("nav a, .side a, header a")].map((a) => a.innerText.trim()).join("|").slice(0, 120), onBtn: document.querySelector("#roleSwitch button.on")?.innerText }));
await page.evaluate(() => { const b = [...document.querySelectorAll("#roleSwitch button")].find((x) => /owner/i.test(x.innerText)); b?.click(); });
await sleep(800);
const after = await page.evaluate(() => ({ url: location.href, role: localStorage.getItem("reos_role"), nav: [...document.querySelectorAll("nav a, .side a, header a")].map((a) => a.innerText.trim()).join("|").slice(0, 120), onBtn: document.querySelector("#roleSwitch button.on")?.innerText }));
console.log("ROLE before:", JSON.stringify(before));
console.log("ROLE after Owner click:", JSON.stringify(after));

// 4. dist/404.html served directly
await page.goto(`${BASE}/404.html`, { waitUntil: "networkidle0" }); await sleep(400);
const t404 = await page.evaluate(() => document.body.innerText.slice(0, 250));
console.log("404.HTML CONTENT:", JSON.stringify(t404));
await page.screenshot({ path: `${OUT}/verify-404.png` });

// 5. Double-tap / rapid clicks on enquiry submit (adversarial: duplicate leads?)
await page.goto(`${BASE}/project/vedic-villa/`, { waitUntil: "networkidle0" });
await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: "networkidle0" });
await page.waitForFunction(() => document.querySelector(".enquiry-form")?.dataset.ready === "1", { timeout: 8000 }).catch(() => {});
await page.type("#ef-name", "Double Tap Test");
await page.type("#ef-phone", "9812345678");
await page.click("#ef-consent").catch(() => {});
await page.evaluate(() => { const b = document.querySelector('.enquiry-form button[type="submit"]'); b.click(); b.click(); b.click(); });
await sleep(1200);
await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" }); await sleep(600);
const dupCount = await page.evaluate(() => (document.body.innerText.match(/Double Tap Test/g) || []).length);
console.log("TRIPLE-CLICK SUBMIT → lead count in CRM:", dupCount);

// 6. XSS in enquiry name (adversarial)
await page.goto(`${BASE}/project/vedic-villa/`, { waitUntil: "networkidle0" });
await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: "networkidle0" });
await page.waitForFunction(() => document.querySelector(".enquiry-form")?.dataset.ready === "1", { timeout: 8000 }).catch(() => {});
await page.type("#ef-name", '<img src=x onerror="window.__xss=1">');
await page.type("#ef-phone", "9812345679");
await page.click("#ef-consent").catch(() => {});
await page.click('.enquiry-form button[type="submit"]').catch(() => {});
await sleep(800);
await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" }); await sleep(600);
const xss = await page.evaluate(() => ({ fired: !!window.__xss, escaped: document.body.innerHTML.includes("&lt;img") }));
console.log("XSS:", JSON.stringify(xss));

console.log("JS ERRORS:", JSON.stringify(errs));
await browser.close();
