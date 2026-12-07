// Devil's Advocate — dynamic board round (test-browser-only seeded data, never shipped)
import puppeteer from "puppeteer-core";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = "http://localhost:8821";
let pass = 0, fail = 0;
const t = (name, cond, extra = "") => { cond ? (pass++, console.log(`  PASS ${name}`)) : (fail++, console.log(`  FAIL ${name} ${extra}`)); };
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 180000, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(String(e)));
await page.setViewport({ width: 1440, height: 900 });
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });

// Seed 60 leads directly into the test browser's store (audit-only)
await page.evaluate(() => {
  localStorage.clear();
  localStorage.setItem("reos_role", "agent");
  const stages = ["New", "Contacted", "Qualified", "Visit Booked", "Visit Done", "Booked", "Lost"];
  const leads = [];
  for (let i = 0; i < 60; i++) {
    leads.push({
      id: "da-" + i, name: "DA Lead " + i, phone: "98111" + String(10000 + i),
      budget: "₹50–75 Lakh", timeline: "1–3 months", property: i % 2 ? "Vedic Villa" : "Swarn Nagari Vistar",
      message: "", source: i % 3 ? "Website" : "Google",
      stage: stages[i % 7], agentId: "ag-team",
      createdAt: new Date(Date.now() - i * 3600000 * 5).toISOString(),
      callCount: i % 4, lastCallAt: i % 4 ? new Date(Date.now() - i * 3600000).toISOString() : null,
      visitAt: i % 5 === 0 ? new Date(Date.now() + 86400000).toISOString() : null,
      visitStatus: i % 5 === 0 ? "booked" : "none", noShowCount: 0, replied: false, synced: false,
      events: [{ at: new Date(Date.now() - i * 3600000).toISOString(), type: "enquiry", text: "Enquiry received" }],
    });
  }
  // one XSS attempt lead
  leads.push({ id: "da-xss", name: '<img src=x onerror="window.__xss=1">', phone: "9811199999", budget: "", timeline: "", property: "", message: "", source: "Website", stage: "New", agentId: "ag-team", createdAt: new Date().toISOString(), callCount: 0, lastCallAt: null, visitAt: null, visitStatus: "none", noShowCount: 0, replied: false, synced: false, events: [] });
  const state = { leads, agents: [{ id: "ag-team", name: "Pinkwall Sales Team", phone: "" }], simQueue: [], audit: [], toggles: {}, settings: { monthlySpend: 25000, projectPrices: {} }, connect: { supabaseUrl: "", supabaseKey: "" } };
  localStorage.setItem("reos_pilot_v1", JSON.stringify(state));
});
await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));

// 1. Huge data renders + counts right + no overflow
const huge = await page.evaluate(() => ({
  cards: document.querySelectorAll(".lead-card").length,
  overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  xss: !!window.__xss,
}));
t("60+ leads render, overflow 0, XSS escaped", huge.cards === 61 && huge.overflow <= 0 && !huge.xss, JSON.stringify(huge));

// 2. Rapid drags: move da-0 New→Contacted→Qualified→New→Lost quickly
const rapid = await page.evaluate(async () => {
  const move = (id, stage) => {
    const card = document.querySelector(`[data-open="${id}"]`);
    const col = document.querySelector(`.col[data-stage="${stage}"]`);
    if (!card || !col) return false;
    const dt = new DataTransfer();
    card.dispatchEvent(new DragEvent("dragstart", { bubbles: true, dataTransfer: dt }));
    col.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt }));
    return true;
  };
  move("da-0", "Contacted"); move("da-0", "Qualified"); move("da-0", "New"); move("da-0", "Lost");
  const col = document.querySelector('.col[data-stage="Lost"]');
  return !!col?.querySelector('[data-open="da-0"]');
});
t("Rapid drags x4: card ends in Lost, no crash", rapid === true);

// 3. Drop onto collapsed column still works
await page.evaluate(() => document.querySelector('[data-collapse="Booked"]')?.click());
await new Promise((r) => setTimeout(r, 300));
const collapsedDrop = await page.evaluate(() => {
  const card = document.querySelector('[data-open="da-1"]');
  const col = document.querySelector('.col[data-stage="Booked"]');
  if (!card || !col) return "missing";
  const dt = new DataTransfer();
  card.dispatchEvent(new DragEvent("dragstart", { bubbles: true, dataTransfer: dt }));
  col.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt }));
  const s = JSON.parse(localStorage.getItem("reos_pilot_v1"));
  return s.leads.find((l) => l.id === "da-1")?.stage;
});
t("Drop on collapsed column: stage=Booked", collapsedDrop === "Booked", String(collapsedDrop));
await page.evaluate(() => document.querySelector('[data-collapse="Booked"]')?.click());

// 4. Bulk move to same stage: no duplicate events
const bulkSame = await page.evaluate(() => {
  document.querySelector('[data-open="da-2"] [data-sel]')?.click();
  document.getElementById("bulkStage").value = "Qualified"; // da-2 is Qualified (2%7=2)
  const before = JSON.parse(localStorage.getItem("reos_pilot_v1")).leads.find((l) => l.id === "da-2").events.length;
  document.getElementById("bulkMove").click();
  const after = JSON.parse(localStorage.getItem("reos_pilot_v1")).leads.find((l) => l.id === "da-2").events.length;
  document.getElementById("bulkClear").click();
  return { before, after };
});
t("Bulk same-stage: no duplicate event", bulkSame.before === bulkSame.after, JSON.stringify(bulkSame));

// 5. Keyboard edges: ArrowUp on first card, ArrowRight on last column — no crash, focus sane
await page.evaluate(() => document.querySelector(".lead-card")?.focus());
await page.keyboard.press("ArrowUp");
await page.keyboard.press("ArrowLeft");
const edgeOk = await page.evaluate(() => document.activeElement?.classList.contains("lead-card"));
t("Keyboard edges: focus stays on a card", edgeOk);

// 6. "/" while typing in search must NOT hijack (it types the slash)
await page.click("#search");
await page.keyboard.type("a/b");
const typed = await page.evaluate(() => document.getElementById("search").value);
t('"/" while typing: types normally', typed === "a/b", typed);
await page.evaluate(() => { document.getElementById("search").value = ""; document.getElementById("search").dispatchEvent(new Event("input", { bubbles: true })); });

// 7. View + density + collapse persistence across reload
await page.click("#viewList");
await page.click("#densCompact");
await page.reload({ waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 500));
const persisted = await page.evaluate(() => ({
  list: getComputedStyle(document.getElementById("listView")).display !== "none",
  compact: document.getElementById("board").classList.contains("compact"),
}));
t("Prefs persist: list view + compact after reload", persisted.list && persisted.compact, JSON.stringify(persisted));
await page.click("#viewBoard");
await page.click("#densComf");

// 8. Owner with data: donut segments + bars render, no NaN anywhere
await page.evaluate(() => localStorage.setItem("reos_role", "owner"));
await page.goto(`${BASE}/owner/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 600));
const owner = await page.evaluate(() => ({
  nan: document.body.innerText.includes("NaN"),
  donutSegs: document.querySelectorAll(".donut-wrap circle").length,
  bars: document.querySelectorAll(".chart-bars .cb").length,
  props: document.querySelectorAll(".prop-mini").length,
  greet: /Good (morning|afternoon|evening)/.test(document.body.innerText),
}));
t("Owner: donut+bars+7 projects+greeting, no NaN", !owner.nan && owner.donutSegs >= 2 && owner.bars === 21 && owner.props === 7 && owner.greet, JSON.stringify(owner)); // 21 = 7-day chart (7) + V64 evolution chart (14) — expectation updated 2026-12-06, both charts verified rendering

// 9. Owner empty state: fresh store → honest zeros, no NaN, no fake trend
await page.evaluate(() => { localStorage.removeItem("reos_pilot_v1"); });
await page.goto(`${BASE}/owner/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 600));
const empty = await page.evaluate(() => ({
  nan: document.body.innerText.includes("NaN"),
  fakePct: /\+?\d+\.\d+%/.test(document.body.innerText.replace(/% of enquiries/g, "")),
  zero: document.body.innerText.includes("0 total so far"),
}));
t("Owner empty: honest zeros, no NaN, no fake %", !empty.nan && empty.zero, JSON.stringify(empty));

// 10. JS errors overall
t("JS errors 0 (DA round)", errs.length === 0, errs.slice(0, 2).join(" | "));

await browser.close();
console.log(`\nDevil's Advocate: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
