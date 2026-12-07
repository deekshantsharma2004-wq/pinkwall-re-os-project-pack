// RE OS Pilot — logic tests (Node, via an esbuild TS bundle).
// Run: node test-logic.mjs  (builds the bundle first, then runs all tests)
import { build } from "esbuild";
import { writeFileSync } from "node:fs";

await build({
  entryPoints: ["../website/src/scripts/store.ts", "../website/src/scripts/ui.ts"],
  bundle: true,
  format: "esm",
  outdir: ".tmp-bundle",
  logLevel: "silent",
});
const store = await import("./.tmp-bundle/store.js");
const ui = await import("./.tmp-bundle/ui.js");

// localStorage shim (for store.loadState — we use defaultState directly)
globalThis.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = v; }, removeItem(k) { delete this._d[k]; } };

let pass = 0, fail = 0;
function t(name, cond, extra = "") {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; console.log(`  FAIL ${name} ${extra}`); }
}

console.log("== UI helpers ==");
t("EMI ₹40L/8.5%/20y = ₹34,713", Math.round(ui.calcEMI(4000000, 8.5, 20)) === 34713, `got ${ui.calcEMI(4000000, 8.5, 20)}`);
t("EMI khali input par NaN nahi", ui.calcEMI(0, 0, 0) === 0 && isFinite(ui.calcEMI(NaN, NaN, NaN)));
t("Phone: 10-digit 6-9 valid", ui.isValidIndianMobile("9812345670"));
t("Phone: +91 prefix normalize", ui.isValidIndianMobile("+91 98123 45670"));
t("Phone: 5 se shuru invalid", !ui.isValidIndianMobile("5812345670"));
t("Phone: 11-digit invalid", !ui.isValidIndianMobile("98123456701"));
t("Phone: all-zero invalid", !ui.isValidIndianMobile("0000000000"));
t("XSS escape", ui.escapeHtml('<img src=x onerror=alert(1)>') === "&lt;img src=x onerror=alert(1)&gt;");
t("CSV formula guard", ui.csvCell("=SUM(A1)").startsWith('"\'='));
t("fmtINR Indian format", ui.fmtINR(5000000) === "₹50,00,000", ui.fmtINR(5000000));
t("Honeypot: khaali = human", ui.honeypotFilled("") === false && ui.honeypotFilled(null) === false && ui.honeypotFilled(undefined) === false);
t("Honeypot: sirf spaces = human", ui.honeypotFilled("   ") === false);
t("Honeypot: bhara hua = bot", ui.honeypotFilled("http://spam.example") === true && ui.honeypotFilled("x") === true);

console.log("== Store logics ==");
// No seed data anymore (founder order 5 Dec 2026) — tests create their own leads.
const s = store.defaultState();
t("Fresh state: 0 leads (koi seed nahi)", s.leads.length === 0, `got ${s.leads.length}`);
t("Fresh state: default team entry", s.agents.length === 1 && s.agents[0].name === "Pinkwall Sales Team");

const rakesh = store.addLead(s, { name: "Rakesh Sharma", phone: "9812345670", budget: "₹50–75 Lakh", timeline: "1–3 months", property: "vedic-villa", source: "Website" }).lead;
rakesh.stage = "Qualified"; rakesh.callCount = 2; rakesh.replied = true; rakesh.brochureSeen = true;
rakesh.createdAt = new Date(Date.now() - 30 * 3600000).toISOString();
const sc = store.scoreLead(rakesh);
t("L1 Rakesh score >= 70 HOT", sc.score >= 70 && sc.band === "HOT", JSON.stringify(sc));
const kavita = store.addLead(s, { name: "Kavita Singh", phone: "9842345673", budget: "₹25–50 Lakh", timeline: "6+ months", property: "shyam-vatika", source: "Portal-99acres" }).lead;
kavita.createdAt = new Date(Date.now() - 30 * 3600000).toISOString(); // 30h bina call → overdue
t("L1 Kavita COLD/WARM (portal, 6+ months, no call)", store.scoreLead(kavita).band !== "HOT", JSON.stringify(store.scoreLead(kavita)));

// L5 duplicate merge
const before = s.leads.length;
const dup = store.addLead(s, { name: "Rakesh Sharma", phone: "+91 98123 45670", budget: "₹75 Lakh – 1 Cr", source: "Website" });
t("L5 duplicate merge (nayi lead nahi bani)", dup.merged === true && s.leads.length === before);
t("L5 merge me budget update", dup.lead.budget === "₹75 Lakh – 1 Cr");

// Nayi lead + L3 auto-reply + L2 drip
const fresh = store.addLead(s, { name: "Test Naya", phone: "9898989898", budget: "₹50–75 Lakh", timeline: "1–3 months", property: "vedic-villa", source: "Website" });
t("Nayi lead bani", fresh.merged === false && fresh.lead.stage === "New");
t("L3 auto-reply queue me gaya (fake sent nahi)", s.simQueue.some((m) => m.leadId === fresh.lead.id && m.kind === "auto-reply" && m.status === "queued"));
t("L3 koi fake sent nahi (activation se pehle)", !s.simQueue.some((m) => m.status === "sent"));
t("L2 drip queue bani (6 touches)", s.simQueue.filter((m) => m.leadId === fresh.lead.id && m.kind === "drip").length === 6);
t("L15 assignment agent mila", !!fresh.lead.agentId);

// N2 drip auto-pause
store.customerReplied(s, fresh.lead);
t("N2 jawab par drip pause", fresh.lead.dripPaused === true && s.simQueue.filter((m) => m.leadId === fresh.lead.id && m.kind === "drip").every((m) => m.status === "paused"));

// L4 visit booking + guards
const future = new Date(Date.now() + 2 * 86400000).toISOString();
const bk = store.bookVisit(s, fresh.lead, future);
t("Visit book hui", bk.ok === true && fresh.lead.stage === "Visit Booked");
t("L4 reminders queue (T-24h, T-2h)", s.simQueue.filter((m) => m.leadId === fresh.lead.id && (m.kind === "reminder-24h" || m.kind === "reminder-2h")).length === 2);
const past = store.bookVisit(s, fresh.lead, new Date(Date.now() - 3600000).toISOString());
t("Beeta time reject", past.ok === false);
const other = store.addLead(s, { name: "Doosra Banda", phone: "9876543210", property: "vedic-villa", source: "Website" }).lead;
const clash = store.bookVisit(s, other, future);
t("Double-booking guard (same project, same slot reject)", clash.ok === false, JSON.stringify(clash));
const otherProject = store.addLead(s, { name: "Doosra Project Banda", phone: "9876543211", property: "swarn-nagari-vistar", source: "Website" }).lead;
const noClash = store.bookVisit(s, otherProject, future);
t("Per-project slots (different project, same time OK)", noClash.ok === true, JSON.stringify(noClash));

// No-show chain
store.markVisit(s, fresh.lead, false);
t("No-show: count + rebook queue", fresh.lead.noShowCount === 1 && s.simQueue.some((m) => m.leadId === fresh.lead.id && m.kind === "noshow-rebook"));

// N1 repooling (needs 2 agents — test apna doosra agent jodta hai)
s.agents.push({ id: "ag-second", name: "Second Agent", phone: "9812345699" });
const old = store.addLead(s, { name: "Purana Bina Call", phone: "9765432109", source: "Website" }).lead;
old.createdAt = new Date(Date.now() - 5 * 3600000).toISOString();
t("N1 5h bina call = repool ready", store.repoolReady(old) === true);
const oldAgent = old.agentId;
const target = store.repool(s, old, "test");
t("N1 repool dusre agent ko", !!target && old.agentId !== oldAgent);
t("N1 audit log entry", s.audit.some((a) => a.what.includes("repool")));

// L8 morning list
const ml = store.morningList(s);
t("L8 morning list max 5", ml.length <= 5);
t("L8 overdue (Kavita 30h bina call) list me upar", ml.length > 0 && store.isOverdue(ml[0]) === true, ml.map((l) => l.name).join(","));

// L13 leak meter + L12 cost per visit
const leak = store.leakMeter(s);
t("L13 no-call count >= 1", leak.noCall >= 1, JSON.stringify(leak));
t("L13 estimate finite", isFinite(leak.estRupees) && leak.estRupees >= 0);
t("L12 cost-per-visit number", typeof store.costPerVisit(s) === "number");

// L14 toggle
store.setToggle(s, "drip", false, "test");
t("L14 toggle OFF", store.featureOn(s, "drip") === false);
t("L14 audit entry", s.audit[0].what.includes("OFF"));
t("Locked module hamesha OFF", store.featureOn(s, "reviewEngine") === false);
store.setToggle(s, "drip", true, "test");

// CSV export
const csv = store.leadsToCSV(s);
t("CSV header + rows", csv.startsWith('"Name"') && csv.split("\n").length === s.leads.length + 1);

// Supabase adapter guards
t("Secret key pehchan", store.looksLikeSecretKey("service_role_key_here") === true);
const syncRes = await store.syncLeadToSupabase(s, fresh.lead);
t("Bina keys sync imaandaar fail", syncRes.ok === false && /not connected/i.test(syncRes.note));

// Legacy purge (founder order 5 Dec 2026): purani TEST (sample) leads/team load par saaf,
// asal leads surakshit. Legacy state localStorage me likh kar loadState se prove.
const legacy = store.defaultState();
const legacyReal = store.addLead(legacy, { name: "Asal Banda", phone: "9811112222", source: "Website" }).lead;
legacy.leads.push({ ...legacyReal, id: "ld-oldtest", name: "Purana Test", phone: "9812345670", sample: true });
legacy.simQueue.push({ id: "msg-old", leadId: "ld-oldtest", kind: "drip", text: "x", scheduledFor: new Date().toISOString(), status: "queued", createdAt: new Date().toISOString() });
legacy.agents = [{ id: "ag-amit", name: "Amit", phone: "9800000001", sample: true }];
localStorage.setItem("reos_pilot_v1", JSON.stringify(legacy));
const s2 = store.loadState();
t("Legacy purge: TEST lead hati", s2.leads.length === 1 && s2.leads[0].id === legacyReal.id, `got ${s2.leads.map((l) => l.name).join(",")}`);
t("Legacy purge: TEST lead ke messages hate", s2.simQueue.every((m) => m.leadId === legacyReal.id));
t("Legacy purge: test team default se badli", s2.agents.length === 1 && s2.agents[0].name === "Pinkwall Sales Team");
localStorage.removeItem("reos_pilot_v1");

// Duplicate merge: same number par dobara enquiry = ek hi lead (nayi nahi banti)
const s3 = store.defaultState();
const first = store.addLead(s3, { name: "Pehla Banda", phone: "9812345670", source: "Website" }).lead;
const collide = store.addLead(s3, { name: "Pehla Banda", phone: "9812345670", budget: "₹75 Lakh – 1 Cr", source: "Website" });
t("Collision merge hua", collide.merged === true);
t("Collision: ek hi lead bachi", s3.leads.length === 1 && s3.leads[0].id === first.id);
t("Collision: budget merge-update", collide.lead.budget === "₹75 Lakh – 1 Cr");

// Rebook regression: purane reminders cancel, sirf naye 2 queued
const s4 = store.defaultState();
const bkLead = store.addLead(s4, { name: "Rebook Banda", phone: "9822223333", source: "Website" }).lead;
const t1 = new Date(Date.now() + 3 * 86400000).toISOString();
const t2 = new Date(Date.now() + 5 * 86400000).toISOString();
store.bookVisit(s4, bkLead, t1);
store.bookVisit(s4, bkLead, t2);
const queuedRem = s4.simQueue.filter((m) => m.leadId === bkLead.id && m.status === "queued" && m.kind.startsWith("reminder"));
const cancelledRem = s4.simQueue.filter((m) => m.leadId === bkLead.id && m.status === "cancelled");
t("Rebook: sirf 2 queued reminders", queuedRem.length === 2, `got ${queuedRem.length}`);
t("Rebook: purane 2 cancelled", cancelledRem.length === 2, `got ${cancelledRem.length}`);

console.log("\n== Project prices (admin-set) ==");
t("Price default khaali (Price on Request)", store.getProjectPrice(s, "vedic-villa") === "");
store.setProjectPrice(s, "vedic-villa", " ₹45 Lakh onwards ");
t("Price set + trim", store.getProjectPrice(s, "vedic-villa") === "₹45 Lakh onwards");
store.setProjectPrice(s, "vedic-villa", "");
t("Price clear karne par khaali", store.getProjectPrice(s, "vedic-villa") === "" && !("vedic-villa" in s.settings.projectPrices));

console.log("\n== Corrupt-shape localStorage (checker Medium fix) ==");
for (const bad of ['{"leads":"bad"}', '{"leads":[null]}', '{"agents":null}', '{"simQueue":"x"}', '{"toggles":5}', '[]', '"str"', 'null']) {
  localStorage.setItem("reos_pilot_v1", bad);
  let ok = true;
  try {
    const st = store.loadState();
    ok = Array.isArray(st.leads) && Array.isArray(st.agents) && Array.isArray(st.simQueue) && typeof st.toggles === "object";
  } catch { ok = false; }
  t(`Corrupt shape recover: ${bad.slice(0, 24)}`, ok);
}
localStorage.removeItem("reos_pilot_v1");

// Guardian D1/D2 (5 Dec 2026): slug-stored property must display + count as the project name
t("propertyLabel: slug → name", ui.propertyLabel("vedic-villa") === "Vedic Villa");
t("propertyLabel: name stays name", ui.propertyLabel("Vedic Villa") === "Vedic Villa");
t("propertyLabel: unknown passes through", ui.propertyLabel("Some Plot") === "Some Plot");
t("propertyMatches: slug matches project", ui.propertyMatches("vedic-villa", "vedic-villa", "Vedic Villa") === true);
t("propertyMatches: name matches project", ui.propertyMatches("Vedic Villa", "vedic-villa", "Vedic Villa") === true);
t("propertyMatches: other project no match", ui.propertyMatches("vedic-villa", "shyam-vatika", "Shyam Vatika") === false);

console.log("\n== USE-IT round: attention / deadline / speed / series / favourites ==");
{
  const now = Date.now();
  const st = store.defaultState();
  t("Attention: fresh state = 0", store.attentionCount(st, now).total === 0);
  t("First deadline: fresh state = null", store.firstDeadline(st, now) === null);
  t("Speed: no calls = null (fake % nahi)", store.speedStats(st) === null);
  const a = store.addLead(st, { name: "Slow Banda", phone: "9811100011", source: "Website" }).lead;
  a.createdAt = new Date(now - 50 * 3600000).toISOString();
  a.events[0].at = a.createdAt;
  const att = store.attentionCount(st, now);
  t("Attention: 1 overdue gina", att.overdue === 1 && att.total === 1, JSON.stringify(att));
  const fd = store.firstDeadline(st, now);
  t("First deadline: overdue lead 50h", fd && fd.kind === "overdue" && fd.waitingHours === 50, JSON.stringify(fd));
  const b = store.addLead(st, { name: "Fast Banda", phone: "9811100012", source: "Website" }).lead;
  b.createdAt = new Date(now - 2 * 3600000).toISOString();
  b.events = [
    { at: b.createdAt, type: "created", text: "Enquiry received (Website)" },
    { at: new Date(now - 2 * 3600000 + 30 * 60000).toISOString(), type: "call", text: "Agent made a call (logged)" },
  ];
  b.callCount = 1; b.lastCallAt = b.events[1].at;
  const c = store.addLead(st, { name: "Late Banda", phone: "9811100013", source: "Website" }).lead;
  c.createdAt = new Date(now - 5 * 3600000).toISOString();
  c.events = [
    { at: c.createdAt, type: "created", text: "Enquiry received (Website)" },
    { at: new Date(now - 5 * 3600000 + 3 * 3600000).toISOString(), type: "call", text: "Agent made a call (logged)" },
  ];
  c.callCount = 1; c.lastCallAt = c.events[1].at;
  const sp = store.speedStats(st);
  t("Speed: 2 called, 1 within 1h = 50%", sp && sp.called === 2 && sp.withinHour === 1 && sp.pct === 50, JSON.stringify(sp));
  store.bookVisit(st, b, new Date(now + 86400000).toISOString());
  const s7 = store.enquiriesVisitsSeries(st, 7, now);
  t("Series 7d: 7 buckets, enquiries sum = 3", s7.enquiries.length === 7 && s7.enquiries.reduce((x, y) => x + y, 0) === 3, JSON.stringify(s7.enquiries));
  t("Series 7d: future visit not counted in past window", s7.visits.reduce((x, y) => x + y, 0) === 0, JSON.stringify(s7.visits));
  const s90 = store.enquiriesVisitsSeries(st, 90, now);
  t("Series 90d: weekly buckets (13)", s90.bucketDays === 7 && s90.labels.length === 13, `got ${s90.labels.length}`);
  t("Favourites: parse corrupt = []", ui.parseSlugList("not-json").length === 0 && ui.parseSlugList('{"a":1}').length === 0);
  t("Favourites: parse + dedupe", JSON.stringify(ui.parseSlugList('["vedic-villa","vedic-villa",5]')) === '["vedic-villa"]');
  t("Favourites: toggle on/off", ui.toggleSlug([], "x").length === 1 && ui.toggleSlug(["x"], "x").length === 0);
  const cmp = ui.toggleCompare(["a", "b", "c"], "d");
  t("Compare: 4th pick blocked with error", cmp.list.length === 3 && !!cmp.error);
  t("Compare: remove allowed at cap", ui.toggleCompare(["a", "b", "c"], "b").list.length === 2);
}

console.log("\n== Setup status (Agent zero-state round) ==");
{
  const st0 = store.defaultState();
  const ss0 = store.setupStatus(st0);
  t("Setup: none → 0/2 complete, 2 pending", ss0.total === 2 && ss0.completed === 0 && ss0.pending === 2 && ss0.steps.every((x) => !x.done), JSON.stringify(ss0));
  st0.connect.supabaseUrl = "https://testproj.supabase.co";
  st0.connect.supabaseKey = "sb_publishable_testkey123";
  const ss1 = store.setupStatus(st0);
  t("Setup: url+publishable key → 1/2, 1 pending (database done)", ss1.completed === 1 && ss1.pending === 1 && ss1.steps[0].done === true && ss1.steps[1].done === false, JSON.stringify(ss1));
  st0.connect.supabaseKey = "service_role_secret_xyz";
  const ss2 = store.setupStatus(st0);
  t("Setup: secret-like key → database NOT complete", ss2.completed === 0 && ss2.pending === 2 && ss2.steps[0].done === false, JSON.stringify(ss2));
  const stUrlOnly = store.defaultState();
  stUrlOnly.connect.supabaseUrl = "https://testproj.supabase.co";
  t("Setup: url only → 0/2", store.setupStatus(stUrlOnly).completed === 0);
  const stKeyOnly = store.defaultState();
  stKeyOnly.connect.supabaseKey = "sb_publishable_testkey123";
  t("Setup: key only → 0/2", store.setupStatus(stKeyOnly).completed === 0);
  t("Setup: step labels honest", ss0.steps[0].label === "Database connection" && ss0.steps[1].label === "WhatsApp auto-send");
}

console.log(`\nLogic tests: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
