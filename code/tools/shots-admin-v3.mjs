// Admin V3 workspace screenshots (own-eye QC) — before (current shell) + after (new shell).
// Usage: node shots-admin-v3.mjs before|after   (preview on :8821)
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = process.env.BASE || "http://localhost:8821";
const OUT = new URL("../qc/admin-v3/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const MODE = process.argv[2] || "after";

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 180000, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(String(e)));

async function settle(p, ms = 900) { await new Promise((r) => setTimeout(r, ms)); }
async function scrollTop(p) { await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" })); await settle(p, 300); }

const H = 3600000, now = Date.now();
function seedState() {
  const mk = (i, over) => {
    const created = new Date(now - over.hoursAgo * H).toISOString();
    return {
      id: `shot-${i}`, name: over.name, phone: over.phone, budget: over.budget || "₹50–75 Lakh",
      timeline: over.timeline || "1–3 months", property: over.property || "vedic-villa",
      message: over.message || "", source: over.source || "Website", stage: over.stage || "New",
      agentId: "ag-team", createdAt: created, callCount: over.callCount || 0,
      lastCallAt: over.lastCallAt || undefined, replied: !!over.replied, brochureSeen: false,
      visitAt: over.visitAt, visitStatus: over.visitStatus, noShowCount: 0,
      dripPaused: false, dripStep: 0,
      events: over.events || [{ at: created, type: "created", text: "Enquiry received (Website)" }],
    };
  };
  const todayVisit = new Date(now + 2 * H).toISOString();
  const leads = [
    mk(1, { name: "Rakesh Sharma", phone: "9812345670", hoursAgo: 30, budget: "₹75 Lakh – 1 Cr", timeline: "1–3 months",
      events: [{ at: new Date(now - 30 * H).toISOString(), type: "created", text: "Enquiry received (Website)" }] }),
    mk(2, { name: "Priya Verma", phone: "9812345671", hoursAgo: 5, budget: "₹50–75 Lakh", timeline: "1–3 months", stage: "Visit Booked",
      visitAt: todayVisit, visitStatus: "booked", callCount: 1, lastCallAt: new Date(now - 4 * H).toISOString(),
      events: [{ at: new Date(now - 5 * H).toISOString(), type: "created", text: "Enquiry received (Website)" },
               { at: new Date(now - 4 * H).toISOString(), type: "call", text: "Agent made a call (logged)" },
               { at: new Date(now - 3 * H).toISOString(), type: "visit", text: "Visit booked" }] }),
    mk(3, { name: "Amit Patel", phone: "9812345672", hoursAgo: 2, budget: "₹25–50 Lakh", timeline: "3–6 months", property: "swarn-nagari-vistar", source: "Referral" }),
    mk(4, { name: "Sunita Devi", phone: "9812345673", hoursAgo: 50, budget: "", timeline: "6+ months", property: "shyam-vatika", source: "Walk-in" }),
  ];
  return {
    leads,
    agents: [{ id: "ag-team", name: "Pinkwall Sales Team", phone: "" }],
    simQueue: [{ id: "msg-1", leadId: "shot-1", kind: "auto-reply", text: "Hello Rakesh, welcome to Pinkwall Group. We have received your enquiry.", scheduledFor: new Date(now).toISOString(), status: "queued", createdAt: new Date(now).toISOString() }],
    toggles: {}, audit: [],
    settings: { monthlySpend: 25000, projectPrices: {} },
    connect: { supabaseUrl: "", supabaseKey: "" },
  };
}

async function shot(name, path, w, h, opts = {}) {
  await page.setViewport({ width: w, height: h, isMobile: w <= 430, hasTouch: w <= 768 });
  if (opts.role) await page.evaluate((r) => localStorage.setItem("reos_role", r), opts.role).catch(() => {});
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0" });
  await settle(page, opts.wait ?? 900);
  if (opts.setup) await opts.setup(page);
  await scrollTop(page);
  await page.screenshot({ path: `${OUT}${name}.png`, fullPage: !!opts.full });
  console.log(`shot ${name}`);
}

if (MODE === "before") {
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("reos_role", "agent"); });
  await shot("before-agent-zero-393", "/agent/", 393, 852, { role: "agent" });
  await shot("before-agent-zero-1440", "/agent/", 1440, 900, { role: "agent" });
  await shot("before-owner-393", "/owner/", 393, 852, { role: "owner" });
  await shot("before-owner-1440", "/owner/", 1440, 900, { role: "owner" });
  await shot("before-crm-1440", "/crm/", 1440, 900, { role: "agent" });
} else {
  // AFTER — zero state
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("reos_role", "agent"); });
  await shot("after-agent-zero-393", "/agent/", 393, 852, { role: "agent" });
  await shot("after-agent-zero-1440", "/agent/", 1440, 900, { role: "agent" });
  // drawer open (phone)
  await page.setViewport({ width: 393, height: 852, isMobile: true, hasTouch: true });
  await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
  await settle(page, 700);
  await page.evaluate(() => document.getElementById("menuBtn")?.click());
  await settle(page, 500);
  await page.screenshot({ path: `${OUT}drawer-open-393.png` });
  console.log("shot drawer-open-393");
  await page.evaluate(() => document.getElementById("appDrawerBack")?.click());
  await settle(page, 400);
  // dock collapsed (laptop)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
  await settle(page, 700);
  await page.evaluate(() => document.getElementById("dockToggle")?.click());
  await settle(page, 600);
  await page.screenshot({ path: `${OUT}dock-collapsed-1440.png` });
  console.log("shot dock-collapsed-1440");
  await page.evaluate(() => { try { localStorage.removeItem("reos_dock_collapsed"); } catch {} });
  // seeded data (test browser only)
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await page.evaluate((st) => { localStorage.setItem("reos_pilot_v1", JSON.stringify(st)); localStorage.setItem("reos_role", "agent"); }, seedState());
  await shot("after-agent-data-393", "/agent/", 393, 852, { role: "agent" });
  await shot("after-agent-data-1440", "/agent/", 1440, 900, { role: "agent", full: true });
  await shot("after-owner-393", "/owner/", 393, 852, { role: "owner" });
  await shot("after-owner-1440", "/owner/", 1440, 900, { role: "owner", full: true });
  await shot("after-crm-1440", "/crm/", 1440, 900, { role: "agent" });
  await page.evaluate(() => localStorage.clear());
}
console.log("JS errors:", errs.length, errs.slice(0, 3).join(" | "));
await browser.close();
