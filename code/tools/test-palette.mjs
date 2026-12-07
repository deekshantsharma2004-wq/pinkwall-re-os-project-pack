// RE OS Pilot — Addendum tests: ⌘K palette, accordions, nav groups (puppeteer-core).
// Run against preview: node test-palette.mjs   (seeded test browser only)
import puppeteer from "puppeteer-core";

const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = process.env.BASE || "http://localhost:8821";

let pass = 0, fail = 0;
const t = (name, cond, extra = "") => { cond ? (pass++, console.log(`  PASS ${name}`)) : (fail++, console.log(`  FAIL ${name} ${extra}`)); };
const settle = (ms = 600) => new Promise((r) => setTimeout(r, ms));

const H = 3600000, now = Date.now();
function seedState() {
  const mk = (i, over) => {
    const created = new Date(now - over.hoursAgo * H).toISOString();
    return {
      id: "pal-" + i, name: over.name, phone: over.phone, budget: "₹50–75 Lakh", timeline: "1–3 months",
      property: "vedic-villa", message: "", source: "Website", stage: over.stage, agentId: "ag-team",
      createdAt: created, callCount: 1, lastCallAt: new Date(now - 2 * H).toISOString(), replied: false,
      brochureSeen: false, noShowCount: 0, dripPaused: false, dripStep: 0,
      events: [{ at: created, type: "created", text: "Enquiry received (Website)" }, { at: new Date(now - 2 * H).toISOString(), type: "call", text: "Call logged" }],
    };
  };
  return {
    leads: [mk(1, { name: "Palette Rakesh", phone: "9812345670", stage: "Qualified", hoursAgo: 30 }), mk(2, { name: "Palette Kavita", phone: "9842345673", stage: "New", hoursAgo: 5 })],
    agents: [{ id: "ag-team", name: "Pinkwall Sales Team", phone: "" }],
    simQueue: [], toggles: {}, audit: [{ at: new Date(now - H).toISOString(), who: "Owner", what: "Feature ON: CRM Pipeline" }],
    settings: { monthlySpend: 25000, projectPrices: {} }, connect: { supabaseUrl: "", supabaseKey: "" },
    campaigns: [], spendEntries: [], integrations: {},
  };
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 180000, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(String(e)));

async function gotoSeeded(path, role, w = 1440, h = 900) {
  await page.setViewport({ width: w, height: h, isMobile: w < 600, hasTouch: w < 600 });
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await page.evaluate((st, r) => { localStorage.setItem("reos_pilot_v1", JSON.stringify(st)); localStorage.setItem("reos_role", r); }, seedState(), role);
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0" });
  await settle(800);
}

console.log("== Nav groups (Overview / Leads & Work / Money / Setup + More) ==");
await gotoSeeded("/owner/", "owner");
const groups = await page.evaluate(() => [...document.querySelectorAll(".app-side .side-lab")].filter((el) => el.style.display !== "none").map((el) => el.textContent.trim()));
t("nav groups present in order", JSON.stringify(groups) === JSON.stringify(["Overview", "Leads & Work", "Money", "Setup"]), JSON.stringify(groups));
const navKeys = await page.evaluate(() => [...document.querySelectorAll(".app-side [data-nav]")].map((a) => a.dataset.nav));
t("nav has Deals + Money Control items", navKeys.includes("deals") && navKeys.includes("money"), JSON.stringify(navKeys));
const moreHidden = await page.evaluate(() => {
  const a = document.querySelector('.app-side [data-nav="toggles"]');
  return a ? getComputedStyle(a).display === "none" : false;
});
t("More fold: Features hidden until opened", moreHidden);
await page.evaluate(() => document.querySelector(".app-side [data-more-btn]")?.click());
await settle(300);
const moreShown = await page.evaluate(() => {
  const a = document.querySelector('.app-side [data-nav="toggles"]');
  const sup = document.querySelector('.app-side [data-nav="super"]');
  const b = document.querySelector(".app-side [data-more-btn]");
  return { shown: a ? getComputedStyle(a).display !== "none" : false, superHiddenForOwner: sup ? getComputedStyle(sup).display === "none" : false, expanded: b?.getAttribute("aria-expanded") };
});
t("More fold: click opens Features + aria-expanded=true (Super stays role-hidden for Owner)", moreShown.shown && moreShown.superHiddenForOwner && moreShown.expanded === "true", JSON.stringify(moreShown));

console.log("== ⌘K palette: open / search / action / keyboard ==");
await page.keyboard.down("Control"); await page.keyboard.press("k"); await page.keyboard.up("Control");
await settle(400);
const pal1 = await page.evaluate(() => ({
  open: document.getElementById("palette")?.classList.contains("open"),
  focused: document.activeElement?.id === "paletteInput",
  list: document.getElementById("paletteList")?.innerText || "",
}));
t("palette: Ctrl+K opens + focuses input", pal1.open && pal1.focused);
t("palette: quick actions listed (New Lead / Book a Visit / Add Client)", pal1.list.includes("New Lead") && pal1.list.includes("Book a Visit") && pal1.list.includes("Add Client"), pal1.list.slice(0, 200));
await page.type("#paletteInput", "Rakesh");
await settle(400);
const pal2 = await page.evaluate(() => document.getElementById("paletteList")?.innerText || "");
t("palette: lead search finds Rakesh, not Kavita", pal2.includes("Palette Rakesh") && !pal2.includes("Palette Kavita"), pal2.slice(0, 160));
await page.keyboard.press("Enter");
await settle(900);
const pal3 = await page.evaluate(() => ({ url: location.pathname + location.search, drawer: document.getElementById("drawer")?.classList.contains("open"), name: document.getElementById("dName")?.textContent || "" }));
t("palette: Enter opens the ONE client profile", pal3.url.includes("/crm/") && pal3.url.includes("lead=pal-1") && pal3.drawer && pal3.name.includes("Palette Rakesh"), JSON.stringify(pal3));
// Esc closes
await page.keyboard.down("Control"); await page.keyboard.press("k"); await page.keyboard.up("Control");
await settle(350);
await page.keyboard.press("Escape");
await settle(350);
const pal4 = await page.evaluate(() => document.getElementById("palette")?.classList.contains("open"));
t("palette: Esc closes", pal4 === false);
// Arrow keys move selection
await page.evaluate(() => document.getElementById("topSearch")?.focus());
await settle(400);
await page.keyboard.press("ArrowDown");
await settle(250);
const pal5 = await page.evaluate(() => [...document.querySelectorAll(".palette-item")].findIndex((el) => el.classList.contains("on")));
t("palette: topbar focus opens, ArrowDown moves selection", pal5 === 1, `active=${pal5}`);
await page.keyboard.press("Escape");
await settle(300);

console.log("== Accordions: open/close + keyboard (Owner) ==");
await gotoSeeded("/owner/", "owner");
const acc1 = await page.evaluate(() => {
  const d = document.querySelector(".ow-activity details.acc");
  const s = d?.querySelector("summary");
  return { exists: !!d, open: d?.open, h: s ? s.getBoundingClientRect().height : 0 };
});
t("accordion: Recent Activity folded, summary ≥44px", acc1.exists && acc1.open === false && acc1.h >= 44, JSON.stringify(acc1));
await page.evaluate(() => document.querySelector(".ow-activity details.acc summary")?.focus());
await page.keyboard.press("Enter");
await settle(300);
const acc2 = await page.evaluate(() => document.querySelector(".ow-activity details.acc")?.open);
t("accordion: keyboard Enter opens", acc2 === true);
await page.keyboard.press("Enter");
await settle(300);
const acc3 = await page.evaluate(() => document.querySelector(".ow-activity details.acc")?.open);
t("accordion: keyboard Enter closes", acc3 === false);
const accCount = await page.evaluate(() => document.querySelectorAll("details.acc").length);
t("accordion: Owner has ≥3 folded sections (activity + team + changes)", accCount >= 3, `count=${accCount}`);

console.log("== Palette on phone = full-screen sheet ==");
await gotoSeeded("/agent/", "agent", 393, 852);
await page.evaluate(() => document.getElementById("topSearch")?.focus());
await settle(450);
const sheet = await page.evaluate(() => {
  const el = document.getElementById("palette");
  const r = el?.getBoundingClientRect();
  return { open: el?.classList.contains("open"), w: Math.round(r?.width || 0), h: Math.round(r?.height || 0) };
});
t("palette phone: full-screen sheet (393 wide)", sheet.open && sheet.w >= 390 && sheet.h >= 800, JSON.stringify(sheet));
await page.keyboard.press("Escape");

t("JS errors = 0", errs.length === 0, errs.join(" | ").slice(0, 200));
console.log(`\n== RESULT: ${pass} PASS, ${fail} FAIL ==`);
await browser.close();
process.exit(fail ? 1 : 0);
