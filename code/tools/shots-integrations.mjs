// RE OS Pilot — Integrations round screenshots (1440 + 393, zero + seeded).
// Seeded data lives ONLY in this test browser's localStorage — never shipped.
// Run against preview: node shots-integrations.mjs
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = process.env.BASE || "http://localhost:8821";
const OUT = new URL("../qc/integrations-round/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const H = 3600000, now = Date.now();
function seed() {
  const mk = (i, over) => {
    const created = new Date(now - over.hoursAgo * H).toISOString();
    return {
      id: "seed-" + i, name: over.name, phone: over.phone, budget: over.budget || "₹50–75 Lakh",
      timeline: "1–3 months", property: over.property || "vedic-villa", message: "", source: over.source,
      stage: over.stage, agentId: "ag-team", createdAt: created, callCount: over.calls || 0,
      lastCallAt: over.calls ? new Date(now - 2 * H).toISOString() : undefined,
      replied: false, brochureSeen: false, noShowCount: 0, dripPaused: false, dripStep: 0,
      visitAt: over.visitAt, visitStatus: over.visitStatus, campaignId: over.campaignId,
      events: [{ at: created, type: "created", text: `Enquiry received (${over.source})` },
        ...(over.calls ? [{ at: new Date(now - 2 * H).toISOString(), type: "call", text: "Call logged" }] : []),
        ...(over.stage === "Booked" ? [{ at: new Date(now - H).toISOString(), type: "stage", text: "Stage changed: Booked" }] : [])],
    };
  };
  const todayKey = new Date(now + 5.5 * H).toISOString().slice(0, 10);
  return {
    leads: [
      mk(1, { name: "Rakesh Sharma", phone: "9812345670", source: "Facebook Ad", stage: "Booked", hoursAgo: 30 * 24, calls: 3, visitStatus: "done", visitAt: new Date(now - 5 * 24 * H).toISOString(), campaignId: "cp-seed1" }),
      mk(2, { name: "Kavita Singh", phone: "9842345673", source: "Facebook Ad", stage: "Visit Done", hoursAgo: 20 * 24, calls: 2, visitStatus: "done", visitAt: new Date(now - 3 * 24 * H).toISOString(), campaignId: "cp-seed1" }),
      mk(3, { name: "Amit Verma", phone: "9812345601", source: "99acres", stage: "Qualified", hoursAgo: 50, calls: 1 }),
      mk(4, { name: "Sneha Gupta", phone: "9812345602", source: "Website", stage: "New", hoursAgo: 26 }),
      mk(5, { name: "Rohit Jain", phone: "9812345603", source: "Google Search Ad", stage: "Visit Booked", hoursAgo: 10, calls: 1, visitStatus: "booked", visitAt: new Date(now + 26 * H).toISOString() }),
    ],
    agents: [{ id: "ag-team", name: "Pinkwall Sales Team", phone: "" }],
    simQueue: [], toggles: {}, audit: [],
    settings: { monthlySpend: 25000, projectPrices: {} },
    connect: { supabaseUrl: "", supabaseKey: "" },
    campaigns: [{ id: "cp-seed1", name: "Vaishali Nagar 3BHK — Diwali Push", platform: "Meta", project: "vedic-villa", budgetInr: 25000, startDate: "2026-11-15", endDate: "2026-12-15", status: "Live", createdAt: new Date(now - 20 * 24 * H).toISOString() }],
    spendEntries: [
      { id: "sp-seed1", source: "Facebook Ad", campaignId: "cp-seed1", project: "vedic-villa", date: todayKey, amountInr: 18000, kind: "ad", createdAt: new Date(now).toISOString() },
      { id: "sp-seed2", source: "99acres", date: todayKey, amountInr: 3149, kind: "package", renewalDate: new Date(now + 5 * 24 * H).toISOString().slice(0, 10), createdAt: new Date(now).toISOString() },
      { id: "sp-seed3", source: "Google Search Ad", date: todayKey, amountInr: 6000, kind: "ad", createdAt: new Date(now).toISOString() },
    ],
    integrations: { "99acres": { status: "manual", accountName: "Pinkwall Group", updatedAt: new Date(now).toISOString() } },
  };
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 180000, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));

async function shot(name, url, width, height, seeded) {
  await page.setViewport({ width, height, isMobile: width < 600, hasTouch: width < 600 });
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await page.evaluate((data) => {
    localStorage.clear();
    localStorage.setItem("reos_role", "owner");
    if (data) localStorage.setItem("reos_pilot_v1", JSON.stringify(data));
  }, seeded ? seed() : null);
  await page.goto(BASE + url, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 900));
  await page.screenshot({ path: OUT + name, fullPage: true });
  console.log("shot", name);
}

await shot("integrations-zero-1440.png", "/integrations/", 1440, 1000, false);
await shot("integrations-zero-393.png", "/integrations/", 393, 852, false);
await shot("reports-week-zero-1440.png", "/reports/", 1440, 1000, false);
await shot("reports-week-zero-393.png", "/reports/", 393, 852, false);
await shot("integrations-seeded-1440.png", "/integrations/", 1440, 1000, true);
await shot("integrations-seeded-393.png", "/integrations/", 393, 852, true);
await shot("owner-money-seeded-1440.png", "/owner/", 1440, 1000, true);
await shot("owner-money-seeded-393.png", "/owner/", 393, 852, true);
await shot("reports-month-seeded-1440.png", "/reports/", 1440, 1000, true);

console.log(errors.length ? `JS ERRORS: ${errors.join(" | ")}` : "JS errors: 0");
await browser.close();
