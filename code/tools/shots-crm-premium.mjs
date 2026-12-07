// CRM premium round screenshots — node shots-crm-premium.mjs <before|after>
// Seeds realistic lead data into localStorage (screenshot-only, never shipped),
// then captures CRM 390+1440, drawer, Morning List, Owner, Calendar, Connect, Super Admin.
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = "http://localhost:8821";
const PHASE = process.argv[2] || "before";
const OUT = new URL(`../qc/crm-premium/${PHASE}-`, import.meta.url).pathname;
mkdirSync(new URL("../qc/crm-premium/", import.meta.url).pathname, { recursive: true });

const now = Date.now();
const iso = (ms) => new Date(ms).toISOString();
const H = 3600000, D = 24 * H;
const agents = [
  { id: "ag-1", name: "Rohit Sharma", phone: "9812345670" },
  { id: "ag-2", name: "Priya Verma", phone: "9812345671" },
];
const L = (o) => ({
  id: o.id, name: o.name, phone: o.phone, budget: o.budget || "", timeline: o.timeline || "",
  property: o.property || "", message: o.message || "", source: o.source || "Website",
  stage: o.stage, agentId: o.agentId || "ag-1", createdAt: iso(now - o.ageH * H),
  lastCallAt: o.lastCallH ? iso(now - o.lastCallH * H) : undefined,
  callCount: o.calls || 0, replied: !!o.replied, brochureSeen: !!o.brochure,
  visitAt: o.visitInH ? iso(now + o.visitInH * H) : undefined,
  visitStatus: o.visitStatus, noShowCount: o.noShow || 0, dripPaused: !!o.replied, dripStep: 1,
  events: o.events || [{ at: iso(now - o.ageH * H), type: "created", text: "Enquiry received (Website)" }],
});
const leads = [
  L({ id: "ld-1", name: "Rakesh Sharma", phone: "9829012345", budget: "₹50–75 Lakh", timeline: "1–3 months", property: "Swarn Nagari Vistar", stage: "New", ageH: 30, message: "Plot chahiye Tonk Road par, corner wala mile to best." }),
  L({ id: "ld-2", name: "Sunita Devi", phone: "9829012346", budget: "₹1 Cr+", timeline: "1–3 months", property: "Maharaja Themed Mansion", stage: "Qualified", ageH: 72, calls: 2, lastCallH: 5, replied: true, agentId: "ag-2", events: [
    { at: iso(now - 72 * H), type: "created", text: "Enquiry received (Website)" },
    { at: iso(now - 70 * H), type: "call", text: "Agent made a call (logged)" },
    { at: iso(now - 50 * H), type: "note", text: "Villa pasand aaya, husband ke saath visit karengi Saturday." },
    { at: iso(now - 5 * H), type: "call", text: "Agent made a call (logged)" },
  ] }),
  L({ id: "ld-3", name: "Amit Jain", phone: "9829012347", budget: "₹35–50 Lakh", timeline: "3–6 months", property: "Ganesh Vihar Vistar", stage: "Contacted", ageH: 96, calls: 1, lastCallH: 90 }),
  L({ id: "ld-4", name: "Kavita Meena", phone: "9829012348", budget: "₹75 Lakh–1 Cr", timeline: "1–3 months", property: "Vedic Villa", stage: "Visit Booked", ageH: 120, calls: 3, lastCallH: 10, visitInH: 6, visitStatus: "booked", agentId: "ag-2" }),
  L({ id: "ld-5", name: "Mohd. Salim", phone: "9829012349", budget: "₹50–75 Lakh", timeline: "6+ months", property: "Vrindavan City", stage: "New", ageH: 3, source: "Referral" }),
  L({ id: "ld-6", name: "Deepak Yadav", phone: "9829012350", budget: "", timeline: "", property: "Pari Nature Farms", stage: "New", ageH: 50 }),
  L({ id: "ld-7", name: "Anita Gupta", phone: "9829012351", budget: "₹1 Cr+", timeline: "1–3 months", property: "Vedic Villa", stage: "Visit Done", ageH: 240, calls: 4, lastCallH: 30, visitInH: -30, visitStatus: "done" }),
  L({ id: "ld-8", name: "Vikram Singh", phone: "9829012352", budget: "₹35–50 Lakh", timeline: "3–6 months", property: "Shyam Vatika", stage: "Booked", ageH: 400, calls: 5, lastCallH: 100, visitInH: -200, visitStatus: "done", agentId: "ag-2" }),
];
const state = {
  leads, agents,
  simQueue: [
    { id: "m1", leadId: "ld-1", kind: "auto-reply", text: "Hello Rakesh, welcome to Pinkwall Group. We have received your enquiry.", scheduledFor: iso(now - 30 * H), status: "queued", createdAt: iso(now - 30 * H) },
    { id: "m2", leadId: "ld-4", kind: "reminder-24h", text: "Your site visit is tomorrow. We will share the location and directions.", scheduledFor: iso(now - 18 * H), status: "queued", createdAt: iso(now - 100 * H) },
    { id: "m3", leadId: "ld-2", kind: "drip", text: "Sharing the property details and brochure. Feel free to ask any questions here.", scheduledFor: iso(now + 2 * D), status: "paused", createdAt: iso(now - 70 * H) },
  ],
  toggles: { website: true, leadCapture: true, autoReply: true, crm: true, visits: true, drip: true, morningGuide: true, reports: true, reviewEngine: false, sharedInbox: false },
  audit: [{ at: iso(now - 26 * H), who: "Owner", what: "Feature ON: Morning Guide" }],
  settings: { monthlySpend: 25000, projectPrices: {} },
  connect: { supabaseUrl: "", supabaseKey: "" },
};

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
const shot = async (name) => { await page.screenshot({ path: OUT + name + ".png" }); console.log("shot", PHASE + "-" + name); };
const seed = async (role) => {
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.evaluate((s, r) => { localStorage.setItem("reos_pilot_v1", JSON.stringify(s)); localStorage.setItem("reos_role", r); }, state, role);
};

// CRM desktop
await page.setViewport({ width: 1440, height: 900 });
await seed("agent");
await page.goto(BASE + "/crm/", { waitUntil: "networkidle0" });
await new Promise(r => setTimeout(r, 800));
await shot("crm-1440");
// Drawer desktop
await page.evaluate(() => document.querySelector('[data-open="ld-2"]')?.click());
await new Promise(r => setTimeout(r, 600));
await shot("drawer-1440");
await page.keyboard.press("Escape").catch(() => {});
await page.evaluate(() => document.getElementById("drawerClose")?.click());
// Owner desktop
await seed("owner");
await page.goto(BASE + "/owner/", { waitUntil: "networkidle0" });
await new Promise(r => setTimeout(r, 1000));
await shot("owner-1440");
// CRM mobile
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await seed("agent");
await page.goto(BASE + "/crm/", { waitUntil: "networkidle0" });
await new Promise(r => setTimeout(r, 800));
await shot("crm-390");
await page.evaluate(() => document.querySelector('[data-open="ld-1"]')?.click());
await new Promise(r => setTimeout(r, 600));
await shot("drawer-390");
await page.evaluate(() => document.getElementById("drawerClose")?.click());
// Morning list mobile
await page.goto(BASE + "/agent/", { waitUntil: "networkidle0" });
await new Promise(r => setTimeout(r, 800));
await shot("morning-390");
// Calendar mobile
await page.goto(BASE + "/calendar/", { waitUntil: "networkidle0" });
await new Promise(r => setTimeout(r, 700));
await shot("calendar-390");
// Owner mobile
await seed("owner");
await page.goto(BASE + "/owner/", { waitUntil: "networkidle0" });
await new Promise(r => setTimeout(r, 1000));
await shot("owner-390");

await browser.close();
console.log("done", PHASE);
