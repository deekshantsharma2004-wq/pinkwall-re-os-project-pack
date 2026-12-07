// DEVIL'S ADVOCATE — USE-IT round attack (6 Dec 2026).
// Rapid interactions, corrupt storage, XSS lead, 60+ leads, compare/fav abuse, chart hammering.
import puppeteer from "puppeteer-core";

const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = process.env.BASE || "http://localhost:8821";
let pass = 0, fail = 0;
const t = (name, cond, extra = "") => { cond ? (pass++, console.log(`  PASS ${name}`)) : (fail++, console.log(`  FAIL ${name} ${extra}`)); };
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
const jsErrors = [];
page.on("pageerror", (e) => jsErrors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") jsErrors.push(m.text()); });
page.on("dialog", async (d) => { await d.dismiss(); });

const H = 3600000, now = Date.now();
function seedScript(n) {
  const leads = [];
  for (let i = 0; i < n; i++) {
    const created = new Date(now - (i + 2) * H).toISOString();
    leads.push({
      id: `da-${i}`, name: i === 3 ? `<img src=x onerror="window.__xss=1">` : `Attack Lead ${i}`,
      phone: `98110${String(10000 + i).slice(-5)}`, property: i % 2 ? "Vedic Villa" : "Swarn Nagari Vistar",
      budget: "₹50–75 lakh", source: "Website", stage: ["New", "Contacted", "Qualified"][i % 3],
      agentId: "team", createdAt: created, stageChangedAt: created, lastCallAt: null, callCount: 0,
      visitAt: i === 5 ? new Date(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) + "T12:00:00+05:30").toISOString() : null, visitStatus: i === 5 ? "booked" : null, // IST-today noon — deterministic at any run time (was now+2h, flaked after 22:00 IST)
      replyAt: null, events: [{ at: created, type: "created", text: "Enquiry received (Website)" }],
      timeline: "Within 3 months", notes: "",
    });
  }
  return {
    leads,
    agents: [{ id: "team", name: "Pinkwall Sales Team", phone: "" }],
    settings: { waNumber: "919251220418", monthlySpend: 25000, projectPrices: {}, lastExportAt: null, features: {} },
    audit: [],
  };
}

await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });

// 1) Corrupt favourites/compare storage → no crash, honest empty
await page.goto(`${BASE}/projects/`, { waitUntil: "networkidle0" });
await page.evaluate(() => { localStorage.setItem("reos_favourites_v1", "{{broken"); localStorage.setItem("reos_compare_v1", "42"); });
await page.reload({ waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 500));
const corruptOk = await page.evaluate(() => {
  const c = document.getElementById("favCount");
  return c && c.hidden && !document.querySelector("[data-fav].on");
});
t("Corrupt fav/compare storage: no crash, counts hidden", corruptOk);

// 2) Rapid favourite toggling x10 on same card → ends consistent (even = off)
for (let i = 0; i < 10; i++) { await page.tap('[data-fav="vedic-villa"]'); await new Promise((r) => setTimeout(r, 60)); }
const rapidFav = await page.evaluate(() => {
  const stored = JSON.parse(localStorage.getItem("reos_favourites_v1") || "[]");
  return !stored.includes("vedic-villa") && document.querySelector('[data-fav="vedic-villa"]')?.getAttribute("aria-pressed") === "false";
});
t("Rapid fav x10: consistent end state", rapidFav);

// 3) Compare abuse: pick all 7 rapidly → cap 3 holds, bar sane
await page.evaluate(() => {
  document.querySelectorAll("[data-compare]").forEach((b) => b.click());
});
await new Promise((r) => setTimeout(r, 400));
const capOk = await page.evaluate(() => {
  const stored = JSON.parse(localStorage.getItem("reos_compare_v1") || "[]");
  return stored.length === 3 && document.getElementById("compareBarTxt")?.textContent?.includes("3 selected");
});
t("Compare abuse: 7 rapid picks → cap 3", capOk);

// 4) Compare with garbage URL params → falls back honestly, no crash
await page.goto(`${BASE}/compare/?p=evil-slug,,<script>`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 500));
const garbageOk = await page.evaluate(() => document.body.innerText.includes("Pick 2 projects to compare") || document.body.innerText.includes("Compare Projects"));
t("Compare garbage ?p=: honest fallback, no crash", garbageOk);

// 5) Saved page with corrupt storage → empty state
await page.evaluate(() => localStorage.setItem("reos_favourites_v1", "not json at all"));
await page.goto(`${BASE}/saved/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 500));
const savedCorrupt = await page.evaluate(() => document.getElementById("savedEmpty")?.style.display === "block");
t("Saved page corrupt storage: honest empty", savedCorrupt);

// 6) 65 leads + XSS lead: CRM renders, XSS inert, saved views filter
await page.evaluate((st) => { localStorage.setItem("reos_pilot_v1", JSON.stringify(st)); localStorage.setItem("reos_role", "agent"); }, seedScript(65));
await page.goto(`${BASE}/crm/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 900));
const xssOk = await page.evaluate(() => {
  const cards = document.querySelectorAll(".lead-card").length;
  return cards > 0 && !window.__xss && !document.querySelector(".lead-card img[src='x']");
});
t("65 leads + XSS lead: board renders, XSS inert", xssOk);
await page.evaluate(() => { document.querySelector('[data-f="visitstoday"]')?.click(); });
await new Promise((r) => setTimeout(r, 400));
const visitsFilter = await page.evaluate(() => {
  const cards = [...document.querySelectorAll(".lead-card")];
  return cards.length === 1 && cards[0].textContent.includes("Attack Lead 5");
});
t("Visits Today view: exactly today's visit", visitsFilter);
await page.evaluate(() => { document.querySelector('[data-f="all"]')?.click(); });

// 7) Chart hammering: toggle 7/30/90 x9 fast → final 90 state correct, no error
await page.evaluate(() => localStorage.setItem("reos_role", "owner"));
await page.goto(`${BASE}/owner/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));
await page.evaluate(() => {
  for (let i = 0; i < 9; i++) document.querySelector(`[data-days="${[7, 30, 90][i % 3]}"]`)?.click();
});
await new Promise((r) => setTimeout(r, 400));
const chartOk = await page.evaluate(() => {
  const txt = document.getElementById("evChart")?.innerText || "";
  const onBtn = document.querySelector(".ev-btn.on")?.dataset.days;
  return onBtn === "90" && txt.includes("weekly bars") && txt.includes("65 enquiries");
});
t("Chart hammer x9: ends on 90d weekly, totals real (65)", chartOk);

// 8) Speed gauge with zero calls among 65 leads → honest "No call data yet"
const gaugeOk = await page.evaluate(() => (document.getElementById("speedGauge")?.innerText || "").includes("No call data yet"));
t("Speed gauge: 0 calls = honest empty, no fake %", gaugeOk);

// 9) Agent deadline banner: oldest overdue named, no banner when nothing urgent
await page.evaluate(() => localStorage.setItem("reos_role", "agent"));
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 700));
const bannerOk = await page.evaluate(() => {
  const b = document.getElementById("deadlineBanner")?.innerText || "";
  return b.includes("First deadline") && b.includes("Attack Lead 64") || b.includes("waiting");
});
t("Deadline banner: oldest overdue surfaced", bannerOk, await page.evaluate(() => document.getElementById("deadlineBanner")?.innerText || "EMPTY"));
await page.evaluate(() => localStorage.setItem("reos_pilot_v1", JSON.stringify({ leads: [], agents: [{ id: "team", name: "Pinkwall Sales Team", phone: "" }], settings: { waNumber: "919251220418", monthlySpend: 25000, projectPrices: {}, lastExportAt: null, features: {} }, audit: [] })));
await page.reload({ waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 600));
const noBanner = await page.evaluate(() => (document.getElementById("deadlineBanner")?.innerHTML || "") === "");
t("Deadline banner: zero data = no banner", noBanner);

// 10) Lenis: programmatic scroll still lands at bottom (gate compatibility)
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));
const scrollOk = await page.evaluate(async () => {
  window.scrollTo(0, document.documentElement.scrollHeight);
  await new Promise((r) => setTimeout(r, 600));
  return window.scrollY > document.documentElement.scrollHeight - innerHeight - 80;
});
t("Lenis: window.scrollTo(bottom) still works", scrollOk);

// 11) Reduced motion: Lenis must not init (emulate via CDP)
const cdp = await page.createCDPSession();
await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
await page.goto(`${BASE}/projects/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));
const rmOk = await page.evaluate(() => !window.__lenis && !document.documentElement.classList.contains("lenis-on"));
t("Reduced motion: Lenis fully off", rmOk);
await cdp.send("Emulation.setEmulatedMedia", { features: [] });

// 12) Agent zero-state: corrupt storage → hero + guide still render, no crash
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await page.evaluate(() => { localStorage.setItem("reos_pilot_v1", "{{not json"); localStorage.setItem("reos_role", "agent"); });
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));
const corruptAgent = await page.evaluate(() => {
  const hero = document.getElementById("agentHero");
  const guide = document.getElementById("firstGuide");
  const setup = document.getElementById("heroSetupText")?.textContent || "";
  return !!hero && !!guide && !guide.hidden && setup.includes("0 of 2");
});
t("Agent zero corrupt storage: hero+guide render, setup 0/2", corruptAgent);

// 13) Rapid copy clicks x8 → same URL, no error, toast sane
await page.evaluate(() => {
  window.__copied = "";
  window.__copyN = 0;
  try {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (txt) => { window.__copied = txt; window.__copyN++; } }, configurable: true });
  } catch { /* fallback toast path */ }
});
for (let i = 0; i < 8; i++) { await page.evaluate(() => document.getElementById("copySiteBtn")?.click()); await new Promise((r) => setTimeout(r, 60)); }
await new Promise((r) => setTimeout(r, 400));
const rapidCopy = await page.evaluate(() => ({ copied: window.__copied || "", n: window.__copyN || 0, toast: document.getElementById("toast")?.textContent || "" }));
t("Rapid copy x8: consistent URL + toast", (rapidCopy.copied.startsWith("http") && rapidCopy.n >= 1) || /Website link/.test(rapidCopy.toast), JSON.stringify(rapidCopy));

// 14) Zero → enquiry transition (injected lead): guide hides, list + hero intact
await page.evaluate((st) => { localStorage.setItem("reos_pilot_v1", JSON.stringify(st)); localStorage.setItem("reos_role", "agent"); }, seedScript(1));
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));
const transitionOk = await page.evaluate(() => {
  const g = document.getElementById("firstGuide");
  const hidden = !!g && (g.hidden || getComputedStyle(g).display === "none");
  const listHas = document.getElementById("morningList")?.innerText.includes("Attack Lead 0");
  const hero = !!document.getElementById("agentHero");
  const sub = document.getElementById("greetSub")?.textContent || "";
  return hidden && listHas && hero && !sub.includes("pipeline is ready");
});
t("Zero→enquiry: guide hides, list shows lead, hero intact", transitionOk);

// 15) 360px: hero + quick grid no overflow (fresh zero state)
await page.evaluate(() => { localStorage.clear(); localStorage.setItem("reos_role", "agent"); });
await page.setViewport({ width: 360, height: 740, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));
const ov360 = await page.evaluate(() => {
  const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  const hero = document.getElementById("agentHero")?.getBoundingClientRect();
  const ring = document.getElementById("setupRing")?.getBoundingClientRect();
  return { overflow, heroRight: hero ? Math.round(hero.right) : -1, ringRight: ring ? Math.round(ring.right) : -1, vw: window.innerWidth };
});
t("360px: zero overflow, hero+ring inside viewport", ov360.overflow <= 0 && ov360.heroRight <= ov360.vw && ov360.ringRight <= ov360.vw, JSON.stringify(ov360));

// 16) Reduced motion on Agent: hero content visible without animation
await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 600));
const rmAgent = await page.evaluate(() => {
  const h = document.getElementById("greetTitle");
  const g = document.getElementById("firstGuide");
  return !!h && getComputedStyle(h).opacity === "1" && !!g && !g.hidden;
});
t("Reduced motion: Agent hero+guide visible", rmAgent);
await cdp.send("Emulation.setEmulatedMedia", { features: [] });

// 17) Drawer rapid open/close x10 → ends closed, no stuck scroll-lock
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await page.evaluate(() => { localStorage.clear(); localStorage.setItem("reos_role", "agent"); });
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 700));
for (let i = 0; i < 10; i++) {
  await page.evaluate(() => document.getElementById("menuBtn")?.click());
  await new Promise((r) => setTimeout(r, 50));
  if (i % 2) await page.keyboard.press("Escape"); else await page.evaluate(() => document.getElementById("appDrawerBack")?.click());
  await new Promise((r) => setTimeout(r, 50));
}
await new Promise((r) => setTimeout(r, 400));
const rapidDrawer = await page.evaluate(() => ({
  closed: !document.getElementById("appDrawer")?.classList.contains("open"),
  unlocked: !document.body.classList.contains("drawer-open"),
  expanded: document.getElementById("menuBtn")?.getAttribute("aria-expanded"),
}));
t("Drawer rapid x10: ends closed + unlocked", rapidDrawer.closed && rapidDrawer.unlocked && rapidDrawer.expanded === "false", JSON.stringify(rapidDrawer));

// 18) Resize across breakpoint with drawer open → auto-close + unlock; phone menu still works after
await page.evaluate(() => document.getElementById("menuBtn")?.click());
await new Promise((r) => setTimeout(r, 400));
await page.setViewport({ width: 1440, height: 900 });
await new Promise((r) => setTimeout(r, 500));
const resizeState = await page.evaluate(() => ({
  closed: !document.getElementById("appDrawer")?.classList.contains("open"),
  unlocked: !document.body.classList.contains("drawer-open"),
}));
t("Resize to laptop with drawer open: auto-closed + unlocked", resizeState.closed && resizeState.unlocked, JSON.stringify(resizeState));
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await new Promise((r) => setTimeout(r, 400));
await page.evaluate(() => document.getElementById("menuBtn")?.click());
await new Promise((r) => setTimeout(r, 400));
t("Resize back to phone: drawer opens again", await page.evaluate(() => document.getElementById("appDrawer")?.classList.contains("open")));
await page.keyboard.press("Escape");
await new Promise((r) => setTimeout(r, 300));

// 19) Corrupt dock state key → expanded default, toggle still works, no crash
await page.setViewport({ width: 1440, height: 900 });
await page.evaluate(() => localStorage.setItem("reos_dock_collapsed", "{{garbage"));
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 700));
const corruptDock = await page.evaluate(() => ({
  expanded: document.documentElement.dataset.dock !== "collapsed",
  sideW: Math.round(document.querySelector(".app-side")?.getBoundingClientRect().width || 0),
}));
t("Corrupt dock key: expanded default", corruptDock.expanded && corruptDock.sideW > 200, JSON.stringify(corruptDock));
await page.evaluate(() => document.getElementById("dockToggle")?.click());
await new Promise((r) => setTimeout(r, 400));
t("Corrupt dock key: toggle still collapses", await page.evaluate(() => document.documentElement.dataset.dock === "collapsed" && localStorage.getItem("reos_dock_collapsed") === "1"));
await page.evaluate(() => localStorage.removeItem("reos_dock_collapsed"));

// 20) XSS lead name in Agent detail panel → escaped, script inert
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.evaluate((st) => { localStorage.setItem("reos_pilot_v1", JSON.stringify(st)); localStorage.setItem("reos_role", "agent"); }, seedScript(5));
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 800));
const xssDetail = await page.evaluate(() => {
  const row = document.querySelector('[data-select="da-3"]');
  if (row) row.click();
  const d = document.getElementById("leadDetail");
  return {
    hasRow: !!row,
    fired: !!window.__xss,
    escaped: (d?.innerHTML || "").includes("&lt;img"),
    badImg: !!d?.querySelector("img[src='x']"),
    nameText: d?.querySelector(".dh-name")?.textContent || "",
  };
});
t("XSS detail panel: escaped, inert, name as text", xssDetail.hasRow && !xssDetail.fired && xssDetail.escaped && !xssDetail.badImg && xssDetail.nameText.includes("<img"), JSON.stringify(xssDetail));

// 21) 65 leads: tabs cap + detail renders + counts sane
await page.evaluate((st) => { localStorage.setItem("reos_pilot_v1", JSON.stringify(st)); localStorage.setItem("reos_role", "agent"); }, seedScript(65));
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 900));
await page.evaluate(() => document.querySelector('[data-tab="overdue"]')?.click());
await new Promise((r) => setTimeout(r, 500));
const bulkTabs = await page.evaluate(() => {
  const rows = document.querySelectorAll("#morningList .morning-row").length;
  const txt = document.getElementById("morningList")?.innerText || "";
  const detail = document.getElementById("leadDetail")?.innerText || "";
  const cnt = document.querySelector('[data-tab-cnt="overdue"]')?.textContent || "";
  return { rows, capNote: txt.includes("Showing first"), detailOk: detail.length > 20, cnt };
});
t("65 leads: overdue tab capped at 10 + honest note, detail renders", bulkTabs.rows === 10 && bulkTabs.capNote && bulkTabs.detailOk && Number(bulkTabs.cnt) > 10, JSON.stringify(bulkTabs));

// 22) Reduced motion: drawer still opens/closes (no transition dependence)
await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 600));
await page.evaluate(() => document.getElementById("menuBtn")?.click());
await new Promise((r) => setTimeout(r, 300));
const rmDrawerOpen = await page.evaluate(() => document.getElementById("appDrawer")?.classList.contains("open"));
await page.keyboard.press("Escape");
await new Promise((r) => setTimeout(r, 300));
const rmDrawerClosed = await page.evaluate(() => !document.getElementById("appDrawer")?.classList.contains("open"));
t("Reduced motion: drawer opens + Esc closes", rmDrawerOpen && rmDrawerClosed);
await cdp.send("Emulation.setEmulatedMedia", { features: [] });

t("Zero JS errors across all attacks", jsErrors.length === 0, jsErrors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\nDevil's Advocate (USE-IT): ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
