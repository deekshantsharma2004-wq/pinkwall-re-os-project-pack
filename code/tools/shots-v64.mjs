// V64 round screenshots (own-eye QC) — before (Admin V3 shell) + after (V64 shell).
// Usage: node shots-v64.mjs before|after   (preview on :8821)
// Seeded data lives ONLY in this test browser's localStorage — never shipped.
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = process.env.BASE || "http://localhost:8821";
const OUT = new URL("../qc/v64-round/", import.meta.url).pathname;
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
      agentId: over.agentId || "ag-team", createdAt: created, callCount: over.callCount || 0,
      lastCallAt: over.lastCallAt || undefined, replied: !!over.replied, brochureSeen: false,
      visitAt: over.visitAt, visitStatus: over.visitStatus, noShowCount: 0,
      dripPaused: false, dripStep: 0,
      events: over.events || [{ at: created, type: "created", text: "Enquiry received (Website)" }],
    };
  };
  const todayVisit = new Date(now + 2 * H).toISOString();
  const tomorrowVisit = new Date(now + 26 * H).toISOString();
  const leads = [
    mk(1, { name: "Rakesh Sharma", phone: "9812345670", hoursAgo: 30, budget: "₹75 Lakh – 1 Cr", timeline: "1–3 months", stage: "Qualified",
      events: [{ at: new Date(now - 30 * H).toISOString(), type: "created", text: "Enquiry received (Website)" }] }),
    mk(2, { name: "Priya Verma", phone: "9812345671", hoursAgo: 5, budget: "₹50–75 Lakh", timeline: "1–3 months", stage: "Visit Booked",
      visitAt: todayVisit, visitStatus: "booked", callCount: 1, lastCallAt: new Date(now - 4 * H).toISOString(),
      events: [{ at: new Date(now - 5 * H).toISOString(), type: "created", text: "Enquiry received (Website)" },
               { at: new Date(now - 4 * H).toISOString(), type: "call", text: "Agent made a call (logged)" },
               { at: new Date(now - 3 * H).toISOString(), type: "visit", text: "Visit booked" }] }),
    mk(3, { name: "Amit Patel", phone: "9812345672", hoursAgo: 2, budget: "₹25–50 Lakh", timeline: "3–6 months", property: "swarn-nagari-vistar", source: "Referral" }),
    mk(4, { name: "Sunita Devi", phone: "9812345673", hoursAgo: 50, budget: "", timeline: "6+ months", property: "shyam-vatika", source: "Walk-in" }),
    mk(5, { name: "Vikram Singh", phone: "9812345674", hoursAgo: 90, budget: "₹75 Lakh – 1 Cr", timeline: "1–3 months", property: "vedic-villa", stage: "Booked", callCount: 4,
      visitAt: new Date(now - 40 * H).toISOString(), visitStatus: "done",
      events: [{ at: new Date(now - 90 * H).toISOString(), type: "created", text: "Enquiry received (Website)" },
               { at: new Date(now - 40 * H).toISOString(), type: "visit", text: "Visit completed" },
               { at: new Date(now - 20 * H).toISOString(), type: "stage", text: "Stage changed to Booked" }] }),
    mk(6, { name: "Neha Gupta", phone: "9812345675", hoursAgo: 10, budget: "₹50–75 Lakh", timeline: "3–6 months", property: "vrindavan-city", source: "Portal-99acres", stage: "Contacted", callCount: 1 }),
    mk(7, { name: "Arjun Mehta", phone: "9812345676", hoursAgo: 8, budget: "₹25–50 Lakh", timeline: "1–3 months", property: "swarn-nagari-vistar", stage: "Visit Booked",
      visitAt: tomorrowVisit, visitStatus: "booked", callCount: 2,
      events: [{ at: new Date(now - 8 * H).toISOString(), type: "created", text: "Enquiry received (Website)" },
               { at: new Date(now - 6 * H).toISOString(), type: "visit", text: "Visit booked" }] }),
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

async function drawerShot(name) {
  await page.setViewport({ width: 393, height: 852, isMobile: true, hasTouch: true });
  await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
  await settle(page, 700);
  await page.evaluate(() => document.getElementById("menuBtn")?.click());
  await settle(page, 500);
  await page.screenshot({ path: `${OUT}${name}.png` });
  console.log(`shot ${name}`);
  await page.evaluate(() => document.getElementById("appDrawerBack")?.click());
  await settle(page, 400);
}

if (MODE === "before") {
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("reos_role", "agent"); });
  await shot("before-agent-zero-393", "/agent/", 393, 852, { role: "agent" });
  await shot("before-agent-zero-1440", "/agent/", 1440, 900, { role: "agent" });
  await drawerShot("before-drawer-open-393");
  await shot("before-owner-393", "/owner/", 393, 852, { role: "owner" });
  await shot("before-owner-1440", "/owner/", 1440, 900, { role: "owner" });
  await shot("before-calendar-393", "/calendar/", 393, 852, { role: "agent" });
} else {
  // AFTER — zero state
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("reos_role", "agent"); });
  await shot("after-agent-zero-393", "/agent/", 393, 852, { role: "agent" });
  await shot("after-agent-zero-1440", "/agent/", 1440, 900, { role: "agent" });
  await drawerShot("after-drawer-open-393");
  await shot("after-owner-zero-393", "/owner/", 393, 852, { role: "owner" });
  await shot("after-owner-zero-1440", "/owner/", 1440, 900, { role: "owner" });
  await shot("after-contacts-zero-393", "/contacts/", 393, 852, { role: "agent" });
  await shot("after-calendar-zero-393", "/calendar/", 393, 852, { role: "agent" });
  // seeded data (test browser only)
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await page.evaluate((st) => { localStorage.setItem("reos_pilot_v1", JSON.stringify(st)); localStorage.setItem("reos_role", "agent"); }, seedState());
  await shot("after-agent-data-393", "/agent/", 393, 852, { role: "agent" });
  await shot("after-agent-data-1440", "/agent/", 1440, 900, { role: "agent", full: true });
  await shot("after-owner-data-393", "/owner/", 393, 852, { role: "owner", full: true });
  await shot("after-owner-data-1440", "/owner/", 1440, 900, { role: "owner", full: true });
  await shot("after-contacts-data-393", "/contacts/", 393, 852, { role: "agent", full: true });
  await shot("after-contacts-data-1440", "/contacts/", 1440, 900, { role: "agent", full: true });
  await shot("after-calendar-data-393", "/calendar/", 393, 852, { role: "agent", full: true });
  await shot("after-calendar-data-1440", "/calendar/", 1440, 900, { role: "agent", full: true });
  // Client profile (CRM drawer) — full details + conversation, seeded
  await shot("after-profile-393", "/crm/?lead=shot-2", 393, 852, { role: "agent", full: true });
  await shot("after-profile-1440", "/crm/?lead=shot-2", 1440, 900, { role: "agent", full: true });
  await page.evaluate(() => localStorage.clear());
}
console.log("JS errors:", errs.length, errs.slice(0, 3).join(" | "));
await browser.close();
