// INDEPENDENT USER-TEST — RE OS Pilot. Checker, not builder. Report only, no fixes.
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync } from "node:fs";

const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = "http://localhost:8831";
const OUT = "/home/hatch/workspace/instagram-edit-DgLErqDAg1V/re-os-pilot/qc/user-test";
mkdirSync(OUT, { recursive: true });

const results = []; // {area, item, status: PASS|FAIL|WARN, detail, shot}
const R = (area, item, ok, detail = "", shot = "") => {
  results.push({ area, item, status: ok === true ? "PASS" : ok === "WARN" ? "WARN" : "FAIL", detail, shot });
  console.log(`${ok === true ? "PASS" : ok === "WARN" ? "WARN" : "FAIL"} [${area}] ${item} ${detail ? "— " + detail : ""}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PROJECTS = ["vedic-villa", "swarn-nagari-vistar", "maharaja-themed-mansion", "pari-nature-farms", "vrindavan-city", "ganesh-vihar-vistar", "shyam-vatika"];
const PAGES = ["/", "/projects/", ...PROJECTS.map((p) => `/project/${p}/`), "/book-visit/", "/emi-calculator/", "/about/", "/faq/", "/privacy/", "/terms/", "/agent/", "/crm/", "/calendar/", "/owner/", "/toggles/", "/connect/", "/super-admin/", "/nonexistent-page-xyz/"];
const ROLE_FOR = (p) => p.startsWith("/agent") || p.startsWith("/crm") || p.startsWith("/calendar") ? "agent"
  : p.startsWith("/owner") || p.startsWith("/toggles") || p.startsWith("/connect") ? "owner"
  : p.startsWith("/super-admin") ? "super" : null;

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu"] });

async function newPage(vp, role) {
  const page = await browser.newPage();
  page.__errs = []; page.__con = []; page.__failed = [];
  page.on("pageerror", (e) => page.__errs.push(String(e).slice(0, 300)));
  page.on("console", (m) => { if (m.type() === "error") page.__con.push(m.text().slice(0, 300)); });
  page.on("requestfailed", (r) => page.__failed.push(`${r.url().slice(0, 100)} ${r.failure()?.errorText}`));
  page.on("response", (r) => { if (r.status() >= 400) page.__failed.push(`HTTP ${r.status()} ${r.url().slice(0, 100)}`); });
  page.on("dialog", async (d) => { page.__dialog = d.message(); await d.accept().catch(() => {}); });
  await page.setViewport(vp);
  if (role) await page.evaluateOnNewDocument((r) => { try { localStorage.setItem("reos_role", r); } catch {} }, role);
  return page;
}
const MOBILE = { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const DESKTOP = { width: 1440, height: 900 };
const slug = (s) => s.replace(/[^a-z0-9]+/gi, "-").slice(0, 60);

// ============ PART 1: EVERY PAGE — links, buttons, images, overflow, errors (mobile + desktop) ============
for (const [vpName, vp] of [["mobile-390", MOBILE], ["desktop-1440", DESKTOP]]) {
  for (const path of PAGES) {
    const page = await newPage(vp, ROLE_FOR(path));
    try {
      const resp = await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0", timeout: 30000 });
      await sleep(500);
      const status = resp?.status();
      // scroll to trigger lazy loads
      await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
        window.scrollTo(0, 0); await new Promise((r) => setTimeout(r, 300));
      });
      const inv = await page.evaluate(() => {
        const links = [...document.querySelectorAll("a")].map((a) => ({ text: (a.innerText || a.getAttribute("aria-label") || a.querySelector("img")?.alt || "").trim().slice(0, 40), href: a.getAttribute("href") }));
        const buttons = [...document.querySelectorAll("button")].map((b) => { const r = b.getBoundingClientRect(); return { text: (b.innerText || b.getAttribute("aria-label") || "").trim().slice(0, 40), type: b.getAttribute("type") || "", id: b.id, cls: b.className, inForm: !!b.closest("form"), visible: r.width > 0 && r.height > 0 && getComputedStyle(b).display !== "none" && getComputedStyle(b).visibility !== "hidden", disabled: b.disabled, w: Math.round(r.width), h: Math.round(r.height) }; });
        const imgs = [...document.querySelectorAll("img")].map((i) => ({ src: (i.getAttribute("src") || "").slice(0, 70), ok: i.complete && i.naturalWidth > 0 }));
        const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        return { links, buttons, imgs, overflow, title: document.title };
      });
      const area = `${vpName} ${path}`;
      R(area, `Page loads (HTTP ${status})`, status === 200 || (path.includes("nonexistent") && status === 404), `title="${inv.title}"`);
      const dead = inv.links.filter((l) => !l.href || l.href === "#" || l.href.startsWith("javascript:"));
      R(area, `Links: ${inv.links.length} total, 0 dead`, dead.length === 0, dead.length ? JSON.stringify(dead) : "");
      const ext = inv.links.filter((l) => l.href && (l.href.startsWith("http") || l.href.startsWith("tel:") || l.href.startsWith("mailto:")));
      const badExt = ext.filter((l) => l.href.startsWith("http") && !l.href.includes("wa.me") && !l.href.includes("re-os-pilot") && !l.href.includes("pinkwallgroup") && !l.href.includes("rera"));
      R(area, `External links sane (${ext.length})`, badExt.length === 0, badExt.length ? JSON.stringify(badExt) : ext.map((l) => l.href.slice(0, 45)).join(" | ").slice(0, 200));
      const unbound = inv.buttons.filter((b) => b.visible && !b.disabled && !b.id && !b.inForm && !/\b(slot|fchip|menu-btn)\b/.test(b.cls) && !b.cls.includes("lb-") && !b.cls.includes("gal"));
      R(area, `Buttons: ${inv.buttons.length} total (${inv.buttons.filter((b) => b.visible).length} visible)`, unbound.length === 0 ? true : "WARN", unbound.length ? "possibly-unbound: " + JSON.stringify(unbound) : "");
      const broken = inv.imgs.filter((i) => !i.ok);
      R(area, `Images: ${inv.imgs.length} total, 0 broken`, broken.length === 0, broken.length ? JSON.stringify(broken) : "");
      R(area, "No horizontal overflow", inv.overflow <= 0, inv.overflow > 0 ? `${inv.overflow}px overflow` : "");
      R(area, "No JS page errors", page.__errs.length === 0, page.__errs.join(" ;; ").slice(0, 250));
      R(area, "No console errors", page.__con.length === 0, page.__con.join(" ;; ").slice(0, 250));
      const failedReal = page.__failed.filter((f) => !f.includes("favicon"));
      R(area, "No failed/4xx requests", failedReal.length === 0, failedReal.join(" ;; ").slice(0, 250));
      // Tap targets (mobile only)
      if (vpName === "mobile-390") {
        const small = inv.buttons.filter((b) => b.visible && !b.disabled && (b.h < 36 || b.w < 36));
        R(area, "Tap targets ≥36px", small.length === 0 ? true : "WARN", small.length ? JSON.stringify(small.map((b) => `${b.text} ${b.w}x${b.h}`)) : "");
      }
      // Click every visible non-submit button; detect dead clicks (no DOM/URL/dialog change) + errors
      const btnCount = await page.evaluate(() => document.querySelectorAll("button").length);
      for (let i = 0; i < btnCount; i++) {
        const info = await page.evaluate((idx) => {
          const b = document.querySelectorAll("button")[idx]; if (!b) return null;
          const r = b.getBoundingClientRect();
          return { text: (b.innerText || b.getAttribute("aria-label") || "").trim().slice(0, 40), type: b.getAttribute("type") || "", inForm: !!b.closest("form"), visible: r.width > 0 && r.height > 0 && getComputedStyle(b).display !== "none", disabled: b.disabled };
        }, i).catch(() => null);
        if (!info || !info.visible || info.disabled) continue;
        if (info.inForm && info.type === "submit") continue;
        const before = await page.evaluate(() => ({ url: location.href, html: document.body.innerHTML.length, txt: document.body.innerText.length }));
        const errBefore = page.__errs.length; page.__dialog = null;
        await page.evaluate((idx) => { document.querySelectorAll("button")[idx]?.click(); }, i).catch(() => {});
        await sleep(300);
        const after = await page.evaluate(() => ({ url: location.href, html: document.body.innerHTML.length, txt: document.body.innerText.length })).catch(() => before);
        const changed = after.url !== before.url || after.html !== before.html || after.txt !== before.txt || !!page.__dialog;
        const newErr = page.__errs.length > errBefore;
        if (newErr) R(area, `Button "${info.text}" click`, false, `JS ERROR: ${page.__errs[page.__errs.length - 1]}`);
        else if (!changed) {
          const shot = `${OUT}/dead-${vpName}-${slug(path)}-${slug(info.text)}.png`;
          await page.screenshot({ path: shot }).catch(() => {});
          R(area, `Button "${info.text}" click`, "WARN", "No visible change detected (possible dead click)", shot);
        }
        if (after.url !== `${BASE}${path}`) { await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0" }).catch(() => {}); await sleep(400); }
      }
    } catch (e) {
      R(`${vpName} ${path}`, "Page test completed", false, String(e).slice(0, 200));
    }
    await page.close();
  }
}

// ============ PART 2: PERSONA FLOWS (mobile) ============
const A = "FLOW";

// (a) Customer: home → project → enquiry valid → CRM
{
  const page = await newPage(MOBILE, null);
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: "networkidle0" });
  // Click "View Projects"
  const vp = await page.evaluate(() => { const a = [...document.querySelectorAll("a")].find((x) => /View Projects/i.test(x.innerText)); if (a) { a.click(); return true; } return false; });
  await sleep(800);
  R(A, "Home 'View Projects' → /projects/", vp && page.url().includes("/projects"), page.url());
  // Click first project card link
  const pc = await page.evaluate(() => { const a = [...document.querySelectorAll("a")].find((x) => (x.getAttribute("href") || "").startsWith("/project/")); if (a) { a.click(); return a.getAttribute("href"); } return null; });
  await sleep(800);
  R(A, "Projects card → project page", !!pc && page.url().includes("/project/"), `${pc} → ${page.url()}`);
  // Enquiry valid
  await page.goto(`${BASE}/project/vedic-villa/`, { waitUntil: "networkidle0" });
  await page.waitForFunction(() => document.querySelector(".enquiry-form")?.dataset.ready === "1", { timeout: 8000 }).catch(() => {});
  await page.type("#ef-name", "User Test Customer");
  await page.type("#ef-phone", "9812345678");
  await page.click("#ef-consent").catch(() => {});
  await page.click('.enquiry-form button[type="submit"]').catch(() => {});
  await page.waitForFunction(() => { const d = document.querySelector(".ef-done"); return d && getComputedStyle(d).display !== "none"; }, { timeout: 8000, polling: 100 }).catch(() => {});
  const done = await page.evaluate(() => { const d = document.querySelector(".ef-done"); return d ? getComputedStyle(d).display !== "none" : false; });
  R(A, "Enquiry valid submit → success message", done, done ? "" : "ef-done not visible");
  await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" });
  await sleep(600);
  const inCrm = await page.evaluate(() => document.body.innerText.includes("User Test Customer"));
  R(A, "Enquiry lead appears in CRM", inCrm);
  R(A, "Customer flow: no JS errors", page.__errs.length === 0, page.__errs.join(" ;; ").slice(0, 200));
  await page.close();
}

// (a2) Enquiry invalid inputs
{
  const page = await newPage(MOBILE, null);
  const cases = [
    ["empty submit", "", "", false, "name"],
    ["short phone 12345", "Bad Phone", "12345", true, "phone"],
    ["11-digit phone", "Bad Phone", "98123456789", true, "phone"],
    ["all-zero phone", "Bad Phone", "0000000000", true, "phone"],
    ["no consent", "No Consent", "9812345678", false, "consent"],
    ["phone starting 1", "Bad Start", "1234567890", true, "phone"],
  ];
  for (const [name, nm, ph, consent, errKey] of cases) {
    await page.goto(`${BASE}/project/vedic-villa/`, { waitUntil: "networkidle0" });
    await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: "networkidle0" });
    await page.waitForFunction(() => document.querySelector(".enquiry-form")?.dataset.ready === "1", { timeout: 8000 }).catch(() => {});
    if (nm) await page.type("#ef-name", nm);
    if (ph) await page.type("#ef-phone", ph);
    if (consent) await page.click("#ef-consent").catch(() => {});
    await page.click('.enquiry-form button[type="submit"]').catch(() => {});
    await sleep(500);
    const st = await page.evaluate((k) => {
      const el = document.querySelector(`[data-err="${k}"]`);
      const done = document.querySelector(".ef-done");
      return { errOn: el ? el.classList.contains("on") : null, errText: el ? el.innerText.trim() : "", doneVisible: done ? getComputedStyle(done).display !== "none" : false, anyErr: [...document.querySelectorAll("[data-err]")].some((e) => e.classList.contains("on")) };
    }, errKey);
    R(A, `Enquiry invalid: ${name} → clear error, no success`, st.anyErr && !st.doneVisible, `err[${errKey}]=${st.errOn} "${st.errText}" anyErr=${st.anyErr} done=${st.doneVisible}`);
  }
  await page.close();
}

// (b) Book a Visit: valid, past date, double-book
{
  const page = await newPage(MOBILE, null);
  await page.goto(`${BASE}/book-visit/`, { waitUntil: "networkidle0" });
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: "networkidle0" });
  await sleep(500);
  const fillDate = async (offsetDays) => page.evaluate((off) => {
    const d = new Date(Date.now() + off * 86400000);
    const ist = new Date(d.getTime() + 5.5 * 3600000).toISOString().slice(0, 10);
    const el = document.getElementById("bk-date"); el.value = ist; el.dispatchEvent(new Event("change", { bubbles: true }));
    return ist;
  }, offsetDays);
  // Past date
  await fillDate(-1); await sleep(400);
  await page.type("#bk-name", "Past Date Test").catch(() => {});
  await page.type("#bk-phone", "9812345680").catch(() => {});
  await page.click('button[type="submit"]').catch(() => {});
  await sleep(500);
  const pastSt = await page.evaluate(() => ({ body: document.body.innerText.slice(0, 4000), url: location.href }));
  const pastRejected = /past|beet|invalid|choose|select a slot|slot/i.test(pastSt.body) && !/booked|confirmed/i.test(pastSt.body.replace(/Book a Visit/g, ""));
  R(A, "Book Visit: past date rejected", pastRejected, pastRejected ? "" : "no rejection text found");
  // Valid booking tomorrow
  await page.goto(`${BASE}/book-visit/`, { waitUntil: "networkidle0" }); await sleep(500);
  await fillDate(1); await sleep(400);
  const slotClicked = await page.evaluate(() => { const s = [...document.querySelectorAll(".slot, [data-slot], button")].find((x) => /AM|PM|:/.test(x.innerText) && x.offsetParent); if (s) { s.click(); return s.innerText.trim(); } return null; });
  R(A, "Book Visit: time slot selectable", !!slotClicked, slotClicked || "no slot found");
  await page.type("#bk-name", "Valid Booking Test").catch(() => {});
  await page.type("#bk-phone", "9812345681").catch(() => {});
  const c = await page.evaluate(() => { const cb = document.querySelector('input[type="checkbox"]'); if (cb && !cb.checked) { cb.click(); return true; } return !!cb; });
  await page.click('button[type="submit"]').catch(() => {});
  await sleep(800);
  const booked = await page.evaluate(() => /booked|confirmed|thank/i.test(document.body.innerText));
  R(A, "Book Visit: valid booking → confirmation", booked);
  // Double-book same slot
  await page.goto(`${BASE}/book-visit/`, { waitUntil: "networkidle0" }); await sleep(500);
  await fillDate(1); await sleep(400);
  const slot2 = await page.evaluate(() => { const s = [...document.querySelectorAll(".slot, [data-slot], button")].find((x) => /AM|PM|:/.test(x.innerText) && x.offsetParent); return s ? { text: s.innerText.trim(), disabled: s.disabled || s.classList.contains("taken") || s.getAttribute("aria-disabled") === "true" } : null; });
  R(A, "Book Visit: same slot now blocked/taken", !!slot2 && slot2.disabled, JSON.stringify(slot2));
  R(A, "Book Visit flow: no JS errors", page.__errs.length === 0, page.__errs.join(" ;; ").slice(0, 200));
  await page.close();
}

// (c) EMI
{
  const page = await newPage(MOBILE, null);
  await page.goto(`${BASE}/emi-calculator/`, { waitUntil: "networkidle0" }); await sleep(500);
  const emiText = () => page.evaluate(() => document.body.innerText);
  let t = await emiText();
  R(A, "EMI default shows ₹34,713 (₹40L/8.5%/20y)", t.includes("34,713"), (t.match(/₹[\d,]+/) || [""])[0]);
  // Empty inputs
  await page.evaluate(() => { document.querySelectorAll("input").forEach((i) => { i.value = ""; i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); }); });
  await sleep(500); t = await emiText();
  R(A, "EMI empty inputs → no NaN/Infinity", !/NaN|Infinity|₹∞/.test(t), (t.match(/NaN|Infinity|₹∞/) || ["clean"])[0]);
  // Zero inputs
  await page.evaluate(() => { document.querySelectorAll("input").forEach((i) => { i.value = "0"; i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); }); });
  await sleep(500); t = await emiText();
  R(A, "EMI zero inputs → no NaN/Infinity", !/NaN|Infinity|₹∞/.test(t), (t.match(/NaN|Infinity|₹∞/) || ["clean"])[0]);
  R(A, "EMI: no JS errors", page.__errs.length === 0, page.__errs.join(" ;; ").slice(0, 200));
  await page.close();
}

// (d) Agent: Morning List, CRM stage move, search, CSV
{
  const page = await newPage(MOBILE, "agent");
  await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" }); await sleep(600);
  const ml = await page.evaluate(() => document.body.innerText.length);
  R(A, "Agent Morning List renders content", ml > 300, `${ml} chars`);
  await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" }); await sleep(600);
  const search = await page.evaluate(() => { const i = document.querySelector('input[type="search"], input[placeholder*="earch"], input[placeholder*="Search"]'); if (!i) return null; i.value = "zzz-no-match-xyz"; i.dispatchEvent(new Event("input", { bubbles: true })); return i.placeholder || i.type; });
  await sleep(500);
  const afterSearch = await page.evaluate(() => document.body.innerText);
  R(A, "CRM search filters (no-match query)", !!search, search ? `placeholder="${search}"; bodyHasNoMatchText=${/no leads|no results|not found/i.test(afterSearch)}` : "no search input found");
  const stageBtn = await page.evaluate(() => { const b = [...document.querySelectorAll("button, select")].find((x) => /stage|move|status/i.test(x.innerText + " " + (x.getAttribute("aria-label") || "") + " " + x.className)); return b ? b.tagName + " " + (b.innerText || "").slice(0, 30) : null; });
  R(A, "CRM stage-move control exists", !!stageBtn, stageBtn || "none found");
  // CSV export: click and watch for download
  let download = null;
  page.on("response", (r) => { if ((r.headers()["content-type"] || "").includes("csv")) download = r.url(); });
  const csvClicked = await page.evaluate(() => { const b = [...document.querySelectorAll("button, a")].find((x) => /csv|export/i.test(x.innerText)); if (b) { b.click(); return b.innerText.trim(); } return null; });
  await sleep(800);
  R(A, "CRM CSV export button works (click, no error)", !!csvClicked && page.__errs.length === 0, csvClicked || "no CSV button");
  await page.close();
}

// (e) Owner: dashboard, toggles, Connect
{
  const page = await newPage(DESKTOP, "owner");
  await page.goto(`${BASE}/owner/`, { waitUntil: "networkidle0" }); await sleep(600);
  const own = await page.evaluate(() => document.body.innerText);
  R(A, "Owner dashboard renders numbers", /₹|leads|visits/i.test(own) && own.length > 400, `${own.length} chars`);
  await page.goto(`${BASE}/toggles/`, { waitUntil: "networkidle0" }); await sleep(600);
  const toggles = await page.evaluate(() => document.querySelectorAll('input[type="checkbox"], [role="switch"], button[aria-pressed]').length);
  R(A, "Toggles page has feature switches", toggles >= 5, `${toggles} switches`);
  // Turn one OFF, visit related page, expect friendly state
  const offResult = await page.evaluate(() => {
    const sw = document.querySelector('input[type="checkbox"]:checked, [aria-pressed="true"]');
    if (!sw) return null;
    const label = (sw.closest("label")?.innerText || sw.parentElement?.innerText || "").slice(0, 60);
    sw.click(); return label;
  });
  await sleep(600);
  R(A, "Toggle OFF click works without error", offResult !== null && page.__errs.length === 0, offResult || "no ON switch found");
  // Connect: secret key reject + price card
  await page.goto(`${BASE}/connect/`, { waitUntil: "networkidle0" }); await sleep(600);
  const secretTest = await page.evaluate(() => {
    const inputs = [...document.querySelectorAll("input")];
    const keyIn = inputs.find((i) => /key/i.test(i.placeholder + i.id + i.name));
    const urlIn = inputs.find((i) => /url/i.test(i.placeholder + i.id + i.name));
    if (urlIn) { urlIn.value = "https://example.supabase.co"; urlIn.dispatchEvent(new Event("input", { bubbles: true })); }
    if (keyIn) { keyIn.value = "sb_secret_FAKESECRETKEY123"; keyIn.dispatchEvent(new Event("input", { bubbles: true })); }
    const btn = [...document.querySelectorAll("button")].find((b) => /test|connect|save/i.test(b.innerText));
    if (btn) btn.click();
    return { hasKey: !!keyIn, hasUrl: !!urlIn, btn: btn?.innerText || null };
  });
  await sleep(800);
  const afterSecret = await page.evaluate(() => document.body.innerText);
  R(A, "Connect: secret key rejected with message", /secret|not allowed|publishable|invalid/i.test(afterSecret), JSON.stringify(secretTest));
  // Price card: add price → reflects on projects page
  const priceSet = await page.evaluate(() => {
    const inputs = [...document.querySelectorAll("input")];
    const priceIn = inputs.find((i) => /price|₹/i.test(i.placeholder + i.id + i.name));
    if (!priceIn) return null;
    priceIn.value = "₹99 Lakh onwards"; priceIn.dispatchEvent(new Event("input", { bubbles: true }));
    const btn = [...document.querySelectorAll("button")].find((b) => /save|add|set|update/i.test(b.innerText) && b.closest("section,div")?.contains(priceIn));
    if (btn) btn.click();
    return priceIn.id || priceIn.placeholder;
  });
  await sleep(600);
  await page.goto(`${BASE}/projects/`, { waitUntil: "networkidle0" }); await sleep(600);
  const priceShown = await page.evaluate(() => document.body.innerText.includes("₹99 Lakh"));
  R(A, "Connect price card → price reflects on listing", !!priceSet && priceShown, `set=${priceSet} shown=${priceShown}`);
  // Cleanup price
  await page.goto(`${BASE}/connect/`, { waitUntil: "networkidle0" }); await sleep(400);
  await page.evaluate(() => { const inputs = [...document.querySelectorAll("input")]; const p = inputs.find((i) => /price|₹/i.test(i.placeholder + i.id + i.name)); if (p) { p.value = ""; p.dispatchEvent(new Event("input", { bubbles: true })); const btn = [...document.querySelectorAll("button")].find((b) => /save|add|set|update|remove|clear/i.test(b.innerText) && b.closest("section,div")?.contains(p)); if (btn) btn.click(); } });
  await sleep(400);
  await page.goto(`${BASE}/projects/`, { waitUntil: "networkidle0" }); await sleep(500);
  const priceGone = await page.evaluate(() => !document.body.innerText.includes("₹99 Lakh") && document.body.innerText.includes("Price on Request"));
  R(A, "Connect price removed → back to Price on Request", priceGone);
  R(A, "Owner flows: no JS errors", page.__errs.length === 0, page.__errs.join(" ;; ").slice(0, 200));
  await page.close();
}

// (f) Gallery lightbox on all 7 project pages
for (const p of PROJECTS) {
  const page = await newPage(MOBILE, null);
  await page.goto(`${BASE}/project/${p}/`, { waitUntil: "networkidle0" }); await sleep(500);
  const gal = await page.evaluate(() => {
    const items = [...document.querySelectorAll(".gal-item, [data-gal], .gallery img, .gallery button, figure img")];
    return items.length;
  });
  const opened = await page.evaluate(() => {
    const el = document.querySelector(".gal-item, [data-gal], .gallery img, .gallery button, figure img");
    if (!el) return false; el.click(); return true;
  });
  await sleep(500);
  const lbState = await page.evaluate(() => {
    const lb = document.querySelector(".lightbox, [class*='lightbox'], dialog, .lb");
    if (!lb) return { exists: false };
    const vis = getComputedStyle(lb).display !== "none" && getComputedStyle(lb).visibility !== "hidden" && lb.getBoundingClientRect().height > 0;
    return { exists: true, vis, cls: lb.className.slice(0, 40) };
  });
  R(A, `Gallery ${p}: ${gal} items, lightbox opens`, gal > 0 && opened && lbState.exists && lbState.vis, JSON.stringify(lbState));
  if (lbState.vis) {
    const nav = await page.evaluate(() => {
      const next = document.querySelector(".lb-next, [data-lb='next'], [aria-label*='Next'], [aria-label*='next']");
      const prev = document.querySelector(".lb-prev, [data-lb='prev'], [aria-label*='Prev'], [aria-label*='prev']");
      const imgBefore = document.querySelector(".lightbox img, [class*='lightbox'] img, dialog img")?.src || "";
      if (next) next.click();
      return { hasNext: !!next, hasPrev: !!prev, imgBefore };
    });
    await sleep(400);
    const imgAfter = await page.evaluate(() => document.querySelector(".lightbox img, [class*='lightbox'] img, dialog img")?.src || "");
    R(A, `Gallery ${p}: next changes image`, nav.hasNext && imgAfter !== nav.imgBefore, `next=${nav.hasNext} prev=${nav.hasPrev} changed=${imgAfter !== nav.imgBefore}`);
    await page.keyboard.press("Escape"); await sleep(400);
    const closed = await page.evaluate(() => { const lb = document.querySelector(".lightbox, [class*='lightbox'], dialog, .lb"); return !lb || getComputedStyle(lb).display === "none" || lb.getBoundingClientRect().height === 0; });
    R(A, `Gallery ${p}: Esc closes lightbox`, closed);
  }
  R(A, `Gallery ${p}: no JS errors`, page.__errs.length === 0, page.__errs.join(" ;; ").slice(0, 150));
  await page.close();
}

// Navigation: menu, sticky bar, footer, back, 404
{
  const page = await newPage(MOBILE, null);
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" }); await sleep(500);
  const menu = await page.evaluate(() => {
    const b = document.querySelector(".menu-btn, [aria-label*='Menu'], [aria-label*='menu'], button[aria-expanded]");
    if (!b) return null;
    const before = b.getAttribute("aria-expanded");
    b.click();
    return { before, after: b.getAttribute("aria-expanded") };
  });
  await sleep(400);
  const menuVisible = await page.evaluate(() => { const nav = document.querySelector("nav, .mobile-nav, .menu"); return nav ? getComputedStyle(nav).display !== "none" && nav.getBoundingClientRect().height > 0 : false; });
  R("NAV", "Mobile menu button opens menu", !!menu && menuVisible, JSON.stringify(menu));
  // Sticky bar
  const sticky = await page.evaluate(() => [...document.querySelectorAll("a, button")].filter((x) => /WhatsApp|Book a Visit/i.test(x.innerText)).map((x) => ({ text: x.innerText.trim().slice(0, 25), href: x.getAttribute("href") })));
  R("NAV", "Sticky bar: WhatsApp + Book a Visit present with real targets", sticky.length >= 2 && sticky.every((s) => s.href && s.href !== "#"), JSON.stringify(sticky).slice(0, 250));
  const wa = sticky.find((s) => /WhatsApp/i.test(s.text));
  R("NAV", "WhatsApp button → wa.me/919251220418", !!wa && (wa.href || "").includes("wa.me/919251220418"), wa?.href || "none");
  // Footer links
  const footer = await page.evaluate(() => [...document.querySelectorAll("footer a")].map((a) => a.getAttribute("href")).filter(Boolean));
  R("NAV", "Footer links all real", footer.length > 3 && footer.every((h) => h !== "#"), `${footer.length} links`);
  // Back behaviour
  await page.goto(`${BASE}/projects/`, { waitUntil: "networkidle0" });
  await page.goto(`${BASE}/project/vedic-villa/`, { waitUntil: "networkidle0" });
  await page.goBack(); await sleep(500);
  R("NAV", "Browser back returns to /projects/", page.url().includes("/projects"), page.url());
  // 404
  const resp = await page.goto(`${BASE}/nonexistent-page-xyz/`, { waitUntil: "networkidle0" });
  const body404 = await page.evaluate(() => document.body.innerText.slice(0, 300));
  R("NAV", "404 page shows friendly message", /404|not found|page.*(not|missing)/i.test(body404), `HTTP ${resp?.status()} body="${body404.slice(0, 80)}"`);
  await page.close();
}

// Corrupt localStorage resilience (adversarial)
{
  const page = await newPage(MOBILE, null);
  await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
  await page.evaluate(() => { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); localStorage.setItem(k, "{CORRUPT!!!"); } localStorage.setItem("reos_leads", "not-json{{{"); });
  await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" }); await sleep(600);
  const alive = await page.evaluate(() => document.body.innerText.length > 200);
  R("ADV", "Corrupt localStorage → CRM still renders (no crash)", alive && page.__errs.length === 0, page.__errs.join(" ;; ").slice(0, 200));
  await page.close();
}

await browser.close();
writeFileSync("/tmp/user-test-results.json", JSON.stringify(results, null, 2));
const counts = results.reduce((m, r) => ((m[r.status] = (m[r.status] || 0) + 1), m), {});
console.log("\n=== SUMMARY ===", JSON.stringify(counts), "total", results.length);
console.log("FAILS:");
results.filter((r) => r.status === "FAIL").forEach((r) => console.log(`- [${r.area}] ${r.item} — ${r.detail}`));
console.log("WARNS:");
results.filter((r) => r.status === "WARN").forEach((r) => console.log(`- [${r.area}] ${r.item} — ${r.detail}`));
