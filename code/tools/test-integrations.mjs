// RE OS Pilot — Integrations round tests (sources, campaigns, spend, money-control,
// CSV import, weekly/monthly reports, labelling + benchmark rules).
// Run: node test-integrations.mjs  (builds the TS bundle first, like test-logic.mjs)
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

console.log("== Canonical sources ==");
t("15 canonical sources", store.SOURCES.length === 15);
t("normalize: '99 Acres' -> 99acres", store.normalizeSource("99 Acres") === "99acres");
t("normalize: 'Portal-99acres' -> 99acres", store.normalizeSource("Portal-99acres") === "99acres");
t("normalize: 'Reel' -> Reel / Organic Social", store.normalizeSource("Reel") === "Reel / Organic Social");
t("normalize: unknown -> Other", store.normalizeSource("Some Random Place") === "Other");
t("normalize: empty -> Website", store.normalizeSource("") === "Website");
t("normalize: 'Website-Booking' -> Website", store.normalizeSource("Website-Booking") === "Website");

console.log("== Money math (honest nulls) ==");
t("CPL 10000/40 = 250", store.cplOf(10000, 40) === 250);
t("CPL zero spend -> null (never ₹0)", store.cplOf(0, 40) === null);
t("CPL zero leads -> null", store.cplOf(10000, 0) === null);
t("costPerVisitOf 10000/5 = 2000", store.costPerVisitOf(10000, 5) === 2000);
t("costPerBookingOf 50000/2 = 25000", store.costPerBookingOf(50000, 2) === 25000);
t("pctOf 0/0 -> null (no NaN, no fake 0%)", store.pctOf(0, 0) === null);

console.log("== Labelling rule (>=30 leads + >=4 weeks + real spend) ==");
t("29 leads -> no decision", store.sourceVerdict({ leads: 29, visitsDone: 5, bookings: 1, spend: 10000, weeksOfData: 6, costPerVisit: 2000 }).kind === "nodata");
t("30 leads but 3 weeks -> no decision", store.sourceVerdict({ leads: 30, visitsDone: 5, bookings: 1, spend: 10000, weeksOfData: 3, costPerVisit: 2000 }).kind === "nodata");
t("30 leads, 4 weeks, no spend -> no decision", store.sourceVerdict({ leads: 30, visitsDone: 5, bookings: 1, spend: 0, weeksOfData: 4, costPerVisit: null }).kind === "nodata");
t("thresholds met + visits + sane CPV -> worth it", store.sourceVerdict({ leads: 40, visitsDone: 6, bookings: 1, spend: 12000, weeksOfData: 5, costPerVisit: 2000 }).kind === "worth");
t("thresholds met + zero visits -> consider stopping", store.sourceVerdict({ leads: 40, visitsDone: 0, bookings: 0, spend: 12000, weeksOfData: 5, costPerVisit: null }).kind === "stop");
t("nodata text is the English rule text", store.sourceVerdict({ leads: 1, visitsDone: 0, bookings: 0, spend: 0, weeksOfData: 1, costPerVisit: null }).text === "Not enough data yet — no decision");

console.log("== Benchmarks (ranges + sources from research) ==");
t("Meta CPL benchmark ₹150–₹500", store.BENCHMARKS.cplMeta.range === "₹150–₹500" && /Realatic/.test(store.BENCHMARKS.cplMeta.source));
t("Google CPL benchmark ₹400–₹1,200", store.BENCHMARKS.cplGoogle.range === "₹400–₹1,200");
t("99acres benchmark ₹300–₹800", store.BENCHMARKS.cpl99acres.range === "₹300–₹800");
t("enquiry->visit 8–15%", /8–15%/.test(store.BENCHMARKS.enquiryToVisit.range));
t("benchmarkForSource Facebook Ad -> Meta", store.benchmarkForSource("Facebook Ad")?.range === "₹150–₹500");
t("benchmarkForSource Referral -> null (free source)", store.benchmarkForSource("Referral") === null);

console.log("== Spend + campaigns + burn rate ==");
const s = store.defaultState();
t("fresh state: 0 campaigns, 0 spend entries, empty integrations", s.campaigns.length === 0 && s.spendEntries.length === 0 && Object.keys(s.integrations).length === 0);
const badSpend = store.addSpendEntry(s, { source: "Facebook Ad", date: "2026-12-01", amountInr: 0 });
t("spend entry rejects ₹0", badSpend.ok === false);
const camp = store.addCampaign(s, { name: "Vaishali Push", platform: "Meta", project: "vedic-villa", budgetInr: 20000, startDate: "2026-12-01", endDate: "2026-12-31" }).campaign;
t("campaign created", !!camp && s.campaigns.length === 1);
const todayKey = store.dayKeyOf(Date.now());
const sp1 = store.addSpendEntry(s, { source: "Facebook Ad", campaignId: camp.id, project: "vedic-villa", date: todayKey, amountInr: 10000, kind: "ad" });
t("spend entry saved", sp1.ok === true && s.spendEntries.length === 1);
const mc0 = store.moneyControl(s);
t("burn rate = month spend / days elapsed (positive number)", typeof mc0.burnRate === "number" && mc0.burnRate > 0, JSON.stringify(mc0.burnRate));
t("budget left % computed", mc0.budgetLeftPct !== null);
const cs0 = store.campaignStats(s)[0];
t("campaign spend rolls up", cs0.spend === 10000 && cs0.budgetLeftPct === 50 && cs0.alert === "");

console.log("== Leads + CPL board math ==");
for (let i = 0; i < 4; i++) {
  const { lead } = store.addLead(s, { name: `Lead ${i}`, phone: `981234567${i}`, source: "Facebook Ad", campaignId: camp.id, property: "vedic-villa" });
  if (i < 2) { lead.visitStatus = "done"; lead.stage = "Visit Done"; lead.visitAt = new Date(Date.now() - 86400000).toISOString(); }
  if (i === 0) { lead.stage = "Booked"; lead.events.push({ at: new Date().toISOString(), type: "stage", text: "Stage changed: Booked" }); }
}
const stats = store.sourceStats(s);
const fb = stats.find((x) => x.source === "Facebook Ad");
t("source stats: 4 leads, 2 visits done, 1 booking", fb.leads === 4 && fb.visitsDone === 2 && fb.bookings === 1, JSON.stringify(fb));
t("source CPL = 10000/4 = 2500", fb.cpl === 2500);
t("source cost per visit = 10000/2 = 5000 (done only)", fb.costPerVisit === 5000);
t("source cost per booking = 10000/1 = 10000", fb.costPerBooking === 10000);
t("small source verdict = nodata (4 leads < 30)", fb.verdict.kind === "nodata");
const cs1 = store.campaignStats(s)[0];
t("campaign CPL = 2500", cs1.cpl === 2500 && cs1.leads === 4);
t("costPerVisit (overall) uses DONE only", store.costPerVisit(s) === Math.round(store.spendThisMonth(s) / 2));

console.log("== Integrations state (secret-key reject, never fake-connected) ==");
const sec = store.setIntegration(s, "meta-ads", { apiKey: "service_role_secret_key_123" });
t("secret key rejected by setIntegration", sec.ok === false);
const man = store.setIntegration(s, "99acres", { status: "manual", accountName: "Pinkwall Group" });
t("manual entry state saved", man.ok === true && s.integrations["99acres"].status === "manual");
t("13 integration cards defined", store.INTEGRATION_DEFS.length === 13);
const hookBad = store.setIntegration(s, "99acres", { webhookUrl: "service_role_secret_key_123" });
t("secret key pasted as webhook URL rejected", hookBad.ok === false && !s.integrations["99acres"]?.webhookUrl);
const hookBad2 = store.setIntegration(s, "99acres", { webhookUrl: "not-a-url" });
t("non-URL webhook value rejected", hookBad2.ok === false);
const hookOk = store.setIntegration(s, "99acres", { webhookUrl: "https://example.com/hook" });
t("real https webhook URL accepted", hookOk.ok === true && s.integrations["99acres"].webhookUrl === "https://example.com/hook");
const mc2 = store.moneyControl(s);
t("money: byProject rows present with spend+leads", mc2.byProject.length >= 1 && mc2.byProject.some((p) => p.spend > 0 && p.leads > 0), JSON.stringify(mc2.byProject));
t("money: byAgent rows carry estimate spend", mc2.byAgent.length >= 1 && mc2.byAgent.every((a) => typeof a.estSpend === "number"));
t("money: byCampaign present for owner section", mc2.byCampaign.length >= 1 && mc2.byCampaign[0].campaign.name.length > 0);
t("Meta card warns about App Review", /App Review/.test(store.INTEGRATION_DEFS.find((d) => d.key === "meta-ads").needsReview || ""));
t("LinkedIn card is honest CSV-only", /CSV/.test(store.INTEGRATION_DEFS.find((d) => d.key === "linkedin").method));

console.log("== CSV import + dedupe ==");
const csv = "Name,Phone,Email,Project,Budget,Enquiry Date\nAsha Verma,9812345600,asha@x.in,Vedic Villa,₹50 Lakh,2026-12-01\nDup Lead,9812345670,,Vedic Villa,,\nBad Row,12345,,Vedic Villa,,\nAsha Again,9812345600,,Vedic Villa,,\n";
const prev = store.csvPreview(s, csv, "99acres");
t("preview: 1 new, 2 duplicate (existing + in-file), 1 error", prev.newCount === 1 && prev.dupCount === 2 && prev.errorCount === 1, JSON.stringify({ n: prev.newCount, d: prev.dupCount, e: prev.errorCount }));
const beforeLeads = s.leads.length;
const imp = store.csvImport(s, prev);
t("import: 1 added, 2 merged, 1 skipped", imp.added === 1 && imp.merged === 2 && imp.skipped === 1, JSON.stringify(imp));
t("import added exactly 1 new lead row", s.leads.length === beforeLeads + 1);
const asha = s.leads.find((l) => l.phone === "9812345600");
t("imported lead tagged 99acres + email saved", asha.source === "99acres" && asha.email === "asha@x.in");
t("enquiry date from CSV became createdAt", asha.createdAt.startsWith("2026-12-01"));
t("repeat enquiries counted separately", store.repeatEnquiryCount(s) >= 2);

console.log("== Reports: week/month math + Devil fixes ==");
const wk = store.weekRangeIST(Date.now());
t("week starts Monday", new Date(wk.start + "T00:00:00Z").getUTCDay() === 1, wk.start);
const wkSun = store.weekRangeIST(Date.parse("2026-12-06T12:00:00Z")); // Sunday 6 Dec 2026 IST
t("week label IST-correct on a Sunday (30 Nov – 6 Dec)", wkSun.start === "2026-11-30" && wkSun.end === "2026-12-06" && wkSun.label === "30 Nov – 6 Dec", wkSun.label);
t("week ends Sunday (start+6)", wk.end === store.dayKeyAdd(wk.start, 6));
const mo = store.monthRangeIST(Date.now());
t("month start is day 01", mo.start.endsWith("-01"));
const wr = store.weeklyReport(s);
t("weekly headline has numbers (no NaN)", Number.isFinite(wr.headline.leads) && Number.isFinite(wr.headline.visitsDone));
t("weekly funnel ever-reached: Booked counted via events", wr.funnel.find((f) => f.key === "booked").count === 1);
const mr = store.monthlyReport(s);
t("monthly trend has 3 months", mr.trend.length === 3);
t("monthly money section present", !!mr.money && Array.isArray(mr.money.bySource));
t("agent with 0 leads -> convPct null (shows —)", mr.agents.every((a) => a.leads > 0 || a.convPct === null));
const vo = store.visitOutcomes(s.leads);
t("visit outcomes: future bookings excluded from due counts", vo.done === 2 && vo.booked === 0);
const resp = store.responseStats(s, s.leads);
t("response stats: no calls -> pct null, no fake %", resp.pct === null && resp.medianMinutes === null);
t("ageing buckets = 5", store.ageingBuckets(s).length === 5);
t("cancelled bookings counted separately", store.cancelledBookings(s.leads) === 0);

console.log("== Drawer helpers ==");
store.setDealValue(asha, 500000);
t("deal value stored", asha.dealValueInr === 500000);
store.setLostReason(asha, "Budget");
t("lost reason stored", asha.lostReason === "Budget");
store.setLeadCampaign(asha, camp.id);
t("campaign linked", asha.campaignId === camp.id);

console.log("== Command palette search (ui.paletteSearch) ==");
const ui = await import("./.tmp-bundle/ui.js");
const palLeads = [
  { name: "Rakesh Sharma", phone: "9812345670", createdAt: "2026-12-01T00:00:00Z" },
  { name: "Kavita Singh", phone: "9842345673", createdAt: "2026-12-03T00:00:00Z" },
  { name: "Rakesh Verma", phone: "9812345601", createdAt: "2026-12-02T00:00:00Z" },
];
t("palette: name match, newest first", ui.paletteSearch(palLeads, "rakesh").map((l) => l.name).join() === "Rakesh Verma,Rakesh Sharma");
t("palette: phone digits match", ui.paletteSearch(palLeads, "8456").length === 0 && ui.paletteSearch(palLeads, "5673").length === 1);
t("palette: empty query -> no leads (actions show instead)", ui.paletteSearch(palLeads, "").length === 0);
t("palette: limit respected", ui.paletteSearch(palLeads, "a", 2).length === 2);

console.log(`\n== RESULT: ${pass} PASS, ${fail} FAIL ==`);
process.exit(fail ? 1 : 0);
