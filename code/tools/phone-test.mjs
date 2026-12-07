// RE OS Pilot — Phone functional spot-check (WebKit / Safari engine, iPhone 15 size).
// Recreated 2026-12-05 from PHONE_TEST_REPORT.md (original /tmp/phone-test copy was ephemeral).
// Checks: hero first paint, sticky bar + safe-area CSS, mobile menu, tel:/wa.me hrefs,
// Book a Visit (date min, slot targets, booking completes), input font-size >=16px (iOS zoom),
// empty-submit validation, lightbox touch, all project pages load, JS errors = 0.
// Usage: start preview first: (cd ../website && npx astro preview --port 8821 &)
//        node phone-test.mjs
import { webkit, devices } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = process.env.BASE || "http://localhost:8821";
const OUT = new URL("../qc/phone-test/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

let pass = 0, fail = 0;
const results = [];
const t = (name, cond, extra = "") => {
  cond ? pass++ : fail++;
  results.push({ name, pass: !!cond, extra });
  console.log(`  ${cond ? "PASS" : "FAIL"} ${name}${extra ? " — " + extra : ""}`);
};

const browser = await webkit.launch();
const ctx = await browser.newContext({ ...devices["iPhone 15"] });
const page = await ctx.newPage();
const jsErrors = [];
page.on("pageerror", (e) => jsErrors.push(String(e).slice(0, 200)));

// --- Home: hero + sticky bar + menu ---
console.log("== Home (393x852 WebKit) ==");
await page.goto(BASE + "/", { waitUntil: "load" });
await page.waitForTimeout(400);
const hero = await page.evaluate(() => {
  const h1 = document.querySelector(".hero h1");
  const bar = document.querySelector(".sticky-bar");
  const barBtns = bar ? [...bar.querySelectorAll(".btn")].map((b) => Math.round(b.getBoundingClientRect().height)) : [];
  return {
    h1: h1 ? h1.textContent.trim() : "",
    h1Opacity: h1 ? getComputedStyle(h1).opacity : "0",
    barPos: bar ? getComputedStyle(bar).position : "",
    barPad: bar ? getComputedStyle(bar).paddingBottom : "",
    barBtns,
    bodyPad: getComputedStyle(document.body).paddingBottom,
  };
});
t("Hero H1 visible", hero.h1.includes("Your Plot") && hero.h1Opacity === "1", hero.h1);
t("Sticky bar fixed + buttons >=44px", hero.barPos === "fixed" && hero.barBtns.every((h) => h >= 44), JSON.stringify(hero.barBtns));
await page.screenshot({ path: OUT + "01-home-hero.png" });

await page.tap("#menuBtn");
await page.waitForTimeout(300);
const menuOpen = await page.evaluate(() => document.querySelector("#mobileMenu")?.classList.contains("open"));
t("Mobile menu opens", menuOpen);
await page.screenshot({ path: OUT + "03-menu-open.png" });
await page.tap("#menuBtn");
await page.waitForTimeout(200);
const menuClosed = await page.evaluate(() => !document.querySelector("#mobileMenu")?.classList.contains("open"));
t("Mobile menu closes", menuClosed);

const links = await page.evaluate(() => ({
  tel: [...document.querySelectorAll('a[href^="tel:"]')].map((a) => a.getAttribute("href")),
  wa: [...document.querySelectorAll('a[href*="wa.me"]')].map((a) => a.getAttribute("href")),
}));
t("tel: links correct", links.tel.length > 0 && links.tel.every((h) => h === "tel:+919251220418"), links.tel[0] || "none");
t("wa.me links correct", links.wa.length > 0 && links.wa.every((h) => h.includes("wa.me/919251220418")), links.wa[0] || "none");

// --- Input font-size (iOS auto-zoom below 16px) ---
console.log("== Forms ==");
await page.goto(BASE + "/project/vedic-villa/", { waitUntil: "load" });
await page.waitForTimeout(500);
const fonts = await page.evaluate(() =>
  [...document.querySelectorAll("input,select,textarea")].map((el) => ({
    id: el.id || el.type, fs: parseFloat(getComputedStyle(el).fontSize),
  })).filter((x) => x.fs > 0)
);
const smallFonts = fonts.filter((x) => x.fs < 16);
t("Input font-size >=16px (no iOS zoom)", smallFonts.length === 0, JSON.stringify(smallFonts));

// empty submit validation
await page.evaluate(() => document.querySelector(".enquiry-form")?.scrollIntoView());
await page.tap('.enquiry-form button[type="submit"]');
await page.waitForTimeout(400);
const errs = await page.evaluate(() => [...document.querySelectorAll(".err.on")].length);
t("Empty submit shows validation errors", errs >= 3, `${errs} errors`);

// --- Lightbox ---
console.log("== Lightbox ==");
await page.evaluate(() => document.querySelector(".gal-btn")?.scrollIntoView());
await page.waitForTimeout(300);
await page.tap(".gal-btn");
await page.waitForTimeout(400);
const lb1 = await page.evaluate(() => {
  const lb = document.querySelector(".lightbox");
  return { open: lb && !lb.hidden, src: lb?.querySelector("img")?.getAttribute("src") || "" };
});
t("Lightbox opens on tap", lb1.open);
await page.screenshot({ path: OUT + "09-lightbox-open.png" });
await page.tap(".lb-next");
await page.waitForTimeout(300);
const lb2 = await page.evaluate(() => document.querySelector(".lightbox img")?.getAttribute("src") || "");
t("Lightbox Next changes image", lb2 && lb2 !== lb1.src);
await page.tap(".lb-close");
await page.waitForTimeout(300);
const lbClosed = await page.evaluate(() => document.querySelector(".lightbox")?.hidden === true);
t("Lightbox closes", lbClosed);

// --- Book a Visit ---
console.log("== Book a Visit ==");
await page.goto(BASE + "/book-visit/", { waitUntil: "load" });
await page.waitForTimeout(500);
const bk = await page.evaluate(() => {
  const d = document.querySelector('input[type="date"]');
  const slots = [...document.querySelectorAll(".slot")].map((s) => Math.round(s.getBoundingClientRect().height));
  return { min: d?.getAttribute("min") || "", slots };
});
// Page sets min = today in IST (Asia/Kolkata); VM clock is UTC — compare in IST.
const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
t("Date input min = today (IST)", bk.min === today, `min=${bk.min} todayIST=${today}`);
t("Slot targets >=44px", bk.slots.length > 0 && bk.slots.every((h) => h >= 44), JSON.stringify(bk.slots.slice(0, 3)));
await page.screenshot({ path: OUT + "05-book-visit-slots.png" });

// complete a booking (test data only)
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: "load" });
await page.waitForTimeout(500);
await page.fill("#bk-name", "Test User").catch(() => {});
await page.fill("#bk-phone", "9876543210").catch(() => {});
const future = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10);
await page.fill('input[type="date"]', future).catch(() => {});
await page.waitForTimeout(300);
await page.tap(".slot:not(:disabled)").catch(() => {});
await page.tap("#bk-consent").catch(() => {});
await page.tap('button[type="submit"]').catch(() => {});
await page.waitForTimeout(600);
const done = await page.evaluate(() => document.body.innerText.includes("Visit Confirmed"));
t("Booking completes (test data)", done);
await page.screenshot({ path: OUT + "06-book-visit-done.png" });

// --- All project pages ---
console.log("== Project pages ==");
const slugs = ["vedic-villa", "swarn-nagari-vistar", "maharaja-themed-mansion", "pari-nature-farms", "vrindavan-city", "ganesh-vihar-vistar", "shyam-vatika"];
for (const s of slugs) {
  const r = await page.goto(`${BASE}/project/${s}/`, { waitUntil: "load" });
  await page.waitForTimeout(250);
  const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  // 304 = cache revalidation (page already visited in this context) — not an error.
  t(`Project ${s}: 200 + 0 overflow`, (r.status() === 200 || r.status() === 304) && ov <= 0, `status=${r.status()} overflow=${ov}`);
}

// --- App side drawer (Admin V3 — replaces the bottom bar) ---
console.log("== App drawer (393 WebKit) ==");
await page.goto(BASE + "/", { waitUntil: "load" });
await page.evaluate(() => { localStorage.clear(); localStorage.setItem("reos_role", "agent"); });
await page.goto(BASE + "/agent/", { waitUntil: "load" });
await page.waitForTimeout(600);
const shell0 = await page.evaluate(() => ({
  bottomBar: !!document.querySelector(".app-bottomnav"),
  menuH: Math.round(document.getElementById("menuBtn")?.getBoundingClientRect().height || 0),
  bell: !!document.getElementById("bellBtn"),
  search: !!document.getElementById("topSearch"),
}));
t("App: bottom bar removed", !shell0.bottomBar);
t("App: menu button >=44px + bell + search present", shell0.menuH >= 44 && shell0.bell && shell0.search, JSON.stringify(shell0));
await page.tap("#menuBtn");
await page.waitForTimeout(450);
const drawerOpenState = await page.evaluate(() => {
  const vis = (k) => { const a = document.querySelector(`.app-drawer [data-nav="${k}"]`); return !!a && getComputedStyle(a).display !== "none"; };
  return {
    open: document.getElementById("appDrawer")?.classList.contains("open"),
    expanded: document.getElementById("menuBtn")?.getAttribute("aria-expanded"),
    locked: document.body.classList.contains("drawer-open"),
    daily: ["agent", "crm", "calendar", "queue"].every(vis),
    ownerHidden: !vis("owner") && !vis("connect") && !vis("super"),
    overflow: document.documentElement.scrollWidth - window.innerWidth,
  };
});
t("Drawer: opens + aria-expanded + scroll-lock", drawerOpenState.open && drawerOpenState.expanded === "true" && drawerOpenState.locked, JSON.stringify(drawerOpenState));
t("Drawer (Agent): Daily Work visible, Owner/Super hidden by role", drawerOpenState.daily && drawerOpenState.ownerHidden);
t("Drawer open: 0 horizontal overflow", drawerOpenState.overflow <= 0, `overflow=${drawerOpenState.overflow}`);
await page.screenshot({ path: OUT + "10-drawer-open.png" });
// Navigate via drawer to CRM
await page.tap('.app-drawer [data-nav="crm"]');
await page.waitForTimeout(700);
t("Drawer: tap CRM navigates", page.url().includes("/crm/"), page.url());
// Esc close + focus return (on CRM, reopen first)
await page.tap("#menuBtn");
await page.waitForTimeout(400);
await page.keyboard.press("Escape");
await page.waitForTimeout(400);
const escState = await page.evaluate(() => ({
  closed: !document.getElementById("appDrawer")?.classList.contains("open"),
  unlocked: !document.body.classList.contains("drawer-open"),
  focus: document.activeElement?.id || "",
}));
t("Drawer: Esc closes + unlocks + focus back to menu", escState.closed && escState.unlocked && escState.focus === "menuBtn", JSON.stringify(escState));
// Backdrop close
await page.tap("#menuBtn");
await page.waitForTimeout(400);
await page.tap("#appDrawerBack", { position: { x: 377, y: 300 } });
await page.waitForTimeout(400);
const backClosed = await page.evaluate(() => !document.getElementById("appDrawer")?.classList.contains("open"));
t("Drawer: backdrop tap closes", backClosed);
// Owner role sees Business sections in drawer
await page.evaluate(() => localStorage.setItem("reos_role", "owner"));
await page.goto(BASE + "/owner/", { waitUntil: "load" });
await page.waitForTimeout(600);
await page.tap("#menuBtn");
await page.waitForTimeout(400);
const ownerDrawer = await page.evaluate(() => {
  const vis = (k) => { const a = document.querySelector(`.app-drawer [data-nav="${k}"]`); return !!a && getComputedStyle(a).display !== "none"; };
  return { owner: vis("owner"), toggles: vis("toggles"), connect: vis("connect"), superHidden: !vis("super") };
});
t("Drawer (Owner): Business visible, Super hidden", ownerDrawer.owner && ownerDrawer.toggles && ownerDrawer.connect && ownerDrawer.superHidden, JSON.stringify(ownerDrawer));
await page.keyboard.press("Escape");
await page.evaluate(() => localStorage.clear());

t("JS page errors = 0", jsErrors.length === 0, jsErrors.join(" | ").slice(0, 200));
await browser.close();
console.log(`\n== PHONE TEST: ${pass} PASS / ${fail} FAIL ==`);
writeFileSync(OUT + "phone-results.json", JSON.stringify(results, null, 1));
process.exit(fail ? 1 : 0);
