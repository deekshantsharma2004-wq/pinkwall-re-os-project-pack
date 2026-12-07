// RE OS Pilot — browser flow tests + own-eye screenshots (puppeteer-core).
// Start the preview server first:  (cd ../website && npx astro preview --port 8821 &)
// Then: node test-flow.mjs
import puppeteer from "puppeteer-core";
import { mkdirSync } from "node:fs";

const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = process.env.BASE || "http://localhost:8821";
const OUT = new URL("../qc/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

let pass = 0, fail = 0;
const t = (name, cond, extra = "") => { cond ? (pass++, console.log(`  PASS ${name}`)) : (fail++, console.log(`  FAIL ${name} ${extra}`)); };

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 180000, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
const jsErrors = [];
page.on("pageerror", (e) => jsErrors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") jsErrors.push(m.text()); });

// ---------- Flow 1: Enquiry → CRM ----------
console.log("== Flow 1: Customer enquiry → CRM ==");
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/project/vedic-villa/`, { waitUntil: "networkidle0" });
await page.waitForFunction(() => document.querySelector(".enquiry-form")?.dataset.ready === "1");
await page.type("#ef-name", "Flow Test Banda");
await page.type("#ef-phone", "9812345678");
await page.select("#ef-budget", "₹50–75 Lakh");
await page.select("#ef-timeline", "1–3 months");
await page.click("#ef-consent");
await page.click('.enquiry-form button[type="submit"]');
// Headless rAF polling can stall — use interval polling (100ms)
await page.waitForFunction(() => getComputedStyle(document.querySelector(".ef-done")).display !== "none", { timeout: 8000, polling: 100 }).catch(() => {});
const doneVisible = await page.evaluate(() => getComputedStyle(document.querySelector(".ef-done")).display !== "none");
t("Enquiry submit → Thank-you screen", doneVisible);

await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" });
await page.waitForFunction(() => document.body.innerText.includes("Flow Test Banda"), { timeout: 8000, polling: 100 }).catch(() => {});
const crmHasLead = await page.evaluate(() => document.body.innerText.includes("Flow Test Banda"));
t("Lead CRM board par dikhi", crmHasLead);

// Bad phone reject
await page.goto(`${BASE}/project/vedic-villa/`, { waitUntil: "networkidle0" });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: "networkidle0" });
await page.waitForFunction(() => document.querySelector(".enquiry-form")?.dataset.ready === "1");
await page.type("#ef-name", "Galat Number");
await page.type("#ef-phone", "12345");
await page.click("#ef-consent");
await page.click('.enquiry-form button[type="submit"]');
await new Promise((r) => setTimeout(r, 400));
const phoneErr = await page.evaluate(() => document.querySelector('[data-err="phone"]').classList.contains("on"));
t("Galat phone reject + error dikha", phoneErr);

// XSS attempt
await page.evaluate(() => { document.querySelector("#ef-name").value = ""; document.querySelector("#ef-phone").value = ""; });
await page.type("#ef-name", '<img src=x onerror="window.__xss=1">');
await page.type("#ef-phone", "9812345679");
await page.click('.enquiry-form button[type="submit"]');
await new Promise((r) => setTimeout(r, 500));
await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" });
const xssFired = await page.evaluate(() => !!window.__xss);
const xssEscaped = await page.evaluate(() => document.body.innerHTML.includes("&lt;img"));
t("XSS: script nahi chala", !xssFired);
t("XSS: naam escape hua", xssEscaped);

// ---------- Flow 2: Visit booking ----------
console.log("== Flow 2: Visit booking ==");
await page.goto(`${BASE}/book-visit/`, { waitUntil: "networkidle0" });
// Kal ki date chuno (aaj ke slots beet chuke ho sakte hain)
await page.evaluate(() => {
  const d = new Date(Date.now() + 86400000);
  const ist = new Date(d.getTime() + 5.5 * 3600000).toISOString().slice(0, 10);
  const el = document.getElementById("bk-date");
  el.value = ist;
  el.dispatchEvent(new Event("change", { bubbles: true }));
});
await new Promise((r) => setTimeout(r, 300));
await page.type("#bk-name", "Booking Banda");
await page.type("#bk-phone", "9812345680");
await page.click("#bk-consent");
const slotClicked = await page.evaluate(() => {
  const b = [...document.querySelectorAll(".slot")].find((x) => !x.disabled);
  if (b) { b.click(); return true; } return false;
});
t("Slot chuna gaya", slotClicked);
await page.click('#bookForm button[type="submit"]');
await new Promise((r) => setTimeout(r, 600));
const bookDone = await page.evaluate(() => getComputedStyle(document.getElementById("bookDone")).display !== "none");
t("Booking pakki screen", bookDone);
await page.goto(`${BASE}/calendar/`, { waitUntil: "networkidle0" });
const calHas = await page.evaluate(() => document.body.innerText.includes("Booking Banda"));
t("Visit calendar me dikhi", calHas);

// ---------- Flow 3: EMI ----------
console.log("== Flow 3: EMI ==");
await page.goto(`${BASE}/emi-calculator/`, { waitUntil: "networkidle0" });
const emiTxt = await page.evaluate(() => document.getElementById("emi-out").textContent);
t("EMI default ₹34,713", emiTxt.includes("34,713"), emiTxt);
await page.evaluate(() => { const n = document.getElementById("emi-amount-num"); n.value = ""; n.dispatchEvent(new Event("input", { bubbles: true })); });
await new Promise((r) => setTimeout(r, 300));
const emiEmpty = await page.evaluate(() => document.getElementById("emi-out").textContent);
t("EMI khali input par NaN/∞ nahi", !/NaN|∞|Infinity/.test(emiEmpty), emiEmpty);

// ---------- Flow 4: Toggle OFF ----------
console.log("== Flow 4: Toggle OFF behaviour ==");
await page.setViewport({ width: 1440, height: 900 });
await page.evaluate(() => localStorage.setItem("reos_role", "owner"));
await page.goto(`${BASE}/toggles/`, { waitUntil: "networkidle0" });
await page.waitForSelector('[data-toggle="crm"]', { timeout: 8000 });
await page.evaluate(() => document.querySelector('[data-toggle="crm"]').closest("label").click());
await new Promise((r) => setTimeout(r, 400));
await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" });
const offMsg = await page.evaluate(() => document.body.innerText.includes("CRM feature is currently OFF"));
t("Toggle OFF → dostana page (error nahi)", offMsg);
await page.goto(`${BASE}/toggles/`, { waitUntil: "networkidle0" });
await page.waitForSelector('[data-toggle="crm"]', { timeout: 8000 });
await page.evaluate(() => document.querySelector('[data-toggle="crm"]').closest("label").click());
await new Promise((r) => setTimeout(r, 300));
await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" });
const backOn = await page.evaluate(() => document.querySelectorAll(".lead-card").length > 0);
t("Toggle ON → board wapas", backOn);

// ---------- Flow 5: Morning list + Dashboard ----------
console.log("== Flow 5: Morning + Dashboard ==");
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
const morningOk = await page.evaluate(() => document.getElementById("morningList").innerText.includes("Call"));
t("Morning list me leads + Call button", morningOk);
await page.setViewport({ width: 1440, height: 900 });
await page.evaluate(() => localStorage.setItem("reos_role", "owner"));
await page.goto(`${BASE}/owner/`, { waitUntil: "networkidle0" });
const leakOk = await page.evaluate(() => /lead leak meter/i.test(document.body.innerText) && document.body.innerText.includes("estimated stuck"));
t("Dashboard Leak Meter dikha", leakOk);
const cpvOk = await page.evaluate(() => document.body.innerText.includes("Cost per Visit"));
t("Report me Cost per Visit", cpvOk);

// ---------- Flow 6: Production framing (koi demo/simulator shabd nahi) ----------
console.log("== Flow 6: Production framing ==");
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
const homeTxt = await page.evaluate(() => document.body.innerText);
t("Home par DEMO bar nahi", !/DEMO —|RE OS PILOT — DEMO/.test(homeTxt));
t("Home par 'Demo mode' nahi", !/Demo mode/i.test(homeTxt));
const heroMotion = await page.evaluate(() => !!document.querySelector(".hero .hero-img"));
t("Hero motion (kenburns class) hai", heroMotion);
const revealIn = await page.evaluate(() => {
  document.querySelector(".trust-grid")?.scrollIntoView();
  return new Promise((res) => setTimeout(() => res(document.querySelectorAll(".reveal.in").length > 0), 700));
});
t("Scroll-reveal chalta hai (.reveal.in)", revealIn === true);
await page.goto(`${BASE}/project/vedic-villa/`, { waitUntil: "networkidle0" });
const projTxt = await page.evaluate(() => document.body.innerText);
t("Project page par 'Demo mode' nahi", !/Demo mode/i.test(projTxt));
t("Project page Price on Request (invented price nahi)", projTxt.includes("Price on Request"));
await page.evaluate(() => localStorage.setItem("reos_role", "agent"));
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
const agentTxt = await page.evaluate(() => document.body.innerText);
t("Agent page par 'Simulator' shabd nahi", !/simulator/i.test(agentTxt));
t("Agent page par fake 'sent' tick nahi (✓✓ sim)", !/✓✓ \(sim\)/.test(agentTxt));
t("Agent page par TEST chip NAHI (founder order 5 Dec)", !/\bTEST\b/.test(agentTxt));
t("Agent page par 'Queued' status hai", agentTxt.includes("Queued"));
await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" });
const crmTxt = await page.evaluate(() => document.body.innerText);
t("CRM par 'Remove Test Data' NAHI (founder order 5 Dec)", !/Remove Test Data/.test(crmTxt) && !/\bTEST\b/.test(crmTxt));
t("CRM par SAMPLE chip nahi", !crmTxt.includes("SAMPLE"));
await page.evaluate(() => localStorage.setItem("reos_role", "owner"));
await page.goto(`${BASE}/connect/`, { waitUntil: "networkidle0" });
const connTxt = await page.evaluate(() => document.body.innerText);
t("Connect par 'Demo number' nahi", !/Demo number/i.test(connTxt));
t("Connect par WhatsApp number field hai", await page.evaluate(() => !!document.getElementById("waNum")));

// ---------- Flow 7: English conversion (Devanagari/Hinglish 0) + price override ----------
console.log("== Flow 7: English + price override ==");
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
const homeEn = await page.evaluate(() => document.body.innerText);
t("Home: Devanagari 0", !/[\u0900-\u097F]/.test(homeEn));
t("Home: 'View Projects' + 'Book a Visit' hero buttons", homeEn.includes("View Projects") && homeEn.includes("Book a Visit"));
t("Home: hero has no duplicate WhatsApp button (founder fix 5 Dec)", !homeEn.includes("Ask on WhatsApp"));
t("Home: Hinglish words nahi", !/\b(Dekho|Poochho|Nikaalo|Mahine|kist)\b/.test(homeEn));
await page.goto(`${BASE}/project/shyam-vatika/`, { waitUntil: "networkidle0" });
const shyamTxt = await page.evaluate(() => document.body.innerText);
t("Shyam Vatika tagline English", shyamTxt.includes("The home of your dreams is waiting for you.") && !/[\u0900-\u097F]/.test(shyamTxt));
// Price override: admin price set → har jagah dikhe; khaali → Price on Request
await page.evaluate(() => {
  const raw = localStorage.getItem("reos_pilot_v1");
  const st = raw ? JSON.parse(raw) : {};
  st.settings = { ...(st.settings || {}), projectPrices: { "vedic-villa": "₹45 Lakh onwards" } };
  localStorage.setItem("reos_pilot_v1", JSON.stringify(st));
});
await page.goto(`${BASE}/project/vedic-villa/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 300));
const pricedTxt = await page.evaluate(() => document.body.innerText);
t("Price override project page par", pricedTxt.includes("₹45 Lakh onwards"));
const noteHidden = await page.evaluate(() => document.querySelector('[data-price-note="vedic-villa"]').style.display === "none");
t("Price set hone par PoR note chhupa", noteHidden);
await page.goto(`${BASE}/projects/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 300));
const listTxt = await page.evaluate(() => document.body.innerText);
t("Price override listing card par", listTxt.includes("₹45 Lakh onwards") && listTxt.includes("Price on Request"));
await page.evaluate(() => localStorage.removeItem("reos_pilot_v1"));

// ---------- Flow 8: Honeypot (bot reject) + cookie notice ----------
console.log("== Flow 8: Honeypot + cookie notice ==");
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/project/vedic-villa/`, { waitUntil: "networkidle0" });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: "networkidle0" });
await page.waitForFunction(() => document.querySelector(".enquiry-form")?.dataset.ready === "1");
const hpPresent = await page.evaluate(() => !!document.querySelector('.enquiry-form input[name="company_website"]'));
t("Honeypot field enquiry form me hai", hpPresent);
// Baseline: ek invalid submit pehle (invalid submit koi lead nahi banata),
// taaki bot/human ka delta saaf naapa ja sake.
await page.type("#ef-name", "Baseline");
await page.type("#ef-phone", "12345");
await page.click('.enquiry-form button[type="submit"]');
await new Promise((r) => setTimeout(r, 400));
await page.evaluate(() => { document.querySelector("#ef-name").value = ""; document.querySelector("#ef-phone").value = ""; });
const leadsBefore = await page.evaluate(() => { const raw = localStorage.getItem("reos_pilot_v1"); return raw ? JSON.parse(raw).leads.length : 0; });
// Bot: fill every field incl. honeypot, submit
await page.type("#ef-name", "Bot Banda");
await page.type("#ef-phone", "9812345681");
await page.evaluate(() => { document.querySelector('.enquiry-form input[name="company_website"]').value = "http://spam.example"; });
await page.click("#ef-consent");
await page.click('.enquiry-form button[type="submit"]');
await new Promise((r) => setTimeout(r, 600));
const botDone = await page.evaluate(() => getComputedStyle(document.querySelector(".ef-done")).display !== "none");
t("Bot submit par success screen NAHI", !botDone);
const leadsAfterBot = await page.evaluate(() => { const raw = localStorage.getItem("reos_pilot_v1"); return raw ? JSON.parse(raw).leads.length : 0; });
// The real claim: the bot's own lead (phone 9812345681) must NOT exist after a honeypot submit.
const botLeadExists = await page.evaluate(() => { const raw = localStorage.getItem("reos_pilot_v1"); return raw ? JSON.parse(raw).leads.some((l) => l.phone === "9812345681") : false; });
t("Bot submit par lead NAHI bani", !botLeadExists, `before=${leadsBefore} after=${leadsAfterBot} botLead=${botLeadExists}`);
// Human: honeypot empty → normal flow
await page.evaluate(() => { document.querySelector('.enquiry-form input[name="company_website"]').value = ""; document.querySelector("#ef-name").value = ""; document.querySelector("#ef-phone").value = ""; });
await page.type("#ef-name", "Human Banda");
await page.type("#ef-phone", "9812345682");
await page.click('.enquiry-form button[type="submit"]');
await page.waitForFunction(() => getComputedStyle(document.querySelector(".ef-done")).display !== "none", { timeout: 8000, polling: 100 }).catch(() => {});
const humanDone = await page.evaluate(() => getComputedStyle(document.querySelector(".ef-done")).display !== "none");
t("Human submit (honeypot khaali) → Thank-you screen", humanDone);
const leadsAfterHuman = await page.evaluate(() => { const raw = localStorage.getItem("reos_pilot_v1"); return raw ? JSON.parse(raw).leads.length : 0; });
t("Human submit par lead bani", leadsAfterHuman === leadsAfterBot + 1, `afterBot=${leadsAfterBot} afterHuman=${leadsAfterHuman}`);
// Book-visit honeypot
await page.goto(`${BASE}/book-visit/`, { waitUntil: "networkidle0" });
const bkHp = await page.evaluate(() => !!document.querySelector('#bookForm input[name="company_website"]'));
t("Honeypot field book-visit form me hai", bkHp);
await page.evaluate(() => {
  const d = new Date(Date.now() + 86400000);
  const ist = new Date(d.getTime() + 5.5 * 3600000).toISOString().slice(0, 10);
  const el = document.getElementById("bk-date");
  el.value = ist;
  el.dispatchEvent(new Event("change", { bubbles: true }));
});
await new Promise((r) => setTimeout(r, 300));
await page.type("#bk-name", "Bot Booking");
await page.type("#bk-phone", "9812345683");
await page.evaluate(() => { document.querySelector('#bookForm input[name="company_website"]').value = "spam"; });
await page.click("#bk-consent");
await page.evaluate(() => { const b = [...document.querySelectorAll(".slot")].find((x) => !x.disabled); if (b) b.click(); });
await page.click('#bookForm button[type="submit"]');
await new Promise((r) => setTimeout(r, 600));
const bkBotDone = await page.evaluate(() => getComputedStyle(document.getElementById("bookDone")).display !== "none");
t("Bot booking par confirmation NAHI", !bkBotDone);
// Cookie notice: fresh visit shows it, OK dismisses + remembers
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await page.evaluate(() => localStorage.removeItem("reos_cookie_notice"));
await page.reload({ waitUntil: "networkidle0" });
const noteVisible = await page.evaluate(() => { const n = document.getElementById("cookieNote"); return !!n && getComputedStyle(n).display !== "none"; });
t("Cookie notice fresh visit par dikhta hai", noteVisible);
const noteBtnH = await page.evaluate(() => Math.round(document.getElementById("cookieOk").getBoundingClientRect().height));
t("Cookie OK button >= 44px", noteBtnH >= 44, `h=${noteBtnH}`);
await page.click("#cookieOk");
await new Promise((r) => setTimeout(r, 300));
const noteGone = await page.evaluate(() => !document.getElementById("cookieNote"));
t("OK dabane par notice gaya", noteGone);
await page.reload({ waitUntil: "networkidle0" });
const noteHiddenAfter = await page.evaluate(() => { const n = document.getElementById("cookieNote"); return !n || getComputedStyle(n).display === "none"; });
t("Reload par notice yaad rakha (nahi dikha)", noteHiddenAfter);
await page.evaluate(() => localStorage.removeItem("reos_cookie_notice"));

// ---------- Flow 9: Fresh visit — honest empty states (no seed/test data) ----------
console.log("== Flow 9: Fresh visit empty states ==");
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: "networkidle0" });
const crmEmpty = await page.evaluate(() => document.body.innerText.includes("No leads yet"));
t("Fresh CRM: 'No leads yet' empty state", crmEmpty);
const crmCards0 = await page.evaluate(() => document.querySelectorAll(".lead-card").length);
t("Fresh CRM: 0 lead cards (koi seed nahi)", crmCards0 === 0, `cards=${crmCards0}`);
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
const agentEmpty = await page.evaluate(() => document.getElementById("morningList").innerText.includes("No leads yet"));
t("Fresh Morning List: 'No leads yet' empty state", agentEmpty);
await page.evaluate(() => localStorage.setItem("reos_role", "owner"));
await page.goto(`${BASE}/owner/`, { waitUntil: "networkidle0" });
const ownerZero = await page.evaluate(() => {
  const nums = [...document.querySelectorAll(".kpi .num")].map((e) => e.textContent.trim());
  const main4 = nums.slice(0, 4);
  const money = nums.slice(4);
  // Main KPIs must be honest 0; money-control KPIs (Integrations round) must show
  // honest empty text ("—" / "Spend not entered"), never a fake number.
  return main4.length === 4 && main4.every((n) => n === "0") && money.every((n) => n === "—" || n === "Spend not entered");
});
t("Fresh Owner: saare KPI 0 (fake numbers nahi)", ownerZero);
await page.goto(`${BASE}/calendar/`, { waitUntil: "networkidle0" });
const calEmpty = await page.evaluate(() => document.body.innerText.includes("No visits booked yet"));
t("Fresh Calendar: 'No visits booked yet' empty state", calEmpty);

// ---------- Screenshots + overflow ----------
console.log("== Screenshots (own-eye QC) ==");
// Scroll through the whole page first so reveal content shows in screenshots, then back to top
async function scrollThrough(p) {
  await p.evaluate(async () => {
    // behavior:"instant" — overrides CSS scroll-behavior:smooth (else lower sections never enter the viewport)
    for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    await new Promise((r) => setTimeout(r, 300));
    window.scrollTo({ top: 0, behavior: "instant" });
    await new Promise((r) => setTimeout(r, 500));
  });
}
const shots = [
  ["home", "/"], ["projects", "/projects/"], ["project-vedic", "/project/vedic-villa/"],
  ["book-visit", "/book-visit/"], ["emi", "/emi-calculator/"], ["about", "/about/"], ["faq", "/faq/"],
  ["agent", "/agent/"], ["crm", "/crm/"], ["calendar", "/calendar/"], ["owner", "/owner/"],
  ["toggles", "/toggles/"], ["connect", "/connect/"], ["super-admin", "/super-admin/"],
];
await page.evaluate(() => localStorage.clear());
const ROLE_FOR = { agent: "agent", crm: "agent", calendar: "agent", owner: "owner", toggles: "owner", connect: "owner", "super-admin": "super" };
for (const [name, path] of shots) {
  await page.setViewport({ width: 1440, height: 900 });
  if (ROLE_FOR[name]) await page.evaluate((r) => localStorage.setItem("reos_role", r), ROLE_FOR[name]);
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0" });
  await scrollThrough(page);
  await page.screenshot({ path: `${OUT}${name}-desktop.png`, fullPage: true });
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await page.reload({ waitUntil: "networkidle0" });
  await scrollThrough(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await page.screenshot({ path: `${OUT}${name}-mobile.png`, fullPage: true });
  t(`Overflow 0: ${name} (mobile)`, overflow <= 0, `overflow=${overflow}px`);
}
t("JS errors 0", jsErrors.length === 0, jsErrors.slice(0, 3).join(" | "));

// ---------- Flow 10: Dynamic board (drag-drop, list view, bulk, keyboard) ----------
console.log("== Flow 10: Dynamic board ==");
await page.setViewport({ width: 1440, height: 900 });
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await page.evaluate(() => { localStorage.clear(); localStorage.setItem("reos_role", "agent"); });
// Seed two leads through the real enquiry flow (no fake store injection)
for (const [nm, ph] of [["Drag Test One", "9811100001"], ["Drag Test Two", "9811100002"]]) {
  await page.goto(`${BASE}/project/vedic-villa/`, { waitUntil: "networkidle0" });
  await page.waitForFunction(() => document.querySelector(".enquiry-form")?.dataset.ready === "1");
  await page.type("#ef-name", nm);
  await page.type("#ef-phone", ph);
  await page.click("#ef-consent");
  await page.click('.enquiry-form button[type="submit"]');
  await page.waitForFunction(() => getComputedStyle(document.querySelector(".ef-done")).display !== "none", { timeout: 8000, polling: 100 }).catch(() => {});
}
await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" });
await page.waitForFunction(() => document.body.innerText.includes("Drag Test One"), { timeout: 8000, polling: 100 }).catch(() => {});
const dragEnabled = await page.evaluate(() => document.querySelector(".lead-card")?.draggable === true && document.getElementById("board").classList.contains("dnd-on"));
t("Desktop: cards draggable (dnd-on)", dragEnabled);
// Simulate HTML5 drag: New -> Contacted via synthetic drag events with a shared DataTransfer
const dragResult = await page.evaluate(() => {
  const card = [...document.querySelectorAll(".lead-card")].find((c) => c.textContent.includes("Drag Test One"));
  const col = document.querySelector('.col[data-stage="Contacted"]');
  if (!card || !col) return "missing";
  const dt = new DataTransfer();
  card.dispatchEvent(new DragEvent("dragstart", { bubbles: true, dataTransfer: dt }));
  col.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer: dt }));
  col.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt }));
  card.dispatchEvent(new DragEvent("dragend", { bubbles: true, dataTransfer: dt }));
  return "done";
});
await new Promise((r) => setTimeout(r, 600));
const inContacted = await page.evaluate(() => {
  const col = document.querySelector('.col[data-stage="Contacted"]');
  return !!col && col.textContent.includes("Drag Test One");
});
t("Drag-drop: lead moved New → Contacted", dragResult === "done" && inContacted, `drag=${dragResult}`);
// Same-column drop = shake, no stage change
const sameCol = await page.evaluate(() => {
  const card = [...document.querySelectorAll(".lead-card")].find((c) => c.textContent.includes("Drag Test Two"));
  const col = document.querySelector('.col[data-stage="New"]');
  if (!card || !col) return "missing";
  const dt = new DataTransfer();
  card.dispatchEvent(new DragEvent("dragstart", { bubbles: true, dataTransfer: dt }));
  col.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt }));
  return card.classList.contains("shake") ? "shook" : "no-shake";
});
t("Same-column drop: gentle shake, no move", sameCol === "shook", sameCol);
// List view toggle
await page.click("#viewList");
await new Promise((r) => setTimeout(r, 400));
const listOk = await page.evaluate(() => {
  const lv = document.getElementById("listView");
  return getComputedStyle(lv).display !== "none" && lv.textContent.includes("Drag Test One") && document.getElementById("board").style.display === "none";
});
t("List view: rows show, board hidden", listOk);
// Bulk select + bulk move (in list view)
await page.evaluate(() => {
  const row = [...document.querySelectorAll(".list-row")].find((r) => r.textContent.includes("Drag Test Two"));
  row?.querySelector("[data-sel]")?.click();
});
await new Promise((r) => setTimeout(r, 300));
const bulkVisible = await page.evaluate(() => document.getElementById("bulkBar").classList.contains("on") && document.getElementById("bulkN").textContent.includes("1 selected"));
t("Bulk bar: appears on select", bulkVisible);
await page.select("#bulkStage", "Qualified");
await page.click("#bulkMove");
await new Promise((r) => setTimeout(r, 500));
await page.click("#viewBoard");
await new Promise((r) => setTimeout(r, 400));
const bulkMoved = await page.evaluate(() => {
  const col = document.querySelector('.col[data-stage="Qualified"]');
  return !!col && col.textContent.includes("Drag Test Two");
});
t("Bulk move: lead → Qualified", bulkMoved);
await page.click("#bulkClear").catch(() => {});
// Keyboard: "/" focuses search; arrows move between cards; Enter opens drawer
await page.keyboard.press("/");
const searchFocused = await page.evaluate(() => document.activeElement?.id === "search");
t("Keyboard: / focuses search", searchFocused);
await page.evaluate(() => document.querySelector(".lead-card")?.focus());
await page.keyboard.press("ArrowDown");
await page.keyboard.press("Enter");
await new Promise((r) => setTimeout(r, 400));
const drawerOpen = await page.evaluate(() => document.getElementById("drawer").classList.contains("open"));
t("Keyboard: arrows + Enter opens drawer", drawerOpen);
await page.keyboard.press("Escape");
await new Promise((r) => setTimeout(r, 300));
const drawerClosed = await page.evaluate(() => !document.getElementById("drawer").classList.contains("open"));
t("Keyboard: Escape closes drawer", drawerClosed);
// Mobile: drag must be OFF (touch safety), tap-to-move still works via drawer chips
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.reload({ waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 500));
const mobileNoDrag = await page.evaluate(() => ![...document.querySelectorAll(".lead-card")].some((c) => c.draggable));
t("Mobile: drag OFF (touch scroll safe)", mobileNoDrag);
// Owner Havenly patterns: greeting + charts + projects strip, honest numbers
await page.setViewport({ width: 1440, height: 900 });
await page.evaluate(() => localStorage.setItem("reos_role", "owner"));
await page.goto(`${BASE}/owner/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 600));
const ownerOk = await page.evaluate(() => {
  const txt = document.body.innerText;
  return /Good (morning|afternoon|evening)/.test(txt) && txt.includes("Enquiries per day") && txt.includes("Leads by source") && txt.includes("Our Projects") && txt.includes("Recent Activity") && !/\+12\.4%/.test(txt);
});
t("Owner: greeting + charts + projects + activity (no fake trend)", ownerOk);
// Agent: today's schedule + week strip
await page.evaluate(() => localStorage.setItem("reos_role", "agent"));
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 500));
const agentOk = await page.evaluate(() => document.body.innerText.includes("Today's Schedule") && document.querySelectorAll(".week-strip .wd").length === 7);
t("Agent: Today's Schedule + 7-day strip", agentOk);

// ---------- Flow 11: USE-IT round (favourites, compare, saved views, chart, gauge) ----------
console.log("== Flow 11: USE-IT round ==");
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/projects/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 500));
// Favourite toggle on a card
await page.evaluate(() => localStorage.removeItem("reos_favourites_v1"));
await page.reload({ waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 400));
await page.tap('[data-fav="vedic-villa"]');
await new Promise((r) => setTimeout(r, 300));
const favState = await page.evaluate(() => ({
  stored: JSON.parse(localStorage.getItem("reos_favourites_v1") || "[]"),
  pressed: document.querySelector('[data-fav="vedic-villa"]')?.getAttribute("aria-pressed"),
  count: document.getElementById("favCount")?.textContent,
  countShown: !document.getElementById("favCount")?.hidden,
}));
t("Favourite: tap saves + header count shows", favState.stored.includes("vedic-villa") && favState.pressed === "true" && favState.count === "1" && favState.countShown, JSON.stringify(favState));
// Saved page lists it, honest device note present
await page.goto(`${BASE}/saved/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 500));
const savedOk = await page.evaluate(() => {
  const grid = document.getElementById("savedGrid");
  return grid && grid.querySelectorAll(".pcard").length === 1 && document.body.innerText.includes("Vedic Villa") && document.body.innerText.includes("only on this device");
});
t("Saved page: 1 saved card + device-only note", savedOk);
// Unfavourite from saved page empties it
await page.tap('[data-fav="vedic-villa"]');
await new Promise((r) => setTimeout(r, 400));
const savedEmpty = await page.evaluate(() => document.getElementById("savedEmpty")?.style.display === "block");
t("Saved page: remove → honest empty state", savedEmpty);
// Compare: pick 2 on cards, bar appears, page shows honest price
await page.goto(`${BASE}/projects/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 400));
await page.evaluate(() => localStorage.removeItem("reos_compare_v1"));
await page.reload({ waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 400));
// Lenis eases programmatic scrolls — scroll the button into view and let it settle before tapping.
const tapSettled = async (sel) => {
  await page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: "center" }), sel);
  await new Promise((r) => setTimeout(r, 1100));
  await page.tap(sel);
};
await tapSettled('[data-compare="vedic-villa"]');
await new Promise((r) => setTimeout(r, 300));
await tapSettled('[data-compare="swarn-nagari-vistar"]');
await new Promise((r) => setTimeout(r, 300));
const barOk = await page.evaluate(() => {
  const bar = document.getElementById("compareBar");
  return bar && !bar.hidden && document.getElementById("compareBarGo")?.getAttribute("href")?.includes("vedic-villa");
});
t("Compare: 2 picks → bar with link", barOk);
await page.tap("#compareBarGo");
await new Promise((r) => setTimeout(r, 700));
const cmpOk = await page.evaluate(() => {
  const txt = document.body.innerText;
  return location.pathname === "/compare/" && txt.includes("Vedic Villa") && txt.includes("Swarn Nagari Vistar") && txt.includes("Price on Request") && !/₹\d/.test(txt);
});
t("Compare page: side-by-side, honest Price on Request, no invented ₹", cmpOk);
// 3rd pick OK, 4th blocked
await page.evaluate(() => { document.querySelector('[data-pick="pari-nature-farms"]')?.click(); });
await new Promise((r) => setTimeout(r, 300));
await page.evaluate(() => { document.querySelector('[data-pick="ganesh-vihar-vistar"]')?.click(); });
await new Promise((r) => setTimeout(r, 300));
const capOk = await page.evaluate(() => JSON.parse(localStorage.getItem("reos_compare_v1") || "[]").length === 3);
t("Compare: max 3 enforced", capOk);
// CRM saved views exist + filter works
await page.evaluate(() => localStorage.setItem("reos_role", "agent"));
await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 600));
const viewsOk = await page.evaluate(() => {
  const labels = [...document.querySelectorAll("[data-f]")].map((b) => b.textContent.trim());
  return labels.includes("Hot – No Call Yet") && labels.includes("Visits Today") && labels.includes("Overdue Calls");
});
t("CRM: saved views row present", viewsOk);
await page.evaluate(() => { document.querySelector('[data-f="hotnocall"]')?.click(); });
await new Promise((r) => setTimeout(r, 400));
const viewFilterOk = await page.evaluate(() => {
  const cards = [...document.querySelectorAll(".lead-card")];
  return cards.every((c) => c.textContent.includes("HOT")) && localStorage.getItem("reos_crm_savedview") === "hotnocall";
});
t("CRM: Hot–No Call view filters + persists", viewFilterOk);
await page.evaluate(() => { document.querySelector('[data-f="all"]')?.click(); });
// Owner: chart toggle + gauge honest states
await page.evaluate(() => localStorage.setItem("reos_role", "owner"));
await page.goto(`${BASE}/owner/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 700));
const ownerNew = await page.evaluate(() => {
  const txt = document.body.innerText;
  return txt.includes("Enquiries vs Visits") && txt.includes("Speed to Lead") && document.querySelectorAll(".ev-btn").length === 3;
});
t("Owner: Enquiries-vs-Visits + Speed card present", ownerNew);
await page.evaluate(() => { document.querySelector('[data-days="90"]')?.click(); });
await new Promise((r) => setTimeout(r, 400));
const chart90 = await page.evaluate(() => document.getElementById("evChart")?.innerText.includes("weekly bars"));
t("Owner: 90-day toggle → weekly bars", chart90);
const gaugeHonest = await page.evaluate(() => {
  const g = document.getElementById("speedGauge")?.innerText || "";
  return g.includes("No call data yet") || /%/.test(g) && g.includes("called within 1 hour");
});
t("Owner: speed gauge honest (empty or real %)", gaugeHonest);
// Agent: attention line + deadline banner consistency
await page.evaluate(() => localStorage.setItem("reos_role", "agent"));
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 600));
const agentAttn = await page.evaluate(() => {
  const sub = document.getElementById("greetSub")?.textContent || "";
  return /need|All caught up|No enquiries yet|pipeline is ready/.test(sub);
});
t("Agent: attention greeting line present", agentAttn);
// Lenis + Anime loaded on customer pages (Lenis is customer-only by design), no JS errors tracked globally
await page.goto(`${BASE}/projects/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 600));
const libsOk = await page.evaluate(() => ({
  anime: typeof window.anime?.animate === "function",
  lenis: typeof window.Lenis === "function",
}));
t("Libraries: Anime.js + Lenis self-hosted loaded (customer page)", libsOk.anime && libsOk.lenis, JSON.stringify(libsOk));

// ---------- Flow 12: Agent zero-state premium (hero, quick actions, guide, transition) ----------
console.log("== Flow 12: Agent zero-state premium ==");
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await page.evaluate(() => { localStorage.clear(); localStorage.setItem("reos_role", "agent"); });
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));
const zeroHero = await page.evaluate(() => {
  const hero = document.getElementById("agentHero");
  const dateTxt = document.getElementById("heroDate")?.textContent || "";
  const greet = document.getElementById("greetTitle")?.textContent || "";
  const sub = document.getElementById("greetSub")?.textContent || "";
  const setupTxt = document.getElementById("heroSetupText")?.textContent || "";
  const ringNum = document.getElementById("setupRingNum")?.textContent || "";
  const steps = document.getElementById("heroSetupSteps")?.innerText || "";
  const expectedDate = new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return { hasHero: !!hero, dateTxt, greet, sub, setupTxt, ringNum, steps, expectedDate };
});
t("Zero: hero card present", zeroHero.hasHero);
t("Zero: IST full date (computed, matches today IST)", zeroHero.dateTxt === zeroHero.expectedDate && /\d{4}/.test(zeroHero.dateTxt), `got "${zeroHero.dateTxt}" want "${zeroHero.expectedDate}"`);
t("Zero: greeting by IST", /Good (morning|afternoon|evening)/.test(zeroHero.greet), zeroHero.greet);
t("Zero: launch-ready attention line", zeroHero.sub.includes("Your pipeline is ready"), zeroHero.sub);
t("Zero: setup ring text 0 of 2 (fresh state)", zeroHero.setupTxt.includes("0 of 2 complete") && zeroHero.setupTxt.includes("2 pending") && zeroHero.ringNum === "0/2", `${zeroHero.setupTxt} | ${zeroHero.ringNum}`);
t("Zero: setup steps named with Pending", zeroHero.steps.includes("Database connection") && zeroHero.steps.includes("WhatsApp auto-send") && /pending/i.test(zeroHero.steps), zeroHero.steps.slice(0, 120));
const zeroTiles = await page.evaluate(() => {
  const tiles = [...document.querySelectorAll("#quickActions .qa-tile")];
  return tiles.map((el) => ({ tag: el.tagName, href: el.getAttribute("href") || "", label: el.textContent.trim().replace(/\s+/g, " ").slice(0, 60), h: Math.round(el.getBoundingClientRect().height), copy: el.hasAttribute("data-copy-site"), aria: el.getAttribute("aria-label") || "" }));
});
t("Zero: 6 quick tiles", zeroTiles.length === 6, `got ${zeroTiles.length}`);
t("Zero: tile routes correct", zeroTiles[0]?.href === "/crm/" && zeroTiles[1]?.href === "/calendar/" && zeroTiles[2]?.href === "/book-visit/" && zeroTiles[3]?.href === "/projects/" && zeroTiles[4]?.href === "/emi-calculator/", JSON.stringify(zeroTiles.map((x) => x.href)));
t("Zero: tiles >=44px tall", zeroTiles.every((x) => x.h >= 44), JSON.stringify(zeroTiles.map((x) => x.h)));
t("Zero: copy-link button exists (data-copy-site + aria)", zeroTiles[5]?.copy === true && zeroTiles[5]?.aria.includes("Copy website link"), JSON.stringify(zeroTiles[5]));
// Copy click: stub clipboard to prove the URL, toast must confirm (fallback toast also accepted).
await page.evaluate(() => {
  window.__copied = "";
  try {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (txt) => { window.__copied = txt; } }, configurable: true });
  } catch { /* fallback path will toast the URL instead */ }
});
await page.click("#copySiteBtn");
await new Promise((r) => setTimeout(r, 500));
const copyRes = await page.evaluate(() => ({ copied: window.__copied || "", toast: document.getElementById("toast")?.textContent || "" }));
t("Zero: copy-link click copies origin URL + toast", (copyRes.copied.endsWith("/") && copyRes.copied.startsWith("http")) || /Website link/.test(copyRes.toast), JSON.stringify(copyRes));
const zeroGuide = await page.evaluate(() => {
  const g = document.getElementById("firstGuide");
  const txt = g?.innerText || "";
  return { visible: !!g && !g.hidden && getComputedStyle(g).display !== "none", txt };
});
t("Zero: first-enquiry guide visible with 3 steps", zeroGuide.visible && zeroGuide.txt.includes("Share your website link") && zeroGuide.txt.includes("Enquiry lands here instantly") && zeroGuide.txt.includes("Call within 1 hour"), zeroGuide.txt.slice(0, 160));
const zeroSched = await page.evaluate(() => {
  const el = document.getElementById("todaySchedule");
  const cta = el?.querySelector('a[href="/book-visit/"]');
  return { hasCta: !!cta, txt: el?.innerText || "", ctaH: cta ? Math.round(cta.getBoundingClientRect().height) : 0 };
});
t("Zero: schedule premium empty + Book CTA", zeroSched.hasCta && zeroSched.txt.includes("No visits today") && zeroSched.ctaH >= 44, JSON.stringify(zeroSched));
const zeroKpi = await page.evaluate(() => {
  const nums = [...document.querySelectorAll("#summaryStrip .kpi .num")].map((e) => e.textContent.trim());
  const subs = [...document.querySelectorAll("#summaryStrip .kpi")].map((e) => e.innerText);
  return { nums, hotSub: subs[1] || "" };
});
t("Zero: KPI real zeros + guiding hot sub", zeroKpi.nums.length === 4 && zeroKpi.nums.every((n) => n === "0") && zeroKpi.hotSub.includes("first enquiry will appear here"), JSON.stringify(zeroKpi));
// Setup ring follows real state: connect database (publishable key) → 1 of 2.
await page.evaluate(() => {
  const raw = localStorage.getItem("reos_pilot_v1");
  const st = raw ? JSON.parse(raw) : {};
  st.connect = { supabaseUrl: "https://testproj.supabase.co", supabaseKey: "sb_publishable_testkey123" };
  localStorage.setItem("reos_pilot_v1", JSON.stringify(st));
});
await page.reload({ waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 700));
const setupOne = await page.evaluate(() => ({
  hero: document.getElementById("heroSetupText")?.textContent || "",
  ring: document.getElementById("setupRingNum")?.textContent || "",
  pill: document.querySelector(".setup-text")?.textContent || "",
}));
t("Setup: database connected → hero 1 of 2 + pill agrees (1 pending)", setupOne.hero.includes("1 of 2 complete") && setupOne.ring === "1/2" && setupOne.pill.includes("1 step pending"), JSON.stringify(setupOne));
await page.evaluate(() => { localStorage.clear(); localStorage.setItem("reos_role", "agent"); });
// Zero → first enquiry transition (real enquiry flow, no store injection)
await page.goto(`${BASE}/project/vedic-villa/`, { waitUntil: "networkidle0" });
await page.waitForFunction(() => document.querySelector(".enquiry-form")?.dataset.ready === "1");
await page.type("#ef-name", "First Enquiry Banda");
await page.type("#ef-phone", "9811100099");
await page.select("#ef-budget", "₹50–75 Lakh");
await page.select("#ef-timeline", "1–3 months");
await page.click("#ef-consent");
await page.click('.enquiry-form button[type="submit"]');
await page.waitForFunction(() => getComputedStyle(document.querySelector(".ef-done")).display !== "none", { timeout: 8000, polling: 100 }).catch(() => {});
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));
const afterFirst = await page.evaluate(() => {
  const g = document.getElementById("firstGuide");
  return {
    guideHidden: !!g && (g.hidden || getComputedStyle(g).display === "none"),
    sub: document.getElementById("greetSub")?.textContent || "",
    listHas: document.getElementById("morningList")?.innerText.includes("First Enquiry Banda"),
    banner: document.getElementById("deadlineBanner")?.innerHTML || "",
    hero: !!document.getElementById("agentHero"),
  };
});
t("Transition: guide hidden after first enquiry", afterFirst.guideHidden);
t("Transition: ranked list shows the enquiry + Call", afterFirst.listHas);
t("Transition: hero + attention line intact (no zero line)", afterFirst.hero && !afterFirst.sub.includes("pipeline is ready"), afterFirst.sub);
t("Transition: no deadline banner for fresh lead (not overdue)", afterFirst.banner === "", afterFirst.banner.slice(0, 80));
await page.evaluate(() => { localStorage.clear(); localStorage.setItem("reos_role", "agent"); });

// ---------- Flow 13: Admin V3 workspace (drawer, dock, search, bell, detail, tabs) ----------
console.log("== Flow 13: Admin V3 workspace ==");
const F13H = 3600000, f13now = Date.now();
const f13State = (() => {
  const mk = (id, name, phone, hoursAgo, extra) => {
    const created = new Date(f13now - hoursAgo * F13H).toISOString();
    return {
      id, name, phone, budget: extra.budget ?? "₹50–75 Lakh", timeline: extra.timeline ?? "1–3 months",
      property: extra.property ?? "vedic-villa", message: "", source: extra.source ?? "Website",
      stage: extra.stage ?? "New", agentId: "ag-team", createdAt: created,
      callCount: extra.callCount ?? 0, lastCallAt: extra.lastCallAt, replied: !!extra.replied, brochureSeen: false,
      visitAt: extra.visitAt, visitStatus: extra.visitStatus, noShowCount: 0, dripPaused: false, dripStep: 0,
      events: extra.events ?? [{ at: created, type: "created", text: "Enquiry received (Website)" }],
    };
  };
  const leads = [
    mk("f13-overdue", "Flow Overdue", "9811100101", 30, { budget: "₹75 Lakh – 1 Cr" }),
    mk("f13-hot", "Flow Hot", "9811100102", 2, { budget: "₹75 Lakh – 1 Cr", callCount: 1, lastCallAt: new Date(f13now - 1 * F13H).toISOString(), replied: true, stage: "Contacted",
      events: [{ at: new Date(f13now - 2 * F13H).toISOString(), type: "created", text: "Enquiry received (Website)" }, { at: new Date(f13now - 1 * F13H).toISOString(), type: "call", text: "Agent made a call (logged)" }] }),
    // visitAt = end of TODAY (IST) so the seed is "today" at any run hour
    // (now+2h crossed midnight when the suite ran after 22:00 IST — 6 Dec 2026).
    mk("f13-visit", "Flow Visit", "9811100103", 3, { stage: "Visit Booked", visitAt: (() => { const d = new Date(f13now + 5.5 * F13H); d.setUTCHours(23, 59, 0, 0); return new Date(d.getTime() - 5.5 * F13H).toISOString(); })(), visitStatus: "booked" }),
    mk("f13-cold", "Flow Cold", "9811100104", 1, { budget: "", timeline: "6+ months", source: "Portal-99acres", property: "shyam-vatika" }),
  ];
  return {
    leads,
    agents: [{ id: "ag-team", name: "Pinkwall Sales Team", phone: "" }],
    simQueue: [
      { id: "f13-m1", leadId: "f13-overdue", kind: "auto-reply", text: "Hello, welcome to Pinkwall Group.", scheduledFor: new Date(f13now).toISOString(), status: "queued", createdAt: new Date(f13now).toISOString() },
      { id: "f13-m2", leadId: "f13-hot", kind: "drip", text: "Sharing the property details.", scheduledFor: new Date(f13now).toISOString(), status: "queued", createdAt: new Date(f13now).toISOString() },
    ],
    toggles: {}, audit: [],
    settings: { monthlySpend: 25000, projectPrices: {} },
    connect: { supabaseUrl: "", supabaseKey: "" },
  };
})();
// Zero state under new shell: detail empty + tabs zero + hero intact
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await page.evaluate(() => { localStorage.clear(); localStorage.setItem("reos_role", "agent"); });
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));
const f13zero = await page.evaluate(() => ({
  bottomBar: !!document.querySelector(".app-bottomnav"),
  detail: document.getElementById("leadDetail")?.innerText || "",
  tabCnts: [...document.querySelectorAll("[data-tab-cnt]")].map((e) => e.textContent),
  hero: !!document.getElementById("agentHero"),
  guide: !document.getElementById("firstGuide")?.hidden,
}));
t("V3 zero: bottom bar gone", !f13zero.bottomBar);
t("V3 zero: detail honest empty (Select a lead)", f13zero.detail.includes("Select a lead"), f13zero.detail.slice(0, 80));
t("V3 zero: tab counts all 0", f13zero.tabCnts.every((c) => c === "0"), JSON.stringify(f13zero.tabCnts));
t("V3 zero: hero + guide still premium", f13zero.hero && f13zero.guide);
// Drawer (phone): open/close/nav/role/feature
await page.tap("#menuBtn").catch(async () => { await page.evaluate(() => document.getElementById("menuBtn")?.click()); });
await new Promise((r) => setTimeout(r, 450));
const f13drawer = await page.evaluate(() => {
  const vis = (k) => { const a = document.querySelector(`.app-drawer [data-nav="${k}"]`); return !!a && getComputedStyle(a).display !== "none"; };
  return {
    open: document.getElementById("appDrawer")?.classList.contains("open"),
    expanded: document.getElementById("menuBtn")?.getAttribute("aria-expanded"),
    locked: document.body.classList.contains("drawer-open"),
    daily: ["agent", "crm", "calendar", "queue"].every(vis),
    ownerHidden: !vis("owner") && !vis("super"),
  };
});
t("V3 drawer: opens + expanded + scroll-lock", f13drawer.open && f13drawer.expanded === "true" && f13drawer.locked, JSON.stringify(f13drawer));
t("V3 drawer (Agent): Daily Work visible, Owner/Super hidden", f13drawer.daily && f13drawer.ownerHidden);
await page.evaluate(() => document.querySelector('.app-drawer [data-nav="crm"]')?.click());
await new Promise((r) => setTimeout(r, 700));
t("V3 drawer: nav to CRM", page.url().includes("/crm/"), page.url());
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 600));
await page.evaluate(() => document.getElementById("menuBtn")?.click());
await new Promise((r) => setTimeout(r, 400));
await page.keyboard.press("Escape");
await new Promise((r) => setTimeout(r, 400));
const f13esc = await page.evaluate(() => ({
  closed: !document.getElementById("appDrawer")?.classList.contains("open"),
  unlocked: !document.body.classList.contains("drawer-open"),
  focus: document.activeElement?.id || "",
}));
t("V3 drawer: Esc closes + focus returns", f13esc.closed && f13esc.unlocked && f13esc.focus === "menuBtn", JSON.stringify(f13esc));
await page.evaluate(() => document.getElementById("menuBtn")?.click());
await new Promise((r) => setTimeout(r, 400));
await page.evaluate(() => document.getElementById("appDrawerBack")?.click());
await new Promise((r) => setTimeout(r, 400));
t("V3 drawer: backdrop closes", await page.evaluate(() => !document.getElementById("appDrawer")?.classList.contains("open")));
// Feature OFF hides nav in drawer too
await page.evaluate(() => {
  const raw = localStorage.getItem("reos_pilot_v1");
  const st = raw ? JSON.parse(raw) : {};
  st.toggles = { ...(st.toggles || {}), crm: false };
  localStorage.setItem("reos_pilot_v1", JSON.stringify(st));
});
await page.reload({ waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 600));
await page.evaluate(() => document.getElementById("menuBtn")?.click());
await new Promise((r) => setTimeout(r, 400));
const f13featOff = await page.evaluate(() => {
  const a = document.querySelector('.app-drawer [data-nav="crm"]');
  return !!a && getComputedStyle(a).display === "none";
});
t("V3 drawer: feature OFF hides CRM link", f13featOff);
await page.keyboard.press("Escape");
await page.evaluate(() => { localStorage.clear(); localStorage.setItem("reos_role", "agent"); });
// Dock collapse (laptop) + persistence + overflow widths
await page.setViewport({ width: 1440, height: 900 });
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 700));
await page.evaluate(() => document.getElementById("dockToggle")?.click());
await new Promise((r) => setTimeout(r, 500));
const f13dock = await page.evaluate(() => {
  const side = document.querySelector(".app-side");
  const navA = document.querySelector(".app-side a.nav");
  return {
    collapsed: document.documentElement.dataset.dock === "collapsed",
    stored: localStorage.getItem("reos_dock_collapsed"),
    sideW: Math.round(side?.getBoundingClientRect().width || 0),
    navH: Math.round(navA?.getBoundingClientRect().height || 0),
    labHidden: getComputedStyle(document.querySelector(".app-side a.nav .nav-lab")).display === "none",
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
});
t("V3 dock: collapses to slim rail, icons >=44, no overflow", f13dock.collapsed && f13dock.stored === "1" && f13dock.sideW <= 84 && f13dock.navH >= 44 && f13dock.labHidden && f13dock.overflow <= 0, JSON.stringify(f13dock));
await page.reload({ waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 600));
t("V3 dock: collapsed persists after reload", await page.evaluate(() => document.documentElement.dataset.dock === "collapsed"));
await page.evaluate(() => document.getElementById("dockToggle")?.click());
await new Promise((r) => setTimeout(r, 500));
t("V3 dock: expands again + stored 0", await page.evaluate(() => document.documentElement.dataset.dock !== "collapsed" && localStorage.getItem("reos_dock_collapsed") === "0"));
for (const w of [1024, 1280, 1440]) {
  await page.setViewport({ width: w, height: 900 });
  await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 500));
  const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  t(`V3 dock: no overflow at ${w} (Agent)`, ov <= 0, `ov=${ov}`);
}
await page.setViewport({ width: 1440, height: 900 });
await page.keyboard.down("Control");
await page.keyboard.press("k");
await page.keyboard.up("Control");
await new Promise((r) => setTimeout(r, 300));
t("V3 sidebar: Ctrl+K opens palette + focuses palette input", await page.evaluate(() => document.getElementById("palette")?.classList.contains("open") && document.activeElement?.id === "paletteInput"));
await page.keyboard.press("Escape");
await new Promise((r) => setTimeout(r, 350));
// Seeded workspace: bell, detail, tabs, search
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await page.evaluate((st) => { localStorage.setItem("reos_pilot_v1", JSON.stringify(st)); localStorage.setItem("reos_role", "agent"); }, f13State);
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 900));
const f13bell = await page.evaluate(() => ({
  badge: document.getElementById("bellBadge")?.textContent || "",
  hidden: document.getElementById("bellBadge")?.hidden,
  label: document.getElementById("bellBtn")?.getAttribute("aria-label") || "",
}));
t("V3 bell: badge = overdue(1) + queued(2) = 3", f13bell.badge === "3" && f13bell.hidden === false && f13bell.label.includes("3 pending"), JSON.stringify(f13bell));
const f13detail0 = await page.evaluate(() => document.getElementById("leadDetail")?.innerText || "");
t("V3 detail: defaults to first priority (overdue) lead", f13detail0.includes("Flow Overdue") && f13detail0.includes("Next:"), f13detail0.slice(0, 120));
const f13links = await page.evaluate(() => {
  const d = document.getElementById("leadDetail");
  return {
    call: d?.querySelector('a[href^="tel:"]')?.getAttribute("href") || "",
    wa: d?.querySelector('a[href*="wa.me"]')?.getAttribute("href") || "",
    file: d?.querySelector('a[href^="/crm/?lead="]')?.getAttribute("href") || "",
    repliedBtn: !!d?.querySelector("[data-detail-replied]"),
  };
});
t("V3 detail: Call tel: + WhatsApp wa.me + Open full file", f13links.call === "tel:+919811100101" && f13links.wa.includes("wa.me/919251220418") && f13links.file === "/crm/?lead=f13-overdue" && f13links.repliedBtn, JSON.stringify(f13links));
// Mark Replied from panel
await page.evaluate(() => document.querySelector("[data-detail-replied]")?.click());
await new Promise((r) => setTimeout(r, 700));
const f13replied = await page.evaluate(() => ({
  detail: document.getElementById("leadDetail")?.innerText || "",
  list: document.getElementById("morningList")?.innerText || "",
}));
t("V3 detail: Mark Replied from panel sticks", f13replied.detail.includes("Replied") && f13replied.list.includes("Replied"), f13replied.detail.slice(0, 100));
// Row select (click) + keyboard select
await page.evaluate(() => document.querySelector('[data-select="f13-hot"]')?.click());
await new Promise((r) => setTimeout(r, 400));
const f13sel = await page.evaluate(() => ({
  detail: document.getElementById("leadDetail")?.innerText || "",
  selected: document.querySelector('[data-select="f13-hot"]')?.classList.contains("selected"),
}));
t("V3 detail: row click selects + fills panel", f13sel.detail.includes("Flow Hot") && f13sel.selected, f13sel.detail.slice(0, 100));
await page.evaluate(() => document.querySelector('[data-select="f13-cold"]')?.focus());
await page.keyboard.press("Enter");
await new Promise((r) => setTimeout(r, 400));
t("V3 detail: Enter key selects row", await page.evaluate(() => (document.getElementById("leadDetail")?.innerText || "").includes("Flow Cold")));
// Schedule row select
await page.evaluate(() => document.querySelector('#todaySchedule [data-select="f13-visit"]')?.click());
await new Promise((r) => setTimeout(r, 400));
t("V3 detail: schedule row click selects", await page.evaluate(() => (document.getElementById("leadDetail")?.innerText || "").includes("Flow Visit")));
// Tabs filter + counts
const f13counts = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-tab-cnt]")].map((e) => [e.dataset.tabCnt, e.textContent])));
// Hot = 3: Flow Hot (100) + Flow Visit (stage rule) + Flow Overdue (65 + 15 reply boost from the Mark-Replied test above = 80).
t("V3 tabs: real counts (4/1/3/1)", f13counts.priority === "4" && f13counts.overdue === "1" && f13counts.hot === "3" && f13counts.visits === "1", JSON.stringify(f13counts));
await page.evaluate(() => document.querySelector('[data-tab="overdue"]')?.click());
await new Promise((r) => setTimeout(r, 400));
const f13tabOverdue = await page.evaluate(() => document.getElementById("morningList")?.innerText || "");
t("V3 tabs: Overdue shows only overdue lead", f13tabOverdue.includes("Flow Overdue") && !f13tabOverdue.includes("Flow Cold"), f13tabOverdue.slice(0, 120));
await page.evaluate(() => document.querySelector('[data-tab="visits"]')?.click());
await new Promise((r) => setTimeout(r, 400));
const f13tabVisits = await page.evaluate(() => document.getElementById("morningList")?.innerText || "");
t("V3 tabs: Visits Today shows only today's visit", f13tabVisits.includes("Flow Visit") && !f13tabVisits.includes("Flow Hot"), f13tabVisits.slice(0, 120));
await page.evaluate(() => document.querySelector('[data-tab="priority"]')?.click());
// Topbar search -> ⌘K palette (founder addendum 6 Dec 2026): palette lists the
// matching lead, Enter opens the ONE client profile.
await page.evaluate(() => { const i = document.getElementById("topSearch"); i.value = "Hot"; i.form?.requestSubmit(); });
await new Promise((r) => setTimeout(r, 600));
const f13search = await page.evaluate(() => ({
  open: document.getElementById("palette")?.classList.contains("open"),
  list: document.getElementById("paletteList")?.innerText || "",
}));
t("Palette: topbar search opens palette with matching lead only", f13search.open && f13search.list.includes("Flow Hot") && !f13search.list.includes("Flow Cold"), f13search.list.slice(0, 160));
await page.keyboard.press("Enter");
await new Promise((r) => setTimeout(r, 900));
const f13search2 = await page.evaluate(() => ({ url: location.pathname + location.search, drawer: document.getElementById("drawer")?.classList.contains("open"), name: document.getElementById("dName")?.textContent || "" }));
t("Palette: Enter opens the client profile", f13search2.url.includes("/crm/") && f13search2.url.includes("lead=") && f13search2.drawer && f13search2.name.includes("Flow Hot"), JSON.stringify(f13search2));
// Bell click -> queue anchor
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 600));
await page.evaluate(() => document.getElementById("bellBtn")?.click());
await new Promise((r) => setTimeout(r, 500));
t("V3 bell: click lands on queue anchor", await page.evaluate(() => location.hash === "#queue" && !!document.getElementById("queue")));
// Zero -> first enquiry: guide hides, detail default fills (seeded single lead)
await page.evaluate((st) => { localStorage.setItem("reos_pilot_v1", JSON.stringify(st)); localStorage.setItem("reos_role", "agent"); }, { ...f13State, leads: [f13State.leads[1]], simQueue: [] });
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));
const f13trans = await page.evaluate(() => ({
  guideHidden: !!document.getElementById("firstGuide")?.hidden,
  detail: document.getElementById("leadDetail")?.innerText || "",
}));
t("V3 transition: guide hides + detail defaults to the lead", f13trans.guideHidden && f13trans.detail.includes("Flow Hot"), f13trans.detail.slice(0, 80));
await page.evaluate(() => { localStorage.clear(); localStorage.setItem("reos_role", "agent"); });

await browser.close();
console.log(`\nFlow tests: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
