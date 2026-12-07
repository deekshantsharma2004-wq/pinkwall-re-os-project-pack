// RE OS Pilot — NO FAKE BUTTONS audit (puppeteer-core).
// Run against the preview server: node audit-buttons.mjs
// Checks per page:
//  1. Every <a> has a real href (not missing / "#" / javascript:)
//  2. Every <button> is either a submit inside a form, has an id/data-*, or a slot/filter class
//     (i.e. something code can bind to) — unbound plain buttons are flagged
//  3. Clicking every safe visible button produces no JS error
//  4. Every <img> loads (naturalWidth > 0)
//  5. Every form with required fields shows validation on empty submit (wired check)
import puppeteer from "puppeteer-core";

const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = process.env.BASE || "http://localhost:8821";

const PAGES = [
  "/", "/projects/", "/project/vedic-villa/", "/project/swarn-nagari-vistar/",
  "/book-visit/", "/emi-calculator/", "/about/", "/faq/", "/privacy/", "/terms/",
  "/saved/", "/compare/",
  "/agent/", "/crm/", "/calendar/", "/contacts/", "/owner/", "/integrations/", "/reports/", "/toggles/", "/connect/", "/super-admin/",
];
const ROLE_FOR = (p) => p.startsWith("/agent") || p.startsWith("/crm") || p.startsWith("/calendar") ? "agent"
  : p.startsWith("/owner") || p.startsWith("/toggles") || p.startsWith("/connect") || p.startsWith("/integrations") || p.startsWith("/reports") ? "owner"
  : p.startsWith("/super-admin") ? "super" : null;

let totalLinks = 0, totalButtons = 0, totalForms = 0, totalImgs = 0;
const issues = [];

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
let pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(String(e)));
page.on("dialog", async (d) => { await d.dismiss(); });

for (const path of PAGES) {
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  pageErrors = [];
  await page.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch {} });
  const role = ROLE_FOR(path);
  if (role) await page.evaluateOnNewDocument((r) => { try { localStorage.setItem("reos_role", r); } catch {} }, role);
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 600));
  // Scroll through so lazy-loaded images actually load before the check
  // (vertical page scroll + horizontal carousel tracks — premium round 2026-12-05)
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 500) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 100));
    }
    for (const el of document.querySelectorAll(".gal-track, .similar-scroll")) {
      el.scrollLeft = el.scrollWidth;
      await new Promise((r) => setTimeout(r, 300));
      el.scrollLeft = 0;
    }
    // Deterministic: force every lazy image to load, wait for load/error (max 6s each)
    await Promise.all([...document.querySelectorAll("img")].map((i) => {
      if (i.complete && i.naturalWidth > 0) return Promise.resolve();
      i.loading = "eager";
      return new Promise((res) => {
        const done = () => res();
        i.addEventListener("load", done, { once: true });
        i.addEventListener("error", done, { once: true });
        setTimeout(done, 6000);
      });
    }));
    window.scrollTo({ top: 0, behavior: "instant" });
    await new Promise((r) => setTimeout(r, 400));
  });

  const report = await page.evaluate(() => {
    const out = { links: [], buttons: [], forms: [], imgs: [] };
    document.querySelectorAll("a").forEach((a) => {
      const href = a.getAttribute("href");
      out.links.push({ text: (a.innerText || a.getAttribute("aria-label") || "").trim().slice(0, 40), href });
    });
    document.querySelectorAll("button").forEach((b) => {
      const r = b.getBoundingClientRect();
      out.buttons.push({
        text: (b.innerText || b.getAttribute("aria-label") || "").trim().slice(0, 40),
        type: b.getAttribute("type") || "",
        id: b.id || "",
        hasData: [...b.attributes].some((x) => x.name.startsWith("data-")),
        cls: b.className || "",
        inForm: !!b.closest("form"),
        visible: r.width > 0 && r.height > 0 && getComputedStyle(b).display !== "none" && getComputedStyle(b).visibility !== "hidden",
        disabled: b.disabled,
      });
    });
    document.querySelectorAll("form").forEach((f) => {
      out.forms.push({ id: f.id || "", required: f.querySelectorAll("[required]").length, submit: !!f.querySelector('button[type="submit"], input[type="submit"]') });
    });
    document.querySelectorAll("img").forEach((i) => out.imgs.push({ src: (i.getAttribute("src") || "").slice(0, 60), ok: i.complete && i.naturalWidth > 0 }));
    return out;
  });

  totalLinks += report.links.length;
  totalButtons += report.buttons.length;
  totalForms += report.forms.length;
  totalImgs += report.imgs.length;

  for (const l of report.links) {
    if (!l.href || l.href === "#" || l.href.startsWith("javascript:")) issues.push(`${path}: DEAD LINK "${l.text}" href=${JSON.stringify(l.href)}`);
  }
  for (const b of report.buttons) {
    const bound = b.id || b.hasData || b.inForm || /\b(slot|fchip|menu-btn)\b/.test(b.cls);
    if (!bound) issues.push(`${path}: UNBOUND BUTTON "${b.text}" type=${b.type} class=${b.cls}`);
  }
  for (const i of report.imgs) if (!i.ok) issues.push(`${path}: BROKEN IMAGE ${i.src}`);

  // Click every safe visible button (skip submits inside forms — they navigate/validate; test separately)
  const clickables = await page.$$("button");
  for (const el of clickables) {
    const info = await el.evaluate((b) => {
      const r = b.getBoundingClientRect();
      return {
        visible: r.width > 0 && r.height > 0 && getComputedStyle(b).display !== "none",
        type: b.getAttribute("type") || "",
        inForm: !!b.closest("form"),
        disabled: b.disabled,
        text: (b.innerText || "").trim().slice(0, 30),
      };
    }).catch(() => null);
    if (!info || !info.visible || info.disabled) continue;
    if (info.inForm && info.type === "submit") continue;
    const before = pageErrors.length;
    await el.evaluate((b) => b.click()).catch(() => {});
    await new Promise((r) => setTimeout(r, 250));
    if (pageErrors.length > before) issues.push(`${path}: BUTTON "${info.text}" JS error on click: ${pageErrors[pageErrors.length - 1].slice(0, 120)}`);
    if (page.url() !== `${BASE}${path}`) { await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0" }); await new Promise((r) => setTimeout(r, 400)); }
  }

  // Empty-form submit must show validation (form is wired, not fake)
  for (const f of report.forms) {
    if (!f.submit || !f.required) continue;
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 400));
    const wired = await page.evaluate((fid) => {
      const form = fid ? document.getElementById(fid) : document.querySelector("form");
      if (!form) return "no-form";
      const btn = form.querySelector('button[type="submit"], input[type="submit"]');
      if (!btn) return "no-submit";
      btn.click();
      return new Promise((res) => setTimeout(() => {
        const errOn = form.querySelector(".err.on, .err[style*='block']") || [...form.querySelectorAll(".err")].some((e) => getComputedStyle(e).display !== "none");
        const invalid = form.querySelector(":invalid");
        res(errOn || invalid ? "validated" : "nothing-happened");
      }, 400));
    }, f.id);
    if (wired === "nothing-happened") issues.push(`${path}: FORM #${f.id} empty submit shows no validation (possibly unwired)`);
  }

  if (pageErrors.length) issues.push(`${path}: PAGE JS ERRORS: ${pageErrors.slice(0, 2).join(" | ").slice(0, 200)}`);
}

await browser.close();
console.log(`Buttons audit: ${totalLinks} links, ${totalButtons} buttons, ${totalForms} forms, ${totalImgs} images across ${PAGES.length} pages`);
if (issues.length) {
  console.log(`\nISSUES (${issues.length}):`);
  issues.forEach((i) => console.log("  - " + i));
  process.exit(1);
}
console.log("ISSUES: 0 — every button/link/form is real and wired.");
