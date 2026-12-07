// RE OS Pilot — CLICKABLE-EVERYWHERE + CLIENT-PROFILE audit (founder directives
// 6 Dec 2026: "jitni bhi cheezein hain, clickable aur redirect ho jani chahiye"
// + "client ho to client ki profile bhi khul jaye" + full details/conversation).
// Run against preview: node audit-clickables.mjs   (seeded test browser only)
import puppeteer from "puppeteer-core";

const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = process.env.BASE || "http://localhost:8821";

let pass = 0, fail = 0;
function t(name, cond, extra = "") {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; console.log(`  FAIL ${name} ${extra}`); }
}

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
    mk(1, { name: "Rakesh Sharma", phone: "9812345670", hoursAgo: 30, budget: "₹75 Lakh – 1 Cr", stage: "Qualified" }),
    mk(2, { name: "Priya Verma", phone: "9812345671", hoursAgo: 5, stage: "Visit Booked", visitAt: todayVisit, visitStatus: "booked", callCount: 1,
      events: [{ at: new Date(now - 5 * H).toISOString(), type: "created", text: "Enquiry received (Website)" },
               { at: new Date(now - 4 * H).toISOString(), type: "call", text: "Agent made a call (logged)" },
               { at: new Date(now - 3 * H).toISOString(), type: "visit", text: "Visit booked" }] }),
    mk(3, { name: "Amit Patel", phone: "9812345672", hoursAgo: 2, property: "swarn-nagari-vistar", source: "Referral" }),
    mk(4, { name: "Sunita Devi", phone: "9812345673", hoursAgo: 50, property: "shyam-vatika", source: "Walk-in" }),
    mk(5, { name: "Vikram Singh", phone: "9812345674", hoursAgo: 90, stage: "Booked", callCount: 4, visitAt: new Date(now - 40 * H).toISOString(), visitStatus: "done" }),
    mk(6, { name: "Neha Gupta", phone: "9812345675", hoursAgo: 10, property: "vrindavan-city", source: "Portal-99acres", stage: "Contacted", callCount: 1 }),
    mk(7, { name: "Arjun Mehta", phone: "9812345676", hoursAgo: 8, property: "swarn-nagari-vistar", stage: "Visit Booked", visitAt: new Date(now + 26 * H).toISOString(), visitStatus: "booked", callCount: 2 }),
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

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 180000, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(String(e)));
page.on("dialog", async (d) => { await d.dismiss(); });
const settle = async (ms = 800) => new Promise((r) => setTimeout(r, ms));

async function gotoSeeded(path, role) {
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await page.evaluate((st, r) => { localStorage.setItem("reos_pilot_v1", JSON.stringify(st)); localStorage.setItem("reos_role", r); }, seedState(), role);
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0" });
  await settle(900);
}
// Dead-element sweep: every known display element must BE a link/button (or contain one as its main target).
async function deadSweep(pageName, selectors) {
  const res = await page.evaluate((sels) => {
    const out = {};
    for (const sel of sels) {
      const els = [...document.querySelectorAll(sel)];
      out[sel] = { total: els.length, dead: els.filter((el) => !(el.tagName === "A" || el.tagName === "BUTTON" || el.querySelector("a,button"))).length };
    }
    return out;
  }, selectors);
  for (const [sel, r] of Object.entries(res)) t(`${pageName}: ${sel} all clickable (${r.total})`, r.dead === 0, `dead=${r.dead}`);
}
async function crmLeadCount() {
  return page.evaluate(() => document.querySelectorAll("#board .lead-card, #listView .list-row").length);
}
async function bannerText() {
  return page.evaluate(() => document.getElementById("crmFilterNote")?.innerText || "");
}
// SVG <a> elements may lack .click() in evaluate — fall back to navigation.
async function clickSel(sel) {
  await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return;
    if (typeof el.click === "function") el.click();
    else location.href = el.getAttribute("href");
  }, sel);
}

// ---------- OWNER ----------
console.log("== Owner: clickables ==");
await page.setViewport({ width: 1440, height: 900 });
await gotoSeeded("/owner/", "owner");
await deadSweep("Owner", [".kpi", ".fn-row", ".ring-legend .dl", ".donut-legend .dl", ".af-row", ".chart-bars .cb", ".leak-line", ".agent-row-link", ".qa-tile", ".st-row"]);
const ownerHrefs = await page.evaluate(() => [...document.querySelectorAll(".kpi-link")].map((a) => a.getAttribute("href")));
t("Owner KPI links → today/hot/calendar/booked", JSON.stringify(ownerHrefs.slice(0, 4)) === JSON.stringify(["/crm/?f=today", "/crm/?f=hot", "/calendar/", "/crm/?stage=Booked"]), JSON.stringify(ownerHrefs));
t("Owner money-control KPI links → integrations spend/CPL", ownerHrefs.slice(4).includes("/integrations/#campaignCard") && ownerHrefs.slice(4).includes("/integrations/#cplCard"), JSON.stringify(ownerHrefs.slice(4)));
// Ring legend Booked → stage filter, 1 lead
await clickSel('.ring-legend a[href="/crm/?stage=Booked"]');
await settle(900);
t("Owner ring Booked → CRM stage=Booked", page.url().includes("stage=Booked"), page.url());
t("CRM stage=Booked shows 1 lead + banner", (await crmLeadCount()) === 1 && (await bannerText()).includes("Stage: Booked"), `count=${await crmLeadCount()} banner=${await bannerText()}`);
// Funnel Qualified → 4 leads
await gotoSeeded("/owner/", "owner");
await clickSel('a.fn-row[href="/crm/?funnel=qualified"]');
await settle(900);
t("Owner funnel Qualified → 4 leads", (await crmLeadCount()) === 4 && (await bannerText()).includes("Qualified"), `count=${await crmLeadCount()}`);
// Source donut legend Website → 4 leads
await gotoSeeded("/owner/", "owner");
await clickSel('.ow-sources .donut-legend a[href="/crm/?source=Website"]');
await settle(900);
t("Owner source Website → 4 leads", (await crmLeadCount()) === 4, `count=${await crmLeadCount()}`);
// Area donut Vaishali Nagar → 3 leads
await gotoSeeded("/owner/", "owner");
await clickSel('.ow-area .donut-legend a[href="/crm/?area=Vaishali%20Nagar"]');
await settle(900);
t("Owner area Vaishali Nagar → 3 leads", (await crmLeadCount()) === 3, `count=${await crmLeadCount()}`);
// Activity row → profile of that lead
await gotoSeeded("/owner/", "owner");
await clickSel(".ow-activity a.af-row");
await settle(900);
const prof1 = await page.evaluate(() => ({ open: document.getElementById("drawer")?.classList.contains("open"), name: document.getElementById("dName")?.textContent || "" }));
t("Owner activity click → client profile opens", prof1.open && prof1.name.length > 2, JSON.stringify(prof1));

// ---------- PROFILE COMPLETENESS (via Vikram = Booked) ----------
console.log("== Client profile: details + conversation ==");
await gotoSeeded("/crm/?lead=shot-5", "agent");
const prof = await page.evaluate(() => {
  const info = document.getElementById("dInfo")?.innerText || "";
  const tl = document.getElementById("dTimeline")?.innerText || "";
  return {
    open: document.getElementById("drawer")?.classList.contains("open"),
    name: document.getElementById("dName")?.textContent || "",
    info, tl,
    hasEmailInput: !!document.getElementById("dEmail"),
    hasSave: !!document.getElementById("dSaveProfile"),
    hasFollow: !!document.getElementById("dSetFollow"),
    hasCall: !!document.getElementById("dCall"),
    hasWa: !!document.getElementById("dWa"),
    hasBook: !!document.getElementById("dBookVisit"),
    hasNote: !!document.getElementById("dAddNote"),
  };
});
t("Profile opens from ?lead= (Vikram Singh)", prof.open && prof.name === "Vikram Singh", JSON.stringify({ open: prof.open, name: prof.name }));
for (const label of ["Phone", "WhatsApp", "Email", "Budget", "Buying Timeline", "Property", "Preferred Area", "Property Type", "Decision-Maker", "Loan / Pre-Approval", "Tags", "Agent", "Source", "Enquiry", "Calls", "Customer Replied", "Visit", "Message"]) {
  t(`Profile shows: ${label}`, prof.info.includes(label));
}
t("Profile honest empty: Email 'Not recorded yet'", prof.info.includes("Not recorded yet"));
t("Profile actions: Call/WhatsApp/BookVisit/AddNote/SetFollow/SaveDetails", prof.hasCall && prof.hasWa && prof.hasBook && prof.hasNote && prof.hasFollow && prof.hasSave);
// Save details → persists + shows in info grid
await page.type("#dEmail", "vikram@example.com");
await page.select("#dPropType", "Villa");
await page.type("#dPrefArea", "Vaishali Nagar");
await page.select("#dLoan", "Pre-approved");
await page.type("#dTags", "investor, hot");
await page.click("#dSaveProfile");
await settle(700);
const prof2 = await page.evaluate(() => document.getElementById("dInfo")?.innerText || "");
t("Profile save: email/type/area/loan/tags shown", prof2.includes("vikram@example.com") && prof2.includes("Villa") && prof2.includes("Vaishali Nagar") && prof2.includes("Pre-approved") && prof2.includes("investor"), prof2.slice(0, 200));
// Set follow-up → queued message appears in timeline
await page.evaluate(() => {
  const inp = document.getElementById("dFollowWhen");
  const d = new Date(Date.now() + 86400000);
  inp.value = d.toISOString().slice(0, 16);
});
await page.click("#dSetFollow");
await settle(700);
const prof3 = await page.evaluate(() => document.getElementById("dTimeline")?.innerText || "");
t("Profile follow-up: history entry + queued WhatsApp in timeline", prof3.includes("Follow-up set for") && prof3.includes("WhatsApp"), prof3.slice(0, 200));
// Rakesh profile: seeded queued auto-reply visible in conversation
await gotoSeeded("/crm/?lead=shot-1", "agent");
const prof4 = await page.evaluate(() => document.getElementById("dTimeline")?.innerText || "");
t("Profile conversation: queued WhatsApp message shown honestly", prof4.includes("WhatsApp") && prof4.includes("Queued"), prof4.slice(0, 200));

// ---------- AGENT ----------
console.log("== Agent: clickables ==");
await gotoSeeded("/agent/", "agent");
await deadSweep("Agent", [".kpi", ".wd", ".qa-tile", ".st-row"]);
const agentHrefs = await page.evaluate(() => [...document.querySelectorAll("#summaryStrip .kpi-link")].map((a) => a.getAttribute("href")));
t("Agent KPI links → overdue/hot/calendar/crm", JSON.stringify(agentHrefs) === JSON.stringify(["/crm/?f=overdue", "/crm/?f=hot", "/calendar/", "/crm/"]), JSON.stringify(agentHrefs));
await clickSel("#recentActivity a");
await settle(900);
const prof5 = await page.evaluate(() => ({ open: document.getElementById("drawer")?.classList.contains("open"), url: location.href }));
t("Agent activity click → profile", prof5.open && prof5.url.includes("lead="), JSON.stringify(prof5));

// ---------- CALENDAR ----------
console.log("== Calendar: clickables ==");
await gotoSeeded("/calendar/", "agent");
await deadSweep("Calendar", [".kpi"]);
await clickSel('#visits a[href^="/crm/?lead="]');
await settle(900);
const prof6 = await page.evaluate(() => document.getElementById("drawer")?.classList.contains("open"));
t("Calendar visit click → client profile", prof6 === true);

// ---------- CONTACTS ----------
console.log("== Contacts: clickables ==");
await gotoSeeded("/contacts/", "agent");
await deadSweep("Contacts", [".kpi", ".contact-main"]);
await clickSel('.contact-row a[href^="/crm/?lead="]');
await settle(900);
const prof7 = await page.evaluate(() => document.getElementById("drawer")?.classList.contains("open"));
t("Contacts row click → client profile", prof7 === true);
await gotoSeeded("/contacts/", "agent");
await clickSel('a[href="/contacts/?tab=booked"]');
await settle(900);
const bookedRows = await page.evaluate(() => document.querySelectorAll("#contactList .contact-row").length);
t("Contacts KPI Booked → booked tab (1 row)", bookedRows === 1, `rows=${bookedRows}`);

// ---------- PHONE (393): tap targets on new links ----------
console.log("== Phone 393: tap targets ==");
await page.setViewport({ width: 393, height: 852, isMobile: true, hasTouch: true });
await gotoSeeded("/owner/", "owner");
const smallTaps = await page.evaluate(() => {
  const sels = [".fn-row", ".ring-legend .dl", ".donut-legend .dl", ".leak-line", ".af-row", ".agent-row-link"];
  const bad = [];
  for (const sel of sels) for (const el of document.querySelectorAll(sel)) {
    const h = el.getBoundingClientRect().height;
    if (h < 44) bad.push(`${sel}:${Math.round(h)}`);
  }
  return bad;
});
t("Phone: funnel/legend/leak/activity rows ≥44px", smallTaps.length === 0, smallTaps.slice(0, 5).join(","));

t("JS errors 0", errs.length === 0, errs.slice(0, 3).join(" | "));
await browser.close();
console.log(`\nClickables+Profile audit: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
