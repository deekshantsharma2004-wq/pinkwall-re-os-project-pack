// RE OS Pilot — Measured Visual Gate sweep (Phone Visual Auditor gate).
// Recreated 2026-12-05 from PHONE_TEST_REPORT.md spec (original /tmp/phone-test copy was ephemeral).
// 23 routes x 6 sizes (360/393/430/768/1024/1440), Playwright WebKit (Safari engine).
// Criteria per combo:
//   (a) no interactive element covered by bottom fixed bars at max scroll
//   (b) key CTA above Safari fold (vh - 110) OR fixed sticky bar present
//       (customer sticky bar; app pages: sticky topbar with menu/bell/profile —
//       Admin V3 replaced the app bottom bar with a side drawer, 6 Dec 2026)
//   + drawer-open checks at 360/393 on app routes (overflow, tap targets,
//     scroll-lock, Esc + backdrop close, focus return)
//   (c) spacing: .wrap side padding 16px (<768) / 24px (>=768)
//   (c2) tap targets >=44px tall on touch sizes (<=768)
//   (f) zero horizontal overflow
//   + JS page errors = 0
// Interactive set: a[href], button, input, select, textarea, [role=button], label.switch.
// Plain <label for> is NOT measured (its input is the 48px target); label.switch IS
// measured because the switch label is the visible control (input is hidden).
// Off-canvas elements (rect fully outside viewport horizontally, e.g. closed drawer) skipped.
// Usage: start preview first: (cd ../website && npx astro preview --port 8821 &)
//        node gate-sweep.mjs [--shots]   (--shots saves a screenshot per FAIL combo)
import { webkit } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = process.env.BASE || "http://localhost:8821";
const SHOTS = process.argv.includes("--shots");
const OUTDIR = new URL("../qc/phone-test/", import.meta.url).pathname;
const GATEDIR = OUTDIR + "gate/";
mkdirSync(GATEDIR, { recursive: true });

const ROUTES = [
  "/", "/projects/",
  "/project/vedic-villa/", "/project/swarn-nagari-vistar/", "/project/maharaja-themed-mansion/",
  "/project/pari-nature-farms/", "/project/vrindavan-city/", "/project/ganesh-vihar-vistar/",
  "/project/shyam-vatika/",
  "/book-visit/", "/emi-calculator/", "/about/", "/faq/", "/privacy/", "/terms/", "/404/",
  "/saved/", "/compare/",
  "/crm/", "/agent/", "/calendar/", "/owner/", "/integrations/", "/reports/", "/connect/", "/super-admin/", "/toggles/",
];
const SIZES = [
  { w: 360, h: 740 }, { w: 393, h: 852 }, { w: 430, h: 932 },
  { w: 768, h: 1024 }, { w: 1024, h: 768 }, { w: 1440, h: 900 },
];
const TOUCH_MAX = 768;

const browser = await webkit.launch();
const results = [];
let combosPass = 0, combosFail = 0;
const failElements = new Map(); // key -> {count, pages:Set, sample}

for (const size of SIZES) {
  const ctx = await browser.newContext({
    viewport: { width: size.w, height: size.h },
    deviceScaleFactor: size.w <= 430 ? 3 : 1,
    hasTouch: size.w <= 768,
    isMobile: size.w <= 430,
    userAgent: size.w <= 430
      ? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
      : undefined,
  });
  const page = await ctx.newPage();
  const roleFor = (r) => r.includes("super-admin") ? "super" : (r.includes("owner") || r.includes("toggles") || r.includes("connect") || r.includes("integrations") || r.includes("reports")) ? "owner" : "agent";
  for (const route of ROUTES) {
    const jsErrors = [];
    const onErr = (e) => jsErrors.push(String(e).slice(0, 200));
    page.on("pageerror", onErr);
    let status = 0;
    try {
      // App pages have a role guard (App.astro): without the right saved role they
      // redirect to /agent/. Set the intended role first so each page is measured as itself.
      if (["/crm/", "/agent/", "/calendar/", "/owner/", "/integrations/", "/reports/", "/connect/", "/super-admin/", "/toggles/"].includes(route)) {
        await page.goto(BASE + "/", { waitUntil: "load", timeout: 30000 });
        await page.evaluate((role) => localStorage.setItem("reos_role", role), roleFor(route));
      }
      const resp = await page.goto(BASE + route, { waitUntil: "load", timeout: 30000 });
      status = resp ? resp.status() : 0;
      if (!page.url().includes(route)) jsErrors.push(`REDIRECTED to ${page.url()}`);
    } catch (e) {
      jsErrors.push("NAV: " + String(e).slice(0, 160));
    }
    // let JS-rendered app pages settle (skeletons -> content)
    await page.waitForTimeout(700);

    const m = await page.evaluate(() => {
      const vw = window.innerWidth, vh = window.innerHeight;
      const overflow = document.documentElement.scrollWidth - vw;
      const SEL = 'a[href], button, input, select, textarea, [role="button"], label.switch';
      const describe = (el) => {
        const tag = el.tagName.toLowerCase();
        const cls = (el.className && typeof el.className === "string") ? "." + el.className.trim().split(/\s+/).join(".") : "";
        const id = el.id ? "#" + el.id : "";
        const txt = (el.textContent || el.value || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40);
        return `${tag}${id}${cls}${txt ? ` "${txt}"` : ""}`;
      };
      const visible = (el) => {
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return false;
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
        if (r.right <= 0 || r.left >= vw) return false; // off-canvas (closed drawer)
        return true;
      };
      const els = [...document.querySelectorAll(SEL)].filter(visible);
      const small = els
        .map((el) => ({ d: describe(el), h: Math.round(el.getBoundingClientRect().height * 10) / 10, w: Math.round(el.getBoundingClientRect().width) }))
        .filter((x) => x.h < 43.5);
      // CTA fold: sticky bar present OR first in-flow primary CTA above fold.
      // App pages (Admin V3): the sticky topbar (menu/search/bell/profile) is the
      // persistent bar — navigation stays reachable at any scroll depth.
      const sticky = document.querySelector(".sticky-bar");
      const topbar = document.querySelector(".app-topbar");
      const stickyVisible = (sticky && getComputedStyle(sticky).display !== "none") ||
        (topbar && getComputedStyle(topbar).position === "sticky");
      let ctaBottom = null;
      const cta = [...document.querySelectorAll("main .btn-pink, main .btn-wa, .app-main .btn-pink")].filter(visible)[0];
      if (cta) ctaBottom = Math.round(cta.getBoundingClientRect().bottom);
      const foldOk = !!stickyVisible || (ctaBottom !== null && ctaBottom <= vh - 110) || ctaBottom === null;
      // spacing token: .wrap padding
      const wrap = document.querySelector(".wrap");
      const wrapPad = wrap ? parseFloat(getComputedStyle(wrap).paddingLeft) : null;
      // duplicates: identical primary buttons in initial viewport
      const btnKeys = {};
      document.querySelectorAll(".btn").forEach((b) => {
        if (!visible(b)) return;
        const r = b.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const k = (b.textContent || "").trim() + "|" + (b.getAttribute("href") || "");
        btnKeys[k] = (btnKeys[k] || 0) + 1;
      });
      const dupMax = Math.max(0, ...Object.values(btnKeys));
      return { overflow, small, stickyVisible: !!stickyVisible, ctaBottom, foldOk, wrapPad, dupMax, elCount: els.length };
    });

    // (a) max-scroll overlap: scroll to bottom, check viewport interactive elements not covered by bottom bars
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(350);
    const covered = await page.evaluate(() => {
      const SEL = 'a[href], button, input, select, textarea, [role="button"], label.switch';
      const bars = [...document.querySelectorAll(".sticky-bar")].filter((b) => getComputedStyle(b).display !== "none");
      if (!bars.length) return [];
      const out = [];
      document.querySelectorAll(SEL).forEach((el) => {
        if (bars.some((b) => b.contains(el))) return; // the bar's own buttons are not "covered"
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return;
        if (r.bottom < 0 || r.top > window.innerHeight || r.right <= 0 || r.left >= window.innerWidth) return;
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const top = document.elementFromPoint(cx, cy);
        if (top && bars.some((b) => b.contains(top))) {
          out.push((el.tagName.toLowerCase()) + (el.id ? "#" + el.id : "") + " " + (el.textContent || "").trim().slice(0, 30));
        }
      });
      return out;
    });
    await page.evaluate(() => window.scrollTo(0, 0));
    page.off("pageerror", onErr);

    const touch = size.w <= TOUCH_MAX;
    const fails = [];
    if (status !== 200) fails.push(`status=${status}`);
    if (m.overflow > 0) fails.push(`overflow=${m.overflow}px`);
    if (touch && m.small.length) fails.push(`tap<44: ${m.small.length}`);
    if (covered.length) fails.push(`covered=${covered.length}`);
    // Safari-fold criterion is a phone concept (report measured at 393); desktop has no sticky bar by design.
    if (touch && !m.foldOk) fails.push(`cta-fold=${m.ctaBottom}`);
    const expPad = size.w < 768 ? 16 : 24;
    if (m.wrapPad !== null && m.wrapPad !== expPad) fails.push(`wrapPad=${m.wrapPad}!=${expPad}`);
    if (m.dupMax > 2) fails.push(`dupCTA=${m.dupMax}`);
    if (jsErrors.length) fails.push(`jsErrors=${jsErrors.length}`);

    const pass = fails.length === 0;
    pass ? combosPass++ : combosFail++;
    if (touch) for (const s of m.small) {
      const k = s.d.replace(/"[^"]*"/, '""');
      const cur = failElements.get(k) || { count: 0, pages: new Set(), h: s.h, sample: s.d };
      cur.count++; cur.pages.add(route); failElements.set(k, cur);
    }
    results.push({ route, size: size.w, status, pass, fails, overflow: m.overflow, small: m.small, covered, ctaBottom: m.ctaBottom, wrapPad: m.wrapPad, jsErrors });
    console.log(`${pass ? "PASS" : "FAIL"} ${size.w} ${route}${fails.length ? "  [" + fails.join("; ") + "]" : ""}`);
    if (!pass && SHOTS) {
      const name = `FAIL-${size.w}-${route.replace(/\//g, "_") || "home"}.png`;
      await page.screenshot({ path: GATEDIR + name }).catch(() => {});
    }
  }
  await ctx.close();
}
// Drawer-open checks (Admin V3): app routes at 360/393 with the side drawer OPEN.
const APP_ROUTES = ["/crm/", "/agent/", "/calendar/", "/owner/", "/integrations/", "/reports/", "/connect/", "/super-admin/", "/toggles/"];
const drawerResults = [];
let drawerPass = 0, drawerFail = 0;
for (const size of [{ w: 360, h: 740 }, { w: 393, h: 852 }]) {
  const ctx = await browser.newContext({
    viewport: { width: size.w, height: size.h },
    deviceScaleFactor: 3,
    hasTouch: true,
    isMobile: true,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  const page = await ctx.newPage();
  const roleFor = (r) => r.includes("super-admin") ? "super" : (r.includes("owner") || r.includes("toggles") || r.includes("connect") || r.includes("integrations") || r.includes("reports")) ? "owner" : "agent";
  for (const route of APP_ROUTES) {
    const fails = [];
    try {
      await page.goto(BASE + "/", { waitUntil: "load", timeout: 30000 });
      await page.evaluate((role) => localStorage.setItem("reos_role", role), roleFor(route));
      await page.goto(BASE + route, { waitUntil: "load", timeout: 30000 });
      await page.waitForTimeout(700);
      const menuH = await page.evaluate(() => Math.round(document.getElementById("menuBtn")?.getBoundingClientRect().height || 0));
      if (menuH < 44) fails.push(`menuBtn=${menuH}px`);
      await page.tap("#menuBtn");
      await page.waitForTimeout(450);
      const open = await page.evaluate(() => {
        const d = document.getElementById("appDrawer");
        const els = [...document.querySelectorAll(".app-drawer a.nav, .app-drawer .quick-actions a, .app-drawer button, .app-drawer .setup-pill")]
          .filter((el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.display !== "none"; });
        return {
          isOpen: !!d?.classList.contains("open"),
          expanded: document.getElementById("menuBtn")?.getAttribute("aria-expanded"),
          locked: document.body.classList.contains("drawer-open") && getComputedStyle(document.body).overflow === "hidden",
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          visibleLinks: els.length,
          small: els.map((el) => Math.round(el.getBoundingClientRect().height)).filter((h) => h < 44),
          bottomBar: !!document.querySelector(".app-bottomnav"),
        };
      });
      if (!open.isOpen) fails.push("drawer-not-open");
      if (open.expanded !== "true") fails.push(`aria-expanded=${open.expanded}`);
      if (!open.locked) fails.push("no-scroll-lock");
      if (open.overflow > 0) fails.push(`overflow=${open.overflow}px`);
      if (!open.visibleLinks) fails.push("no-drawer-links");
      if (open.small.length) fails.push(`drawer-tap<44:${open.small.length}`);
      if (open.bottomBar) fails.push("bottom-bar-still-present");
      // Esc closes + focus returns to menu button
      await page.keyboard.press("Escape");
      await page.waitForTimeout(400);
      const afterEsc = await page.evaluate(() => ({
        closed: !document.getElementById("appDrawer")?.classList.contains("open"),
        unlocked: !document.body.classList.contains("drawer-open"),
        focus: document.activeElement?.id || "",
      }));
      if (!afterEsc.closed) fails.push("esc-not-closed");
      if (!afterEsc.unlocked) fails.push("esc-still-locked");
      if (afterEsc.focus !== "menuBtn") fails.push(`focus=${afterEsc.focus || "none"}`);
      // Backdrop tap closes
      await page.tap("#menuBtn");
      await page.waitForTimeout(450);
      await page.tap("#appDrawerBack", { position: { x: size.w - 16, y: 300 } });
      await page.waitForTimeout(400);
      const afterBack = await page.evaluate(() => !document.getElementById("appDrawer")?.classList.contains("open") && !document.body.classList.contains("drawer-open"));
      if (!afterBack) fails.push("backdrop-not-closed");
    } catch (e) {
      fails.push("ERR:" + String(e).slice(0, 120));
    }
    const pass = fails.length === 0;
    pass ? drawerPass++ : drawerFail++;
    drawerResults.push({ route, size: size.w, pass, fails });
    console.log(`${pass ? "PASS" : "FAIL"} drawer ${size.w} ${route}${fails.length ? "  [" + fails.join("; ") + "]" : ""}`);
  }
  await ctx.close();
}
await browser.close();

console.log(`\n== GATE: ${combosPass} PASS / ${combosFail} FAIL of ${results.length} combos ==`);
console.log(`== DRAWER: ${drawerPass} PASS / ${drawerFail} FAIL of ${drawerResults.length} checks ==`);
console.log("== Small tap targets (touch sizes), aggregated ==");
for (const [k, v] of [...failElements.entries()].sort((a, b) => b[1].count - a[1].count)) {
  console.log(`  ${v.h}px x${v.count} on ${v.pages.size} routes — ${v.sample}`);
}
writeFileSync(OUTDIR + "gate-results.json", JSON.stringify({ combos: results, drawer: drawerResults }, null, 1));
process.exit(combosFail || drawerFail ? 1 : 0);
