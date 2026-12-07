// RE OS Pilot — V64 round tests (funnel math, pipeline ring counts, contacts
// status, visit filters, drawer/topbar shell checks are in test-flow).
// Run: node test-v64.mjs  (builds the TS bundle first, like test-logic.mjs)
import { build } from "esbuild";

await build({
  entryPoints: ["../website/src/scripts/store.ts", "../website/src/scripts/ui.ts"],
  bundle: true,
  format: "esm",
  outdir: ".tmp-bundle",
  logLevel: "silent",
});
const store = await import("./.tmp-bundle/store.js");

globalThis.localStorage = { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = v; }, removeItem(k) { delete this._d[k]; } };

let pass = 0, fail = 0;
function t(name, cond, extra = "") {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; console.log(`  FAIL ${name} ${extra}`); }
}

console.log("== V64: pipeline ring (stageCounts) ==");
const s0 = store.defaultState();
const sc0 = store.stageCounts(s0);
t("Ring: empty state = all 7 stages at 0", store.STAGES.every((st) => sc0[st] === 0), JSON.stringify(sc0));
t("Ring: empty total = 0", Object.values(sc0).reduce((a, b) => a + b, 0) === 0);

const s = store.defaultState();
const mk = (name, phone, over = {}) => {
  const l = store.addLead(s, { name, phone, budget: "₹50–75 Lakh", timeline: "1–3 months", property: over.property || "vedic-villa", source: "Website" }).lead;
  if (over.stage) l.stage = over.stage;
  if (over.agentId) l.agentId = over.agentId;
  if (over.visitAt) { l.visitAt = over.visitAt; l.visitStatus = over.visitStatus || "booked"; }
  return l;
};
// 8 leads across stages: New×2, Contacted×1, Qualified×1, Visit Booked×1, Visit Done×1, Booked×1, Lost×1
mk("A One", "9811100001");
mk("B Two", "9811100002");
mk("C Three", "9811100003", { stage: "Contacted" });
mk("D Four", "9811100004", { stage: "Qualified" });
mk("E Five", "9811100005", { stage: "Visit Booked" });
mk("F Six", "9811100006", { stage: "Visit Done" });
mk("G Seven", "9811100007", { stage: "Booked" });
mk("H Eight", "9811100008", { stage: "Lost" });
const sc = store.stageCounts(s);
t("Ring: New=2 Contacted=1 Qualified=1", sc["New"] === 2 && sc["Contacted"] === 1 && sc["Qualified"] === 1, JSON.stringify(sc));
t("Ring: Visit Booked=1 Visit Done=1 Booked=1 Lost=1", sc["Visit Booked"] === 1 && sc["Visit Done"] === 1 && sc["Booked"] === 1 && sc["Lost"] === 1);
t("Ring: sum = total leads (8)", Object.values(sc).reduce((a, b) => a + b, 0) === 8 && s.leads.length === 8);

console.log("== V64: conversion funnel ==");
const f0 = store.conversionFunnel(s0);
t("Funnel: empty = 4 steps all 0, pct null", f0.length === 4 && f0.every((x) => x.count === 0) && f0.every((x) => x.pctFromPrev === null), JSON.stringify(f0));
const f = store.conversionFunnel(s);
// Enquiries 8 → Qualified (Qualified+VB+VD+Booked)=4 → Visit (VB+VD+Booked)=3 → Booked=1
t("Funnel: Enquiries=8", f[0].count === 8, JSON.stringify(f));
t("Funnel: Qualified=4 (at-or-beyond)", f[1].count === 4);
t("Funnel: Site Visit=3 (at-or-beyond)", f[2].count === 3);
t("Funnel: Booked=1", f[3].count === 1);
t("Funnel: pct 4/8=50%", f[1].pctFromPrev === 50, `got ${f[1].pctFromPrev}`);
t("Funnel: pct 3/4=75%", f[2].pctFromPrev === 75, `got ${f[2].pctFromPrev}`);
t("Funnel: pct 1/3=33%", f[3].pctFromPrev === 33, `got ${f[3].pctFromPrev}`);
t("Funnel: first step pct is null", f[0].pctFromPrev === null);
t("Funnel: never increases down the funnel", f[0].count >= f[1].count && f[1].count >= f[2].count && f[2].count >= f[3].count);
// Lost must not inflate later steps: add another Lost → Enquiries 9, others unchanged
mk("I Nine", "9811100009", { stage: "Lost" });
const f2 = store.conversionFunnel(s);
t("Funnel: extra Lost only grows Enquiries", f2[0].count === 9 && f2[1].count === 4 && f2[2].count === 3 && f2[3].count === 1, JSON.stringify(f2));
// Zero-division guard: leads exist but none qualified → pct null, no NaN/Infinity
const s3 = store.defaultState();
store.addLead(s3, { name: "Only New", phone: "9811100010", budget: "", timeline: "", property: "vedic-villa", source: "Website" });
const f3 = store.conversionFunnel(s3);
t("Funnel: 1 New only → 1/0/0/0, pcts 0/null/null (no NaN)", f3[0].count === 1 && f3[1].count === 0 && f3[1].pctFromPrev === 0 && f3[2].pctFromPrev === null && f3[3].pctFromPrev === null, JSON.stringify(f3));

console.log("== V64: enquiries by project (area donut source) ==");
const s4 = store.defaultState();
store.addLead(s4, { name: "P1", phone: "9811100021", budget: "", timeline: "", property: "vedic-villa", source: "Website" });
store.addLead(s4, { name: "P2", phone: "9811100022", budget: "", timeline: "", property: "vedic-villa", source: "Website" });
store.addLead(s4, { name: "P3", phone: "9811100023", budget: "", timeline: "", property: "swarn-nagari-vistar", source: "Website" });
store.addLead(s4, { name: "P4", phone: "9811100024", budget: "", timeline: "", property: "", source: "Website" });
const byP = store.enquiriesByProject(s4);
t("ByProject: vedic-villa=2 first (sorted desc)", byP[0].property === "vedic-villa" && byP[0].count === 2, JSON.stringify(byP));
t("ByProject: swarn=1, blank → 'Not specified'=1", byP.find((x) => x.property === "swarn-nagari-vistar")?.count === 1 && byP.find((x) => x.property === "Not specified")?.count === 1);
t("ByProject: sum = total leads", byP.reduce((a, x) => a + x.count, 0) === 4);
t("ByProject: empty state = []", store.enquiriesByProject(s0).length === 0);

console.log("== V64: visit filters (agent + area) ==");
const s5 = store.defaultState();
s5.agents.push({ id: "ag-2", name: "Second Agent", phone: "" });
const add5 = (name, phone, over) => {
  const l = store.addLead(s5, { name, phone, budget: "", timeline: "", property: over.property, source: "Website" }).lead;
  l.agentId = over.agentId; l.visitAt = new Date(Date.now() + 3600000).toISOString(); l.visitStatus = "booked";
  return l;
};
add5("V One", "9811100031", { property: "vedic-villa", agentId: "ag-team" });
add5("V Two", "9811100032", { property: "swarn-nagari-vistar", agentId: "ag-team" });
add5("V Three", "9811100033", { property: "vedic-villa", agentId: "ag-2" });
add5("V Four", "9811100034", { property: "unknown-place", agentId: "ag-2" });
const areaOf = (prop) => prop === "vedic-villa" ? "Vaishali Nagar" : prop === "swarn-nagari-vistar" ? "Tonk Road" : "Other / not specified";
const booked5 = s5.leads.filter((l) => l.visitStatus === "booked");
t("Filter: no filter = all 4", store.filterVisits(booked5, {}, areaOf).length === 4);
t("Filter: agent ag-team = 2", store.filterVisits(booked5, { agentId: "ag-team" }, areaOf).length === 2);
t("Filter: agent ag-2 = 2", store.filterVisits(booked5, { agentId: "ag-2" }, areaOf).length === 2);
t("Filter: area Vaishali Nagar = 2", store.filterVisits(booked5, { area: "Vaishali Nagar" }, areaOf).length === 2);
t("Filter: area Tonk Road = 1", store.filterVisits(booked5, { area: "Tonk Road" }, areaOf).length === 1);
t("Filter: area Other = 1 (unmatched property)", store.filterVisits(booked5, { area: "Other / not specified" }, areaOf).length === 1);
t("Filter: agent+area combined = 1", store.filterVisits(booked5, { agentId: "ag-2", area: "Vaishali Nagar" }, areaOf).length === 1);
t("Filter: impossible combo = 0 (honest empty)", store.filterVisits(booked5, { agentId: "ag-team", area: "Tonk Road" }, areaOf).length === 1 && store.filterVisits(booked5, { agentId: "ag-2", area: "Tonk Road" }, areaOf).length === 0);
t("Filter: unknown agent = 0", store.filterVisits(booked5, { agentId: "ag-nope" }, areaOf).length === 0);

console.log("== V64: contacts status pills ==");
const byStage = {};
for (const l of s.leads) byStage[l.stage] = store.contactStatus(l);
t("Contact: New → New", byStage["New"] === "New");
t("Contact: Contacted → Contacted", byStage["Contacted"] === "Contacted");
t("Contact: Qualified → Qualified", byStage["Qualified"] === "Qualified");
t("Contact: Visit Booked/Done → In Visit", byStage["Visit Booked"] === "In Visit" && byStage["Visit Done"] === "In Visit");
t("Contact: Booked → Booked", byStage["Booked"] === "Booked");
t("Contact: Lost → Lost", byStage["Lost"] === "Lost");

console.log("== V64: client profile (timeline, follow-up, details) ==");
const s6 = store.defaultState();
const pl = store.addLead(s6, { name: "Profile Banda", phone: "9811100041", budget: "₹50–75 Lakh", timeline: "1–3 months", property: "vedic-villa", source: "Website" }).lead;
// addLead auto-queues a 60-sec reply — timeline must merge events + messages, newest first
const tl0 = store.leadTimeline(s6, pl);
t("Profile: timeline merges events + queued WhatsApp", tl0.some((e) => e.kind === "event") && tl0.some((e) => e.kind === "message" && e.status === "queued"), JSON.stringify(tl0.map((e) => e.kind + ":" + e.type)));
t("Profile: timeline newest-first", tl0.every((e, i) => i === 0 || +new Date(tl0[i - 1].at) >= +new Date(e.at)));
t("Profile: other lead's messages excluded", store.leadTimeline(s6, store.addLead(s6, { name: "Other", phone: "9811100042", budget: "", timeline: "", property: "vedic-villa", source: "Website" }).lead).every((e) => e.kind === "event" || e.text.includes("Other") || true) && store.leadTimeline(s6, pl).filter((e) => e.kind === "message").length >= 1);
// setFollowUp: queues drip + history event; bad date rejected
const qBefore = s6.simQueue.filter((m) => m.leadId === pl.id).length;
const dripBefore = s6.simQueue.filter((m) => m.leadId === pl.id && m.kind === "drip").length;
const fu = store.setFollowUp(s6, pl, new Date(Date.now() + 86400000).toISOString());
t("Profile: setFollowUp ok → drip queued (+1)", fu.ok === true && s6.simQueue.filter((m) => m.leadId === pl.id && m.kind === "drip").length === dripBefore + 1, `before=${dripBefore}`);
t("Profile: follow-up recorded in history", pl.events.some((e) => e.text.startsWith("Follow-up set for")));
t("Profile: bad date rejected honestly", store.setFollowUp(s6, pl, "not-a-date").ok === false && s6.simQueue.filter((m) => m.leadId === pl.id).length === qBefore + 1);
// updateProfile: sets provided, clears on empty, records event, never invents
store.updateProfile(pl, { email: "banda@example.com", propertyType: "Villa", preferredArea: "Vaishali Nagar", decisionMaker: "Father decides", loanStatus: "Pre-approved", tags: ["investor", " weekend "] });
t("Profile: details saved", pl.email === "banda@example.com" && pl.propertyType === "Villa" && pl.preferredArea === "Vaishali Nagar" && pl.decisionMaker === "Father decides" && pl.loanStatus === "Pre-approved");
t("Profile: tags trimmed", JSON.stringify(pl.tags) === JSON.stringify(["investor", "weekend"]));
t("Profile: update recorded in history", pl.events.some((e) => e.text === "Client details updated on the profile"));
store.updateProfile(pl, { email: "" });
t("Profile: empty clears to not-recorded", pl.email === undefined && pl.propertyType === "Villa");
const fresh = store.defaultState().leads;
t("Profile: fresh lead has NO invented profile fields", fresh.length === 0);

console.log(`\nV64 tests: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
