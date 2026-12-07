import puppeteer from "puppeteer-core";
const CHROME = "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome";
const b = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox","--disable-gpu"] });
const p = await b.newPage();
const pages = [["home","/"],["maharaja","/project/maharaja-themed-mansion/"],["swarn","/project/swarn-nagari-vistar/"]];
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
for (const [n,u] of pages) { await p.goto("http://localhost:8821"+u, { waitUntil: "networkidle0" }); await new Promise(r=>setTimeout(r,500)); await p.screenshot({ path: `../qc/audit-after-${n}-mobile.png` }); }
await p.setViewport({ width: 1440, height: 900 });
for (const [n,u] of pages) { await p.goto("http://localhost:8821"+u, { waitUntil: "networkidle0" }); await new Promise(r=>setTimeout(r,500)); await p.screenshot({ path: `../qc/audit-after-${n}-desktop.png` }); }
await b.close(); console.log("done");
