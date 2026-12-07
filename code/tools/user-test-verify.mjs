// Verify the 9 FAILs from user-test2 with REAL puppeteer clicks + screenshots.
import puppeteer from "puppeteer-core";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = "http://localhost:8831";
const OUT = "/home/hatch/workspace/instagram-edit-DgLErqDAg1V/re-os-pilot/qc/user-test";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text()); });
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

// --- 1. Mobile menu (real tap) ---
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" }); await sleep(600);
await page.screenshot({ path: `${OUT}/verify-menu-before.png` });
await page.tap("#menuBtn").catch(async () => { await page.click("#menuBtn"); });
await sleep(600);
const menuState = await page.evaluate(() => {
  const m = document.getElementById("mobileMenu");
  const b = document.getElementById("menuBtn");
  return { expanded: b?.getAttribute("aria-expanded"), menuCls: m?.className, display: m ? getComputedStyle(m).display : null, visibility: m ? getComputedStyle(m).visibility : null, h: m?.getBoundingClientRect().height, links: m ? [...m.querySelectorAll("a")].map((a) => a.innerText.trim()) : [] };
});
await page.screenshot({ path: `${OUT}/verify-menu-after.png` });
console.log("MENU:", JSON.stringify(menuState));
// tap a menu link
const menuNav = await page.evaluate(() => { const a = [...document.querySelectorAll("#mobileMenu a")].find((x) => /projects/i.test(x.innerText)); if (a) { a.click(); return a.getAttribute("href"); } return null; });
await sleep(800);
console.log("MENU LINK NAV:", menuNav, "→", page.url());

// --- 2. Gallery lightbox (real tap on actual gallery item) ---
for (const p of ["vedic-villa", "vrindavan-city"]) {
  await page.goto(`${BASE}/project/${p}/`, { waitUntil: "networkidle0" }); await sleep(600);
  const galInfo = await page.evaluate(() => {
    const els = [...document.querySelectorAll(".gal-item, [data-gal], .gallery > *, figure")];
    return els.slice(0, 4).map((e) => e.tagName + "." + (e.className || "").slice(0, 40));
  });
  console.log(`GALLERY ${p} elements:`, JSON.stringify(galInfo));
  // scroll gallery into view, then real tap
  await page.evaluate(() => { const el = document.querySelector(".gal-item, [data-gal], .gallery img, figure img"); el?.scrollIntoView({ block: "center" }); });
  await sleep(500);
  const tapped = await page.evaluate(() => {
    const el = document.querySelector(".gal-item, [data-gal], .gallery img, figure img");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, tag: el.tagName + "." + (el.className || "").slice(0, 30) };
  });
  if (tapped) await page.touchscreen.tap(tapped.x, tapped.y);
  await sleep(700);
  const lb = await page.evaluate(() => {
    const el = document.querySelector(".lightbox");
    if (!el) return { exists: false };
    const cs = getComputedStyle(el);
    return { exists: true, cls: el.className, display: cs.display, visibility: cs.visibility, opacity: cs.opacity, h: el.getBoundingClientRect().height, img: el.querySelector("img")?.src?.slice(-40) };
  });
  await page.screenshot({ path: `${OUT}/verify-lightbox-${p}.png` });
  console.log(`LIGHTBOX ${p} after tap on ${tapped?.tag}:`, JSON.stringify(lb));
  if (lb.exists && lb.display !== "none") {
    // next
    const nx = await page.evaluate(() => { const b = document.querySelector(".lb-next, [data-lb='next']"); if (b) { b.click(); return true; } return false; });
    await sleep(400);
    const img2 = await page.evaluate(() => document.querySelector(".lightbox img")?.src?.slice(-40));
    console.log(`LIGHTBOX ${p} next clicked=${nx} img now=${img2} (was ${lb.img})`);
    await page.keyboard.press("Escape"); await sleep(400);
    const closed = await page.evaluate(() => { const el = document.querySelector(".lightbox"); return !el || getComputedStyle(el).display === "none" || !el.classList.contains("open"); });
    console.log(`LIGHTBOX ${p} Esc closed=${closed}`);
  }
}

// --- 3. Book Visit past date (real interaction) ---
await page.goto(`${BASE}/book-visit/`, { waitUntil: "networkidle0" });
await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: "networkidle0" }); await sleep(600);
const dateInfo = await page.evaluate(() => { const el = document.getElementById("bk-date"); return { type: el?.type, min: el?.min, max: el?.max }; });
console.log("BK-DATE attrs:", JSON.stringify(dateInfo));
const pastSet = await page.evaluate(() => {
  const el = document.getElementById("bk-date");
  const d = new Date(Date.now() - 86400000);
  const ist = new Date(d.getTime() + 5.5 * 3600000).toISOString().slice(0, 10);
  el.value = ist; el.dispatchEvent(new Event("change", { bubbles: true })); el.dispatchEvent(new Event("input", { bubbles: true }));
  return { set: ist, actual: el.value, slots: document.getElementById("slotGrid")?.innerText?.slice(0, 120) };
});
await sleep(500);
console.log("PAST DATE set:", JSON.stringify(pastSet));
await page.type("#bk-name", "Past Test").catch(() => {});
await page.type("#bk-phone", "9812345680").catch(() => {});
const sub = await page.evaluate(() => { const b = document.querySelector('#bookForm button[type="submit"], button[type="submit"]'); if (b) { b.click(); return b.innerText; } return null; });
await sleep(700);
const pastResult = await page.evaluate(() => ({
  toast: document.getElementById("toast")?.innerText || "",
  doneVisible: (() => { const d = document.getElementById("bookDone"); return d ? getComputedStyle(d).display !== "none" : false; })(),
  errs: [...document.querySelectorAll("[data-err], .err, .field-error")].filter((e) => e.classList.contains("on") || e.innerText.trim()).map((e) => e.innerText.trim().slice(0, 80)),
  bodyHasPast: /past|already|choose a future|future date/i.test(document.body.innerText),
}));
await page.screenshot({ path: `${OUT}/verify-past-date.png` });
console.log("PAST DATE submit:", sub, JSON.stringify(pastResult));

// --- 4. CRM drawer buttons (the WARNs) — open a lead, tap Log a Call etc. ---
await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" });
await page.evaluate(() => localStorage.setItem("reos_role", "agent")); await page.reload({ waitUntil: "networkidle0" }); await sleep(700);
const cardTap = await page.evaluate(() => {
  const card = document.querySelector(".lead-card, .card, [data-lead]");
  if (!card) return null;
  card.scrollIntoView({ block: "center" });
  const r = card.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2, cls: card.className.slice(0, 40) };
});
console.log("CRM card:", JSON.stringify(cardTap));
if (cardTap) { await sleep(400); await page.touchscreen.tap(cardTap.x, cardTap.y); }
await sleep(700);
const drawer = await page.evaluate(() => { const d = document.getElementById("drawer"); return d ? { cls: d.className, display: getComputedStyle(d).display, transform: getComputedStyle(d).transform, name: document.getElementById("dName")?.innerText } : null; });
await page.screenshot({ path: `${OUT}/verify-crm-drawer.png` });
console.log("CRM DRAWER:", JSON.stringify(drawer));
const logCall = await page.evaluate(() => { const b = document.getElementById("dLogCall"); if (!b) return null; b.click(); return b.innerText; });
await sleep(600);
const afterLog = await page.evaluate(() => ({ toast: document.getElementById("toast")?.innerText || "", timeline: document.getElementById("dTimeline")?.innerText?.slice(0, 150) }));
console.log("LOG A CALL:", logCall, JSON.stringify(afterLog));

// --- 5. Role switch buttons (WARN: Agent click no change — expected when already agent; test Owner switch) ---
const roleSw = await page.evaluate(() => {
  const btns = [...document.querySelectorAll("#roleSwitch button")];
  const owner = btns.find((b) => /owner/i.test(b.innerText));
  if (owner) { owner.click(); return owner.innerText; }
  return null;
});
await sleep(800);
console.log("ROLE SWITCH to Owner:", roleSw, "→", page.url());

// --- 6. Owner Print Report button ---
await page.goto(`${BASE}/owner/`, { waitUntil: "networkidle0" });
await page.evaluate(() => localStorage.setItem("reos_role", "owner")); await page.reload({ waitUntil: "networkidle0" }); await sleep(700);
let printCalled = false;
await page.evaluateOnNewDocument(() => { window.print = () => { window.__printCalled = true; }; });
await page.reload({ waitUntil: "networkidle0" }); await sleep(500);
const pr = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /print/i.test(x.innerText)); if (b) { b.click(); return b.innerText; } return null; });
await sleep(500);
printCalled = await page.evaluate(() => !!window.__printCalled);
console.log("PRINT REPORT:", pr, "window.print called:", printCalled);

// --- 7. Book-visit slot buttons WARN (18:00 no change) ---
await page.goto(`${BASE}/book-visit/`, { waitUntil: "networkidle0" }); await sleep(600);
await page.evaluate(() => { const el = document.getElementById("bk-date"); const d = new Date(Date.now() + 86400000); el.value = new Date(d.getTime() + 5.5 * 3600000).toISOString().slice(0, 10); el.dispatchEvent(new Event("change", { bubbles: true })); });
await sleep(500);
const slotTap = await page.evaluate(() => { const s = [...document.querySelectorAll("#slotGrid button, .slot")].find((x) => x.innerText.includes("18:00")) || document.querySelector("#slotGrid button, .slot"); if (!s) return null; s.click(); return { text: s.innerText, cls: s.className, pressed: s.getAttribute("aria-pressed") }; });
console.log("SLOT TAP:", JSON.stringify(slotTap));

console.log("JS ERRORS during verify:", JSON.stringify(errs));
await browser.close();
