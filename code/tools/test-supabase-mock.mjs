// RE OS — Supabase connect flow MOCK test (no real keys — the flow is stubbed to prove "ready").
// Run: node test-supabase-mock.mjs
// What it proves:
//  1. POST goes to the right URL (/rest/v1/leads) with apikey + Bearer headers
//  2. Body carries ONLY SERVER_COLUMNS (allowlist) — never extra fields (Shivaaye lesson)
//  3. The panel itself rejects a secret/service key (fetch never runs)
//  4. Honest notes on server/network errors; data stays safe on the device
//  5. schema.sql leads columns cover SERVER_COLUMNS
//  6. Visits + lead-events sync (append-only INSERT, allowlist, same guards)
import { build } from "esbuild";
import { readFileSync } from "node:fs";

await build({
  entryPoints: ["../website/src/scripts/store.ts", "../website/src/scripts/ui.ts"],
  bundle: true, format: "esm", outdir: ".tmp-bundle", logLevel: "silent",
});
const store = await import("./.tmp-bundle/store.js");

globalThis.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = v; }, removeItem(k) { delete this._d[k]; } };

let pass = 0, fail = 0;
const t = (name, cond, extra = "") => { cond ? (pass++, console.log(`  PASS ${name}`)) : (fail++, console.log(`  FAIL ${name} ${extra}`)); };

const s = store.defaultState();
const lead = store.addLead(s, { name: "Mock Test", phone: "9812345678", budget: "₹50–75 Lakh", timeline: "1–3 months", property: "vedic-villa", message: "corner plot", source: "Website" }).lead;

// --- 1+2: sahi request shape ---
let captured = null;
globalThis.fetch = async (url, opts) => {
  captured = { url, opts };
  return { ok: true, status: 201, text: async () => "" };
};
s.connect.supabaseUrl = "https://testproj.supabase.co/";
s.connect.supabaseKey = "sb_publishable_testkey123";
const okRes = await store.syncLeadToSupabase(s, lead);
t("Mock sync success", okRes.ok === true, okRes.note);
t("URL sahi (/rest/v1/leads, trailing slash saaf)", captured?.url === "https://testproj.supabase.co/rest/v1/leads", captured?.url);
t("Method POST", captured?.opts?.method === "POST");
t("apikey header", captured?.opts?.headers?.apikey === "sb_publishable_testkey123");
t("Authorization Bearer", captured?.opts?.headers?.Authorization === "Bearer sb_publishable_testkey123");
t("Prefer return=minimal", captured?.opts?.headers?.Prefer === "return=minimal");
const body = JSON.parse(captured.opts.body);
const bodyKeys = Object.keys(body).sort();
const allow = [...store.SERVER_COLUMNS].sort();
t("Body sirf SERVER_COLUMNS (allowlist)", JSON.stringify(bodyKeys) === JSON.stringify(allow), `body=${bodyKeys} allow=${allow}`);
t("client_id = pinkwall", body.client_id === "pinkwall");
t("visit_at null jab visit nahi", body.visit_at === null);
t("lastSyncAt set hua", !!s.connect.lastSyncAt);

// --- 3: secret key reject (fetch nahi chalta) ---
let fetchCalled = false;
globalThis.fetch = async () => { fetchCalled = true; return { ok: true, status: 201, text: async () => "" }; };
s.connect.supabaseKey = "service_role_secret_xyz";
const secRes = await store.syncLeadToSupabase(s, lead);
t("Secret key reject", secRes.ok === false && /publishable/i.test(secRes.note), secRes.note);
t("Secret key par fetch nahi chala", fetchCalled === false);

// --- 4a: server error ---
s.connect.supabaseKey = "sb_publishable_testkey123";
globalThis.fetch = async () => ({ ok: false, status: 401, text: async () => "JWT expired" });
const errRes = await store.syncLeadToSupabase(s, lead);
t("Server error imaandaar note", errRes.ok === false && /401/.test(errRes.note), errRes.note);

// --- 4b: network error ---
globalThis.fetch = async () => { throw new Error("ECONNREFUSED"); };
const netRes = await store.syncLeadToSupabase(s, lead);
t("Network error imaandaar note", netRes.ok === false && /Network error/.test(netRes.note), netRes.note);

// --- 4c: bina keys ---
s.connect.supabaseUrl = ""; s.connect.supabaseKey = "";
const noKey = await store.syncLeadToSupabase(s, lead);
t("Bina keys fail + saaf note", noKey.ok === false && /not connected/i.test(noKey.note));

// --- 5: schema.sql columns ⊇ SERVER_COLUMNS ---
const sql = readFileSync("../supabase/schema.sql", "utf8");
const leadsBlock = sql.match(/create table if not exists public\.leads \(([\s\S]*?)\);/i)?.[1] || "";
const missing = store.SERVER_COLUMNS.filter((c) => !new RegExp(`(^|\\n)\\s*${c}\\s`, "i").test(leadsBlock));
t("Schema leads table me saare SERVER_COLUMNS", missing.length === 0, `missing: ${missing.join(",")}`);
t("Schema me RLS + anon INSERT-only policy", /enable row level security/i.test(sql) && /for insert to anon/i.test(sql));
t("Schema me client seed (pinkwall)", /'pinkwall'/.test(sql));

// --- 6: visits + lead-events sync ---
s.connect.supabaseUrl = "https://testproj.supabase.co";
s.connect.supabaseKey = "sb_publishable_testkey123";
store.bookVisit(s, lead, new Date(Date.now() + 86400000).toISOString());
let capturedV = null;
globalThis.fetch = async (url, opts) => { capturedV = { url, opts }; return { ok: true, status: 201, text: async () => "" }; };
const vRes = await store.syncVisitToSupabase(s, lead);
t("Visit sync success", vRes.ok === true, vRes.note);
t("Visit URL sahi (/rest/v1/visits)", capturedV?.url === "https://testproj.supabase.co/rest/v1/visits", capturedV?.url);
const vBody = JSON.parse(capturedV.opts.body);
t("Visit body sirf VISIT_COLUMNS", JSON.stringify(Object.keys(vBody).sort()) === JSON.stringify([...store.VISIT_COLUMNS].sort()), JSON.stringify(vBody));
t("Visit body client_id + lead_id", vBody.client_id === "pinkwall" && vBody.lead_id === lead.id && vBody.status === "booked");

let capturedE = null;
globalThis.fetch = async (url, opts) => { capturedE = { url, opts }; return { ok: true, status: 201, text: async () => "" }; };
const ev = lead.events[lead.events.length - 1];
const eRes = await store.syncLeadEventToSupabase(s, lead.id, ev);
t("Event sync success", eRes.ok === true, eRes.note);
t("Event URL sahi (/rest/v1/lead_events)", capturedE?.url === "https://testproj.supabase.co/rest/v1/lead_events", capturedE?.url);
const eBody = JSON.parse(capturedE.opts.body);
t("Event body sirf EVENT_COLUMNS", JSON.stringify(Object.keys(eBody).sort()) === JSON.stringify([...store.EVENT_COLUMNS].sort()), JSON.stringify(eBody));
t("Event body type/text/created_at", eBody.type === ev.type && eBody.text === ev.text && eBody.created_at === ev.at);

// secret key par visits/events fetch bhi nahi chalta
let fetchCalled2 = false;
globalThis.fetch = async () => { fetchCalled2 = true; return { ok: true, status: 201, text: async () => "" }; };
s.connect.supabaseKey = "service_role_secret_xyz";
const vSec = await store.syncVisitToSupabase(s, lead);
const eSec = await store.syncLeadEventToSupabase(s, lead.id, ev);
t("Visit/Event secret key reject", vSec.ok === false && eSec.ok === false && fetchCalled2 === false);

// bina keys par dono imaandaar fail
s.connect.supabaseUrl = ""; s.connect.supabaseKey = "";
const vNo = await store.syncVisitToSupabase(s, lead);
const eNo = await store.syncLeadEventToSupabase(s, lead.id, ev);
t("Visit/Event bina keys fail + saaf note", vNo.ok === false && eNo.ok === false && /not connected/i.test(vNo.note) && /not connected/i.test(eNo.note));

// schema me naye policies + project_prices
t("Schema: lead_events + visits anon INSERT policies", /anon insert lead_events/.test(sql) && /anon insert visits/.test(sql));
t("Schema: project_prices table + anon read", /project_prices/.test(sql) && /anon read project_prices/.test(sql));

console.log(`\nSupabase mock tests: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
