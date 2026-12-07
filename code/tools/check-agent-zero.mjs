// Standalone Agent zero-state check (same assertions as Flow 12, fast subset).
import puppeteer from "puppeteer-core";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const BASE = process.env.BASE || "http://localhost:8821";
let pass = 0, fail = 0;
const t = (name, cond, extra = "") => { cond ? (pass++, console.log(`  PASS ${name}`)) : (fail++, console.log(`  FAIL ${name} ${extra}`)); };
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 180000, args: ["--no-sandbox", "--disable-gpu"] });
const page = await browser.newPage();
const jsErrors = [];
page.on("pageerror", (e) => jsErrors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") jsErrors.push(m.text()); });

await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await page.goto(`${BASE}/`, { waitUntil: "networkidle0" });
await page.evaluate(() => { localStorage.clear(); localStorage.setItem("reos_role", "agent"); });
await page.goto(`${BASE}/agent/`, { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 900));
const z = await page.evaluate(() => {
  const expectedDate = new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return {
    hero: !!document.getElementById("agentHero"),
    date: document.getElementById("heroDate")?.textContent || "",
    expectedDate,
    greet: document.getElementById("greetTitle")?.textContent || "",
    sub: document.getElementById("greetSub")?.textContent || "",
    setup: document.getElementById("heroSetupText")?.textContent || "",
    ring: document.getElementById("setupRingNum")?.textContent || "",
    steps: document.getElementById("heroSetupSteps")?.innerText || "",
    tiles: [...document.querySelectorAll("#quickActions .qa-tile")].map((el) => el.getAttribute("href") || (el.hasAttribute("data-copy-site") ? "COPY" : "?")),
    guideVisible: (() => { const g = document.getElementById("firstGuide"); return !!g && !g.hidden; })(),
    schedCta: !!document.querySelector('#todaySchedule a[href="/book-visit/"]'),
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
});
t("hero present", z.hero);
t("IST date exact", z.date === z.expectedDate, `"${z.date}" vs "${z.expectedDate}"`);
t("greeting", /Good (morning|afternoon|evening)/.test(z.greet), z.greet);
t("launch line", z.sub.includes("Your pipeline is ready"), z.sub);
t("setup 0/2", z.setup.includes("0 of 2 complete") && z.ring === "0/2", `${z.setup} ${z.ring}`);
t("steps", z.steps.includes("Database connection") && z.steps.includes("WhatsApp auto-send"), z.steps.slice(0, 80));
t("6 tiles routes", JSON.stringify(z.tiles) === JSON.stringify(["/crm/", "/calendar/", "/book-visit/", "/projects/", "/emi-calculator/", "COPY"]), JSON.stringify(z.tiles));
t("guide visible", z.guideVisible);
t("schedule CTA", z.schedCta);
t("overflow 0 @390", z.overflow <= 0, `ov=${z.overflow}`);
await page.evaluate(() => {
  window.__copied = "";
  try { Object.defineProperty(navigator, "clipboard", { value: { writeText: async (txt) => { window.__copied = txt; } }, configurable: true }); } catch {}
});
await page.click("#copySiteBtn");
await new Promise((r) => setTimeout(r, 500));
const cp = await page.evaluate(() => ({ copied: window.__copied || "", toast: document.getElementById("toast")?.textContent || "" }));
t("copy works", cp.copied.startsWith("http") || /Website link/.test(cp.toast), JSON.stringify(cp));
t("JS errors 0", jsErrors.length === 0, jsErrors.slice(0, 2).join(" | "));
await browser.close();
console.log(`\nAgent zero check: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
