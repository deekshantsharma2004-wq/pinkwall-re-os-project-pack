// Extra evidence shots: profile viewport + scrolled drawer (View-as visible)
import puppeteer from "puppeteer-core";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = "http://localhost:8821";
const OUT = new URL("../qc/v64-round/", import.meta.url).pathname;
const H = 3600000, now = Date.now();
const mk = (i, over) => { const c = new Date(now - over.hoursAgo * H).toISOString(); return { id: `shot-${i}`, name: over.name, phone: over.phone, budget: over.budget || "₹50–75 Lakh", timeline: "1–3 months", property: over.property || "vedic-villa", message: "", source: over.source || "Website", stage: over.stage || "New", agentId: "ag-team", createdAt: c, callCount: over.callCount || 0, lastCallAt: over.lastCallAt, replied: false, brochureSeen: false, visitAt: over.visitAt, visitStatus: over.visitStatus, noShowCount: 0, dripPaused: false, dripStep: 0, events: over.events || [{ at: c, type: "created", text: "Enquiry received (Website)" }] }; };
const st = { leads: [mk(2, { name: "Priya Verma", phone: "9812345671", hoursAgo: 5, stage: "Visit Booked", visitAt: new Date(now + 2 * H).toISOString(), visitStatus: "booked", callCount: 1, lastCallAt: new Date(now - 4 * H).toISOString(), events: [{ at: new Date(now - 5 * H).toISOString(), type: "created", text: "Enquiry received (Website)" }, { at: new Date(now - 4 * H).toISOString(), type: "call", text: "Agent made a call (logged)" }, { at: new Date(now - 3 * H).toISOString(), type: "visit", text: "Visit booked" }] })], agents: [{ id: "ag-team", name: "Pinkwall Sales Team", phone: "" }], simQueue: [{ id: "msg-1", leadId: "shot-2", kind: "visit-reminder", text: "Hello Priya, your site visit is confirmed.", scheduledFor: new Date(now).toISOString(), status: "queued", createdAt: new Date(now).toISOString() }], toggles: {}, audit: [], settings: { monthlySpend: 25000, projectPrices: {} }, connect: { supabaseUrl: "", supabaseKey: "" } };
const b = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu"] });
const p = await b.newPage();
await p.setViewport({ width: 393, height: 852, isMobile: true, hasTouch: true });
await p.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await p.evaluate((s) => { localStorage.setItem("reos_pilot_v1", JSON.stringify(s)); localStorage.setItem("reos_role", "agent"); }, st);
await p.goto(`${BASE}/crm/?lead=shot-2`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 1000));
await p.screenshot({ path: OUT + "after-profile-viewport-393.png" });
// scroll drawer body to timeline
await p.evaluate(() => { const d = document.getElementById("drawer"); if (d) d.scrollTop = d.scrollHeight; });
await new Promise((r) => setTimeout(r, 500));
await p.screenshot({ path: OUT + "after-profile-timeline-393.png" });
// drawer scrolled to View-as
await p.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));
await p.evaluate(() => document.getElementById("menuBtn")?.click());
await new Promise((r) => setTimeout(r, 600));
await p.evaluate(() => { const d = document.querySelector(".app-drawer"); if (d) d.scrollTop = d.scrollHeight; });
await new Promise((r) => setTimeout(r, 400));
await p.screenshot({ path: OUT + "after-drawer-viewas-393.png" });
await b.close();
console.log("extra shots done");
