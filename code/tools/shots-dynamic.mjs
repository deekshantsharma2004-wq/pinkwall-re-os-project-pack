// Screenshots for dynamic-board round (test-browser seeded data only, never shipped)
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = "http://localhost:8821";
const OUT = new URL("../qc/dynamic-board/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 180000, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await page.evaluate(() => {
  localStorage.clear();
  localStorage.setItem("reos_role", "agent");
  const names = ["Rahul Sharma", "Priya Verma", "Amit Gupta", "Sneha Patel", "Vikram Singh", "Anita Desai", "Karan Mehta", "Divya Nair", "Rohit Kumar", "Meera Joshi", "Arjun Malhotra", "Kavita Rao"];
  const stages = ["New", "New", "Contacted", "Qualified", "Visit Booked", "New", "Contacted", "Qualified", "Visit Done", "New", "Contacted", "Booked"];
  const leads = names.map((name, i) => ({
    id: "shot-" + i, name, phone: "98111" + String(20000 + i),
    budget: ["₹40–50 Lakh", "₹50–75 Lakh", "₹75 Lakh–1 Cr"][i % 3], timeline: "1–3 months",
    property: ["Vedic Villa", "Swarn Nagari Vistar", "Vrindavan City", "Maharaja Themed Mansion"][i % 4],
    message: "", source: i % 3 ? "Website" : "Google",
    stage: stages[i], agentId: "ag-team",
    createdAt: new Date(Date.now() - (i * 7 + 2) * 3600000).toISOString(),
    callCount: i % 3, lastCallAt: i % 3 ? new Date(Date.now() - i * 3600000).toISOString() : null,
    visitAt: stages[i] === "Visit Booked" ? new Date(Date.now() + 86400000).toISOString() : null,
    visitStatus: stages[i] === "Visit Booked" ? "booked" : stages[i] === "Visit Done" ? "done" : "none",
    noShowCount: 0, replied: false, synced: false,
    events: [{ at: new Date(Date.now() - (i * 7 + 2) * 3600000).toISOString(), type: "enquiry", text: "Enquiry received from website" }],
  }));
  const state = { leads, agents: [{ id: "ag-team", name: "Pinkwall Sales Team", phone: "" }], simQueue: [], audit: [], toggles: {}, settings: { monthlySpend: 25000, projectPrices: {} }, connect: { supabaseUrl: "", supabaseKey: "" } };
  localStorage.setItem("reos_pilot_v1", JSON.stringify(state));
});
await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 900));
await page.screenshot({ path: OUT + "crm-board-1440.png" });
// Drag mid-state: dragging card + highlighted target column
await page.evaluate(() => {
  const card = document.querySelector(".lead-card");
  const col = document.querySelector('.col[data-stage="Qualified"]');
  card?.classList.add("dragging");
  col?.classList.add("drop-over");
});
await new Promise((r) => setTimeout(r, 300));
await page.screenshot({ path: OUT + "crm-drag-midstate-1440.png" });
await page.evaluate(() => {
  document.querySelector(".lead-card.dragging")?.classList.remove("dragging");
  document.querySelector(".col.drop-over")?.classList.remove("drop-over");
  document.getElementById("viewList")?.click();
});
await new Promise((r) => setTimeout(r, 500));
await page.screenshot({ path: OUT + "crm-list-1440.png" });
await page.evaluate(() => document.getElementById("viewBoard")?.click());
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.reload({ waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));
await page.screenshot({ path: OUT + "crm-board-390.png" });
await page.setViewport({ width: 1440, height: 900 });
await page.evaluate(() => localStorage.setItem("reos_role", "owner"));
await page.goto(`${BASE}/owner/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 900));
await page.screenshot({ path: OUT + "owner-1440.png", fullPage: true });
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.reload({ waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));
await page.screenshot({ path: OUT + "owner-390.png", fullPage: true });
await page.setViewport({ width: 1440, height: 900 });
await page.evaluate(() => localStorage.setItem("reos_role", "agent"));
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));
await page.screenshot({ path: OUT + "morning-1440.png", fullPage: true });
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.reload({ waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 700));
await page.screenshot({ path: OUT + "morning-390.png", fullPage: true });
await browser.close();
console.log("shots done ->", OUT);
