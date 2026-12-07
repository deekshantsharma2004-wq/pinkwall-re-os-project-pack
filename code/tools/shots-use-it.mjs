// USE-IT round screenshots (2026-12-06): customer + panels at 390 + 1440.
// Usage: PREFIX=before node shots-use-it.mjs   (preview server on :8821)
// Panel shots use TEST-BROWSER-ONLY seeded leads (never shipped) so charts/gauge show real rendering.
import puppeteer from "puppeteer-core";
import fs from "node:fs";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = process.env.BASE || "http://localhost:8821";
const PREFIX = process.env.PREFIX || "use-it";
const OUT = new URL("../qc/use-it-round/", import.meta.url).pathname;
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu"] });

async function seed(page) {
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    localStorage.clear();
    const now = Date.now();
    const iso = (ms) => new Date(ms).toISOString();
    const mk = (i, over) => Object.assign({
      id: "shot-" + i, name: "Shot Lead " + i, phone: "981110000" + i, budget: "₹50–75 Lakh",
      timeline: "1–3 months", property: i % 2 ? "vedic-villa" : "swarn-nagari-vistar", message: "",
      source: i % 3 ? "Website" : "Google", stage: "New", agentId: "ag-team",
      createdAt: iso(now - i * 86400000 * 2), callCount: 0, replied: false, brochureSeen: false,
      noShowCount: 0, dripPaused: false, dripStep: 0,
      events: [{ at: iso(now - i * 86400000 * 2), type: "created", text: "Enquiry received (Website)" }],
    }, over || {});
    const leads = [
      mk(1, { stage: "Qualified", callCount: 2, lastCallAt: iso(now - 3600000), createdAt: iso(now - 30 * 3600000),
        events: [{ at: iso(now - 30 * 3600000), type: "created", text: "Enquiry received (Website)" }, { at: iso(now - 29.5 * 3600000), type: "call", text: "Agent made a call (logged)" }] }),
      mk(2, { stage: "New", createdAt: iso(now - 50 * 3600000) }), // overdue, no call
      mk(3, { stage: "Visit Booked", callCount: 1, lastCallAt: iso(now - 7200000), visitAt: iso(now + 86400000), visitStatus: "booked",
        events: [{ at: iso(now - 3 * 86400000), type: "created", text: "Enquiry received (Website)" }, { at: iso(now - 3 * 86400000 + 1800000), type: "call", text: "Agent made a call (logged)" }, { at: iso(now - 7200000), type: "visit", text: "Visit booked" }] }),
      mk(4, { stage: "Contacted", callCount: 1, lastCallAt: iso(now - 5 * 3600000), createdAt: iso(now - 6 * 3600000),
        events: [{ at: iso(now - 6 * 3600000), type: "created", text: "Enquiry received (Website)" }, { at: iso(now - 5 * 3600000), type: "call", text: "Agent made a call (logged)" }] }),
      mk(5, { stage: "Visit Done", callCount: 3, lastCallAt: iso(now - 86400000), visitAt: iso(now - 86400000), visitStatus: "done" }),
      mk(6, { stage: "New", createdAt: iso(now - 2 * 3600000) }),
      mk(7, { stage: "Qualified", callCount: 1, lastCallAt: iso(now - 26 * 3600000), createdAt: iso(now - 28 * 3600000),
        events: [{ at: iso(now - 28 * 3600000), type: "created", text: "Enquiry received (Website)" }, { at: iso(now - 26 * 3600000), type: "call", text: "Agent made a call (logged)" }] }),
      mk(8, { stage: "Booked", callCount: 4, lastCallAt: iso(now - 2 * 86400000) }),
    ];
    const state = { leads, agents: [{ id: "ag-team", name: "Pinkwall Sales Team", phone: "" }], simQueue: [], audit: [], toggles: {}, settings: { monthlySpend: 25000, projectPrices: {} }, connect: { supabaseUrl: "", supabaseKey: "" } };
    localStorage.setItem("reos_pilot_v1", JSON.stringify(state));
    localStorage.setItem("reos_favourites_v1", JSON.stringify(["vedic-villa", "maharaja-themed-mansion"]));
    localStorage.setItem("reos_compare_v1", JSON.stringify(["vedic-villa", "swarn-nagari-vistar"]));
  });
}

const PAGES = [
  ["home", "/", null],
  ["projects", "/projects/", null],
  ["project-vedic", "/project/vedic-villa/", null],
  ["saved", "/saved/", null],
  ["compare", "/compare/", null],
  ["agent", "/agent/", "agent"],
  ["owner", "/owner/", "owner"],
  ["crm", "/crm/", "agent"],
];
for (const [name, path, role] of PAGES) {
  for (const w of [390, 1440]) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: w < 500 ? 844 : 1000, isMobile: w < 500, hasTouch: w < 500, deviceScaleFactor: 2 });
    await seed(page);
    if (role) await page.evaluate((r) => localStorage.setItem("reos_role", r), role);
    const resp = await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0" }).catch(() => null);
    if (!resp || resp.status() >= 400) { console.log("skip (no page yet)", name, w); await page.close(); continue; }
    await new Promise((r) => setTimeout(r, 1100));
    await page.screenshot({ path: `${OUT}${PREFIX}-${name}-${w}-top.png` });
    await page.screenshot({ path: `${OUT}${PREFIX}-${name}-${w}-full.png`, fullPage: true });
    await page.close();
  }
  console.log("shot", PREFIX, name);
}
await browser.close();
