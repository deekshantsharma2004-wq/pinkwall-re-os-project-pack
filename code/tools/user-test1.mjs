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


await browser.close();
writeFileSync("/tmp/user-test-results1.json", JSON.stringify(results, null, 2));
const counts = results.reduce((m, r) => ((m[r.status] = (m[r.status] || 0) + 1), m), {});
console.log("\n=== PART1 SUMMARY ===", JSON.stringify(counts), "total", results.length);
console.log("FAILS:");
results.filter((r) => r.status === "FAIL").forEach((r) => console.log(`- [${r.area}] ${r.item} — ${r.detail}`));
console.log("WARNS:");
results.filter((r) => r.status === "WARN").forEach((r) => console.log(`- [${r.area}] ${r.item} — ${r.detail}`));
