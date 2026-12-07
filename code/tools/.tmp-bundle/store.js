// ../website/src/scripts/ui.ts
function normalizePhone(raw) {
  let d = String(raw || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
}
function istDayKey(iso) {
  const t = new Date(iso).getTime();
  if (isNaN(t)) return "";
  return new Date(t + 5.5 * 60 * 60 * 1e3).toISOString().slice(0, 10);
}

// ../website/src/scripts/store.ts
var STAGES = ["New", "Contacted", "Qualified", "Visit Booked", "Visit Done", "Booked", "Lost"];
var MODULES = [
  { key: "website", name: "Website + Listings", desc: "The customer website with all properties" },
  { key: "leadCapture", name: "Lead Capture", desc: "Enquiries from the form/WhatsApp go straight into the CRM" },
  { key: "autoReply", name: "60-Second WhatsApp Reply", desc: "A WhatsApp reply within 60 seconds of an enquiry (auto-send starts after Meta approval \u2014 until then messages wait in the queue)" },
  { key: "crm", name: "CRM Pipeline", desc: "Lead board \u2014 from New to Booked" },
  { key: "visits", name: "Visit Booking + Reminders", desc: "Customers pick their own time; reminders go out automatically" },
  { key: "drip", name: "7-Touch Follow-up (Drip)", desc: "7 light follow-up messages over 30 days \u2014 stops the moment the customer replies (auto-pause)" },
  { key: "morningGuide", name: "Morning Guide", desc: "Every morning, the agent gets a 'call these first today' list" },
  { key: "reports", name: "Dashboard + Reports", desc: "Lead Leak Meter, cost-per-visit and the monthly report" },
  { key: "reviewEngine", name: "Review Engine", desc: "Ask for a Google review after the deal (Phase 2)", locked: true },
  { key: "sharedInbox", name: "Shared WhatsApp Inbox", desc: "All agents on one number, one screen (Phase 2 \u2014 Chatwoot)", locked: true }
];
var KEY = "reos_pilot_v1";
var CLIENT_ID = "pinkwall";
function defaultState() {
  const toggles = {};
  for (const m of MODULES) toggles[m.key] = !m.locked;
  return {
    leads: [],
    agents: [
      // Default assignment target until the real team is entered on the Connect screen.
      { id: "ag-team", name: "Pinkwall Sales Team", phone: "" }
    ],
    simQueue: [],
    toggles,
    audit: [],
    settings: { monthlySpend: 25e3, projectPrices: {} },
    connect: { supabaseUrl: "", supabaseKey: "" },
    campaigns: [],
    spendEntries: [],
    integrations: {}
  };
}
function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const s = defaultState();
      saveState(s);
      return s;
    }
    const parsed = JSON.parse(raw);
    const d = defaultState();
    const arr = (v, fallback) => Array.isArray(v) ? v : fallback;
    const obj = (v, fallback) => v && typeof v === "object" && !Array.isArray(v) ? { ...fallback, ...v } : fallback;
    const isLegacySample = (x) => !!x && typeof x === "object" && x.sample === true;
    const leads = arr(parsed.leads, d.leads).filter(
      (l) => l && typeof l === "object" && typeof l.id === "string" && !isLegacySample(l)
    );
    const keptIds = new Set(leads.map((l) => l.id));
    let agents = arr(parsed.agents, d.agents).filter(
      (a) => a && typeof a === "object" && typeof a.id === "string" && !isLegacySample(a)
    );
    if (!agents.length) agents = d.agents;
    return {
      leads,
      agents,
      simQueue: arr(parsed.simQueue, d.simQueue).filter((m) => m && typeof m === "object" && keptIds.has(m.leadId)),
      audit: arr(parsed.audit, d.audit).filter((a) => a && typeof a === "object"),
      toggles: obj(parsed.toggles, d.toggles),
      settings: obj(parsed.settings, d.settings),
      connect: obj(parsed.connect, d.connect),
      campaigns: arr(parsed.campaigns, d.campaigns).filter((c) => c && typeof c === "object" && typeof c.id === "string"),
      spendEntries: arr(parsed.spendEntries, d.spendEntries).filter((e) => e && typeof e === "object" && typeof e.id === "string"),
      integrations: obj(parsed.integrations, d.integrations)
    };
  } catch {
    return defaultState();
  }
}
function saveState(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}
function uid() {
  return "ld-" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}
function scoreLead(l) {
  let s = 0;
  if (l.budget) s += /75|1 Cr/.test(l.budget) ? 25 : 15;
  if (l.timeline === "1\u20133 months") s += 20;
  else if (l.timeline === "3\u20136 months") s += 10;
  if (l.callCount > 0) s += 20;
  if (l.source === "Website" || l.source === "Referral") s += 20;
  else if (l.source === "Walk-in" || l.source === "Reel") s += 15;
  else if (l.source) s += 10;
  if (l.replied || l.brochureSeen) s += 15;
  s = Math.min(100, s);
  let band = s >= 70 ? "HOT" : s >= 40 ? "WARM" : "COLD";
  if (l.stage === "Visit Booked" || l.stage === "Visit Done") band = "HOT";
  if (l.noShowCount >= 2 && band === "HOT") band = "WARM";
  else if (l.noShowCount >= 2 && band === "WARM") band = "COLD";
  return { score: s, band };
}
function nextAgent(s) {
  const counts = /* @__PURE__ */ new Map();
  for (const a of s.agents) counts.set(a.id, 0);
  for (const l of s.leads) if (l.stage !== "Lost" && l.stage !== "Booked") counts.set(l.agentId, (counts.get(l.agentId) || 0) + 1);
  return [...s.agents].sort((a, b) => (counts.get(a.id) || 0) - (counts.get(b.id) || 0))[0] || s.agents[0];
}
function addLead(s, input) {
  const phone = normalizePhone(input.phone);
  const existing = s.leads.find((l) => l.phone === phone && l.stage !== "Lost");
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const src = normalizeSource(input.source || "Website");
  if (existing) {
    if (input.budget) existing.budget = input.budget;
    if (input.timeline) existing.timeline = input.timeline;
    if (input.property) existing.property = input.property;
    if (input.message) existing.message = input.message;
    if (input.campaignId && !existing.campaignId) existing.campaignId = input.campaignId;
    existing.events.push({ at: now, type: "created", text: `Repeat enquiry received (${src}) \u2014 merged into the existing lead` });
    return { lead: existing, merged: true };
  }
  const agent = nextAgent(s);
  const enquiryISO = input.enquiryAt && !isNaN(new Date(input.enquiryAt).getTime()) ? new Date(input.enquiryAt).toISOString() : now;
  const lead = {
    id: uid(),
    name: input.name.trim(),
    phone,
    budget: input.budget || "",
    timeline: input.timeline || "",
    property: input.property || "",
    message: input.message || "",
    source: src,
    stage: "New",
    agentId: agent.id,
    createdAt: enquiryISO,
    enquiryAt: input.enquiryAt ? enquiryISO : void 0,
    campaignId: input.campaignId || void 0,
    callCount: 0,
    replied: false,
    brochureSeen: false,
    noShowCount: 0,
    dripPaused: false,
    dripStep: 0,
    events: [{ at: now, type: "created", text: `Enquiry received (${src})` }]
  };
  s.leads.unshift(lead);
  if (featureOn(s, "autoReply")) {
    s.simQueue.unshift({
      id: uid(),
      leadId: lead.id,
      kind: "auto-reply",
      text: `Hello ${lead.name.split(" ")[0]}, welcome to Pinkwall Group. We have received your enquiry. Our team will shortly share the complete property details with you. Would you like to pick a time for a site visit?`,
      scheduledFor: now,
      status: "queued",
      createdAt: now
    });
    lead.events.push({ at: now, type: "message", text: "60-second auto-reply queued (WhatsApp activation pending)" });
  }
  if (featureOn(s, "drip")) scheduleDrip(s, lead);
  return { lead, merged: false };
}
var DRIP_PLAN = [
  { day: 0, angle: "Details + brochure", text: "Sharing the property details and brochure. Feel free to ask any questions here." },
  { day: 2, angle: "Price details", text: "For pricing, please speak with our team \u2014 they will share the exact rates." },
  { day: 5, angle: "Location highlights", text: "The best part of this location \u2014 connectivity and nearby conveniences. Would you like to visit once?" },
  { day: 10, angle: "Testimonial", text: "Sharing the experience of one of our happy families. We would love to host you for a site visit." },
  { day: 15, angle: "EMI details", text: "Would you like an EMI estimate? The calculator is on our website \u2014 or we can work it out and send it to you." },
  { day: 21, angle: "Visit invitation", text: "Shall we schedule a site visit this week? Morning or evening \u2014 whatever suits you." },
  { day: 30, angle: "Check-in", text: "Are you still looking for a property? If something new comes up, you will be the first to know." }
];
function scheduleDrip(s, lead) {
  const base = new Date(lead.createdAt).getTime();
  DRIP_PLAN.forEach((d, i) => {
    if (i === 0) return;
    s.simQueue.push({
      id: uid(),
      leadId: lead.id,
      kind: "drip",
      text: d.text,
      scheduledFor: new Date(base + d.day * 86400 * 1e3).toISOString(),
      status: "queued",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  });
}
function customerReplied(s, lead) {
  lead.replied = true;
  lead.dripPaused = true;
  for (const m of s.simQueue) {
    if (m.leadId === lead.id && m.kind === "drip" && m.status === "queued") m.status = "paused";
  }
  lead.events.push({ at: (/* @__PURE__ */ new Date()).toISOString(), type: "reply", text: "Customer replied \u2014 follow-up auto-paused (N2)" });
}
function bookVisit(s, lead, whenISO) {
  const when = new Date(whenISO).getTime();
  if (isNaN(when)) return { ok: false, error: "Please select a valid date and time." };
  if (when <= Date.now()) return { ok: false, error: "Past times cannot be booked \u2014 please choose a future time." };
  const clash = s.leads.find((l) => l.id !== lead.id && l.property === lead.property && l.visitAt && Math.abs(new Date(l.visitAt).getTime() - when) < 30 * 60 * 1e3 && l.visitStatus === "booked");
  if (clash) return { ok: false, error: "This slot is already booked \u2014 please choose another time." };
  lead.visitAt = new Date(when).toISOString();
  lead.visitStatus = "booked";
  lead.stage = "Visit Booked";
  lead.events.push({ at: (/* @__PURE__ */ new Date()).toISOString(), type: "visit", text: `Visit booked: ${new Date(when).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}` });
  for (const m of s.simQueue) {
    if (m.leadId === lead.id && m.status === "queued" && (m.kind === "reminder-24h" || m.kind === "reminder-2h" || m.kind === "noshow-rebook")) {
      m.status = "cancelled";
    }
  }
  const mk = (kind, atMs, text) => s.simQueue.push({ id: uid(), leadId: lead.id, kind, text, scheduledFor: new Date(atMs).toISOString(), status: "queued", createdAt: (/* @__PURE__ */ new Date()).toISOString() });
  mk("reminder-24h", when - 24 * 3600 * 1e3, `Your site visit is tomorrow. We will share the location and directions. Please let us know if anything changes.`);
  mk("reminder-2h", when - 2 * 3600 * 1e3, `See you in 2 hours! Our team will be waiting for you at the site.`);
  return { ok: true };
}
function markVisit(s, lead, done) {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  if (done) {
    lead.visitStatus = "done";
    lead.stage = "Visit Done";
    lead.events.push({ at: now, type: "visit", text: "Visit completed" });
  } else {
    lead.visitStatus = "noshow";
    lead.noShowCount += 1;
    lead.stage = "Qualified";
    lead.events.push({ at: now, type: "visit", text: "Customer did not show up (no-show) \u2014 re-booking message queued" });
    s.simQueue.push({
      id: uid(),
      leadId: lead.id,
      kind: "noshow-rebook",
      text: "Could not make it today? No problem \u2014 shall we reschedule for tomorrow or the day after? We will arrange it again.",
      scheduledFor: now,
      status: "queued",
      createdAt: now
    });
  }
}
function leadAgeHours(l, now = Date.now()) {
  return (now - new Date(l.createdAt).getTime()) / 36e5;
}
function sinceCallHours(l, now = Date.now()) {
  const ref = l.lastCallAt ? new Date(l.lastCallAt).getTime() : new Date(l.createdAt).getTime();
  return (now - ref) / 36e5;
}
function isOverdue(l, now = Date.now()) {
  return l.stage !== "Lost" && l.stage !== "Booked" && sinceCallHours(l, now) >= 24;
}
function repoolReady(l, now = Date.now()) {
  return l.stage === "New" && l.callCount === 0 && leadAgeHours(l, now) >= 4;
}
function repool(s, lead, who) {
  const others = s.agents.filter((a) => a.id !== lead.agentId);
  if (!others.length) return null;
  const target = others.sort((a, b) => s.leads.filter((l) => l.agentId === a.id && l.stage !== "Lost").length - s.leads.filter((l) => l.agentId === b.id && l.stage !== "Lost").length)[0];
  const old = s.agents.find((a) => a.id === lead.agentId)?.name || "?";
  lead.agentId = target.id;
  lead.events.push({ at: (/* @__PURE__ */ new Date()).toISOString(), type: "system", text: `Lead repooled: ${old} \u2192 ${target.name} (no call for 4 hours \u2014 N1)` });
  s.audit.unshift({ at: (/* @__PURE__ */ new Date()).toISOString(), who, what: `Lead ${lead.name} repooled: ${old} \u2192 ${target.name}` });
  return target;
}
function morningList(s, agentId, now = Date.now()) {
  return s.leads.filter((l) => l.stage !== "Lost" && l.stage !== "Booked" && (!agentId || l.agentId === agentId)).sort((a, b) => {
    const oa = isOverdue(a, now) ? 1 : 0;
    const ob = isOverdue(b, now) ? 1 : 0;
    if (oa !== ob) return ob - oa;
    return scoreLead(b).score - scoreLead(a).score;
  }).slice(0, 5);
}
function leakMeter(s, now = Date.now()) {
  const active = s.leads.filter((l) => l.stage !== "Lost" && l.stage !== "Booked");
  const noCall = active.filter((l) => l.callCount === 0 && leadAgeHours(l, now) >= 24).length;
  const noShow = active.filter((l) => l.visitStatus === "noshow").length;
  const stale = active.filter((l) => leadAgeHours(l, now) >= 24 * 14 && sinceCallHours(l, now) >= 24 * 7).length;
  const totalLeads = noCall + noShow + stale;
  const estRupees = Math.round(totalLeads / 10 * 5e6 * 0.01);
  return { noCall, noShow, stale, totalLeads, estRupees };
}
function costPerVisit(s) {
  const visits = s.leads.filter((l) => l.visitStatus === "done").length;
  const spend = spendThisMonth(s);
  return visits && spend ? Math.round(spend / visits) : 0;
}
function featureOn(s, key) {
  const m = MODULES.find((x) => x.key === key);
  if (m?.locked) return false;
  return s.toggles[key] !== false;
}
function setToggle(s, key, on, who) {
  s.toggles[key] = on;
  const name = MODULES.find((m) => m.key === key)?.name || key;
  s.audit.unshift({ at: (/* @__PURE__ */ new Date()).toISOString(), who, what: `Feature ${on ? "ON" : "OFF"}: ${name}` });
}
function leadsToCSV(s, onlyIds) {
  const head = ["Name", "Phone", "Budget", "Timeline", "Property", "Source", "Stage", "Score", "Band", "Agent", "Created", "Last Call", "Visit"];
  const rows = s.leads.filter((l) => !onlyIds || onlyIds.has(l.id)).map((l) => {
    const sc = scoreLead(l);
    const agent = s.agents.find((a) => a.id === l.agentId)?.name || "";
    return [l.name, l.phone, l.budget, l.timeline, l.property, l.source, l.stage, String(sc.score), sc.band, agent, l.createdAt, l.lastCallAt || "", l.visitAt || ""];
  });
  const cell = (v) => {
    let t = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
    return '"' + t.replace(/"/g, '""') + '"';
  };
  return [head, ...rows].map((r) => r.map(cell).join(",")).join("\n");
}
function attentionCount(s, now = Date.now()) {
  const todayKey = istDayKey(new Date(now).toISOString());
  const overdue = s.leads.filter((l) => isOverdue(l, now)).length;
  const visitsToday = s.leads.filter((l) => l.visitAt && l.visitStatus === "booked" && istDayKey(l.visitAt) === todayKey).length;
  return { total: overdue + visitsToday, overdue, visitsToday };
}
function firstDeadline(s, now = Date.now()) {
  const overdue = s.leads.filter((l) => isOverdue(l, now)).sort((a, b) => sinceCallHours(b, now) - sinceCallHours(a, now))[0];
  if (overdue) return { kind: "overdue", leadId: overdue.id, name: overdue.name, waitingHours: Math.floor(sinceCallHours(overdue, now)) };
  const todayKey = istDayKey(new Date(now).toISOString());
  const visit = s.leads.filter((l) => l.visitAt && l.visitStatus === "booked" && istDayKey(l.visitAt) === todayKey && new Date(l.visitAt).getTime() >= now).sort((a, b) => +new Date(a.visitAt) - +new Date(b.visitAt))[0];
  if (visit) return { kind: "visit", leadId: visit.id, name: visit.name, atISO: visit.visitAt };
  return null;
}
function speedStats(s) {
  let called = 0;
  let withinHour = 0;
  for (const l of s.leads) {
    const firstCall = l.events.find((e) => e.type === "call");
    if (!firstCall) continue;
    called++;
    const mins = (new Date(firstCall.at).getTime() - new Date(l.createdAt).getTime()) / 6e4;
    if (mins >= 0 && mins <= 60) withinHour++;
  }
  if (!called) return null;
  return { called, withinHour, pct: Math.round(withinHour / called * 100), totalLeads: s.leads.length };
}
function enquiriesVisitsSeries(s, days, now = Date.now()) {
  const bucketDays = days > 30 ? 7 : 1;
  const buckets = Math.ceil(days / bucketDays);
  const enquiries = new Array(buckets).fill(0);
  const visits = new Array(buckets).fill(0);
  const labels = [];
  const dayMs = 864e5;
  const startKey = istDayKey(new Date(now - (days - 1) * dayMs).toISOString());
  const dayIndex = (iso) => {
    const k = istDayKey(iso);
    const diff = Math.round((Date.parse(k + "T00:00:00Z") - Date.parse(startKey + "T00:00:00Z")) / dayMs);
    return diff;
  };
  const dayKeys = [];
  for (let b = 0; b < buckets; b++) {
    const d = new Date(now - (days - 1 - b * bucketDays) * dayMs);
    labels.push(d.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" }));
    dayKeys.push(istDayKey(d.toISOString()));
  }
  for (const l of s.leads) {
    const ei = dayIndex(l.createdAt);
    if (ei >= 0 && ei < days) enquiries[Math.floor(ei / bucketDays)]++;
    if (l.visitAt && (l.visitStatus === "booked" || l.visitStatus === "done")) {
      const vi = dayIndex(l.visitAt);
      if (vi >= 0 && vi < days) visits[Math.floor(vi / bucketDays)]++;
    }
  }
  return { labels, enquiries, visits, bucketDays, dayKeys };
}
function setupStatus(s) {
  const url = String(s.connect?.supabaseUrl || "").trim();
  const key = String(s.connect?.supabaseKey || "").trim();
  const dbDone = !!url && !!key && !looksLikeSecretKey(key);
  const steps = [
    { key: "database", label: "Database connection", done: dbDone },
    { key: "whatsapp", label: "WhatsApp auto-send", done: false }
  ];
  const completed = steps.filter((x) => x.done).length;
  return { total: steps.length, completed, pending: steps.length - completed, steps };
}
function stageCounts(s) {
  const out = {};
  for (const st of STAGES) out[st] = 0;
  for (const l of s.leads) out[l.stage] = (out[l.stage] || 0) + 1;
  return out;
}
function conversionFunnel(s) {
  const c = stageCounts(s);
  const total = s.leads.length;
  const qualified = c["Qualified"] + c["Visit Booked"] + c["Visit Done"] + c["Booked"];
  const visited = c["Visit Booked"] + c["Visit Done"] + c["Booked"];
  const booked = c["Booked"];
  const raw = [
    { key: "enquiries", label: "Enquiries", count: total },
    { key: "qualified", label: "Qualified", count: qualified },
    { key: "visit", label: "Site Visit", count: visited },
    { key: "booked", label: "Booked", count: booked }
  ];
  return raw.map((step, i) => ({
    ...step,
    pctFromPrev: i === 0 || raw[i - 1].count === 0 ? null : Math.round(step.count / raw[i - 1].count * 100)
  }));
}
function enquiriesByProject(s) {
  const map = /* @__PURE__ */ new Map();
  for (const l of s.leads) {
    const k = String(l.property || "").trim() || "Not specified";
    map.set(k, (map.get(k) || 0) + 1);
  }
  return [...map.entries()].map(([property, count]) => ({ property, count })).sort((a, b) => b.count - a.count);
}
function filterVisits(leads, f, areaOf) {
  return leads.filter((l) => {
    if (f.agentId && l.agentId !== f.agentId) return false;
    if (f.area && areaOf(l.property) !== f.area) return false;
    return true;
  });
}
function contactStatus(l) {
  if (l.stage === "Booked") return "Booked";
  if (l.stage === "Lost") return "Lost";
  if (l.stage === "Visit Booked" || l.stage === "Visit Done") return "In Visit";
  if (l.stage === "Qualified") return "Qualified";
  if (l.stage === "Contacted") return "Contacted";
  return "New";
}
function leadTimeline(s, lead) {
  const evs = lead.events.map((e) => ({ at: e.at, kind: "event", type: e.type, text: e.text }));
  const msgs = s.simQueue.filter((m) => m.leadId === lead.id).map((m) => ({ at: m.scheduledFor, kind: "message", type: m.kind, text: m.text, status: m.status }));
  return [...evs, ...msgs].sort((a, b) => +new Date(b.at) - +new Date(a.at));
}
function setFollowUp(s, lead, whenISO, note = "") {
  const when = new Date(whenISO);
  if (isNaN(when.getTime())) return { ok: false, error: "Please choose a valid date and time." };
  const first = lead.name.split(" ")[0];
  s.simQueue.unshift({
    id: "msg-" + Math.random().toString(36).slice(2, 8),
    leadId: lead.id,
    kind: "drip",
    text: note.trim() || `Hello ${first}, following up from Pinkwall Group \u2014 shall we fix a time for your site visit?`,
    scheduledFor: when.toISOString(),
    status: "queued",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  });
  lead.events.push({ at: (/* @__PURE__ */ new Date()).toISOString(), type: "note", text: `Follow-up set for ${when.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}${note.trim() ? ` \u2014 ${note.trim()}` : ""}` });
  return { ok: true };
}
function updateProfile(lead, fields) {
  const set = (k, v) => {
    if (v === void 0) return;
    const t = String(v).trim();
    if (t) lead[k] = t;
    else delete lead[k];
  };
  set("email", fields.email);
  set("propertyType", fields.propertyType);
  set("preferredArea", fields.preferredArea);
  set("decisionMaker", fields.decisionMaker);
  set("loanStatus", fields.loanStatus);
  if (fields.tags !== void 0) {
    const tags = fields.tags.map((x) => String(x).trim()).filter(Boolean);
    if (tags.length) lead.tags = tags;
    else delete lead.tags;
  }
  lead.events.push({ at: (/* @__PURE__ */ new Date()).toISOString(), type: "system", text: "Client details updated on the profile" });
}
function getProjectPrice(s, slug) {
  return (s.settings.projectPrices?.[slug] || "").trim();
}
function setProjectPrice(s, slug, price) {
  if (!s.settings.projectPrices) s.settings.projectPrices = {};
  const p = price.trim();
  if (p) s.settings.projectPrices[slug] = p;
  else delete s.settings.projectPrices[slug];
}
var SOURCES = [
  "Website",
  "Instagram Ad",
  "Facebook Ad",
  "WhatsApp",
  "Google Search Ad",
  "Google Business Profile",
  "99acres",
  "Magicbricks",
  "Housing.com",
  "Square Yards",
  "JustDial",
  "Walk-in",
  "Referral",
  "Reel / Organic Social",
  "Other"
];
var PAID_SOURCES = ["Instagram Ad", "Facebook Ad", "Google Search Ad", "99acres", "Magicbricks", "Housing.com", "Square Yards", "JustDial", "WhatsApp"];
var SOURCE_ALIASES = {
  website: "Website",
  "website-booking": "Website",
  "website booking": "Website",
  web: "Website",
  "instagram ad": "Instagram Ad",
  instagram: "Instagram Ad",
  "ig ad": "Instagram Ad",
  "facebook ad": "Facebook Ad",
  facebook: "Facebook Ad",
  "fb ad": "Facebook Ad",
  "meta ad": "Facebook Ad",
  "meta ads": "Facebook Ad",
  whatsapp: "WhatsApp",
  "google search ad": "Google Search Ad",
  "google ads": "Google Search Ad",
  google: "Google Search Ad",
  "google business profile": "Google Business Profile",
  gbp: "Google Business Profile",
  "google maps": "Google Business Profile",
  "99acres": "99acres",
  "99 acres": "99acres",
  "portal-99acres": "99acres",
  magicbricks: "Magicbricks",
  "magic bricks": "Magicbricks",
  "housing.com": "Housing.com",
  housing: "Housing.com",
  "square yards": "Square Yards",
  squareyards: "Square Yards",
  justdial: "JustDial",
  "just dial": "JustDial",
  "walk-in": "Walk-in",
  walkin: "Walk-in",
  "walk in": "Walk-in",
  referral: "Referral",
  referred: "Referral",
  reel: "Reel / Organic Social",
  "reel / organic social": "Reel / Organic Social",
  "organic social": "Reel / Organic Social",
  other: "Other",
  "sync check": "Other"
};
function normalizeSource(raw) {
  const t = String(raw || "").trim();
  if (!t) return "Website";
  const hit = SOURCES.find((x) => x.toLowerCase() === t.toLowerCase());
  if (hit) return hit;
  return SOURCE_ALIASES[t.toLowerCase()] || "Other";
}
var LOST_REASONS = ["Budget", "Location", "Bought elsewhere", "Not responding", "Wrong number", "Other"];
var INTEGRATION_DEFS = [
  {
    key: "database",
    name: "Database (Supabase)",
    method: "API \u2014 connect on the Connect screen (URL + publishable key)",
    sourceTag: "",
    steps: ["Create a free Supabase project (founder account).", "Run supabase/schema.sql in the SQL editor.", "Paste the Project URL + publishable (anon) key on the Connect screen \u2014 secret keys are rejected."],
    afterConnect: "Every website enquiry is also stored safely on the server, so a buyer's enquiry becomes visible to the agent."
  },
  {
    key: "whatsapp",
    name: "WhatsApp (Meta Cloud API)",
    method: "Official Meta Cloud API \u2014 activation pending Meta approval",
    sourceTag: "WhatsApp",
    steps: ["Client completes Meta Business verification (documents + code on the client's own phone).", "Register a new dedicated number for leads.", "Get message templates approved (usually within 24 hours).", "Add a payment method in Meta (per-message pricing)."],
    afterConnect: "60-second auto-reply on every new lead, visit reminders (T-24h + T-2h), and the 7-touch follow-up \u2014 all automatic. Until then, messages wait in the queue; nothing is faked.",
    needsReview: "Needs Meta Business verification + template approval. OTPs are never shared with us."
  },
  {
    key: "meta-ads",
    name: "Meta Ads / Lead Ads (Facebook + Instagram)",
    method: "Phase 1: manual spend entry + CSV. Phase 2: Meta API (webhook) after App Review",
    sourceTag: "Facebook Ad",
    steps: ["Client creates a Business Portfolio and keeps the Ad Account + Page + Instagram in it (client's card, client's account).", "Client gives Partner Access to the agency \u2014 the client stays the owner.", "We submit the Meta App for review (lead + ads permissions).", "After approval: one login + Allow on the Connect screen."],
    afterConnect: "New Lead Ads enquiries land in the CRM automatically (name, phone, campaign), spend syncs from Meta, and CPL updates itself. Until approval: enter spend manually below \u2014 the CPL board works today.",
    needsReview: "Needs Meta App Review + Business Verification \u2014 this takes weeks, not days. No date is promised."
  },
  {
    key: "instagram",
    name: "Instagram (Organic)",
    method: "Phase 2: Meta API after App Review. Today: manual entry / CSV",
    sourceTag: "Reel / Organic Social",
    steps: ["Make the Instagram account a Business/Creator account.", "Link it to the Facebook Page.", "After App Review: Connect \u2192 Meta login \u2192 Allow."],
    afterConnect: 'Views, reach and engagement for posts/reels appear on the board automatically. Reel enquiries are tagged "Reel / Organic Social" today via manual entry.',
    needsReview: "Needs Meta App Review. Personal accounts cannot use the Insights API."
  },
  {
    key: "facebook-page",
    name: "Facebook Page",
    method: "Phase 2: Meta API after App Review. Today: manual entry",
    sourceTag: "Facebook Ad",
    steps: ["Page admin access with the client.", "After App Review: Connect \u2192 Meta login \u2192 Allow."],
    afterConnect: "Page views, followers and post performance update automatically. Page enquiries are tagged today via manual entry.",
    needsReview: "Needs Meta App Review. Page insights need 100+ likes."
  },
  {
    key: "linkedin",
    name: "LinkedIn",
    method: "Manual CSV import only \u2014 LinkedIn's Lead Sync API is a restricted partner program",
    sourceTag: "Other",
    steps: ["Run LinkedIn ads as usual.", "Download leads as CSV from Campaign Manager.", "Import the CSV here \u2014 source is tagged automatically."],
    afterConnect: "Nothing automatic yet \u2014 LinkedIn lead sync needs partner approval (registered company + verified Page + vetting, no fixed timeline). CSV import is the honest route today.",
    needsReview: "Partner program \u2014 not practical for a small team right now. CSV only."
  },
  {
    key: "99acres",
    name: "99acres",
    method: "CSV import today. Lead push only via the 99acres account manager (paid advertiser accounts)",
    sourceTag: "99acres",
    steps: ["Client logs in to the 99acres seller dashboard (password stays with the client).", "Download the leads CSV (weekly is enough).", "Import it here \u2014 duplicates merge by phone automatically.", "Phase 2: give our webhook URL to the account manager to switch push ON."],
    afterConnect: "Today: CSV import puts every portal lead in the CRM with the right source tag. After push is enabled: new enquiries arrive automatically."
  },
  {
    key: "magicbricks",
    name: "Magicbricks",
    method: "CSV import today. PUSH integration only via the Magicbricks account manager",
    sourceTag: "Magicbricks",
    steps: ["Client logs in to the Magicbricks broker dashboard.", "Download the leads CSV and import it here.", "Phase 2: send a PUSH request to the account manager with our webhook URL."],
    afterConnect: "Today: CSV import with automatic phone de-duplication. After PUSH: enquiries arrive automatically."
  },
  {
    key: "housing",
    name: "Housing.com",
    method: "CSV import today. Builder-leads API exists for builders \u2014 broker eligibility to confirm with the account manager",
    sourceTag: "Housing.com",
    steps: ["Client logs in to the Housing dashboard.", "Download the leads CSV and import it here.", "Ask the Housing account manager what lead delivery the broker package includes."],
    afterConnect: "Today: CSV import with automatic phone de-duplication. API/push only if the package allows it."
  },
  {
    key: "squareyards",
    name: "Square Yards",
    method: "Manual entry / CSV. Webhook push only with an advertiser relationship (their team sets it up)",
    sourceTag: "Square Yards",
    steps: ["If the client advertises on Square Yards: give our webhook URL to their account manager.", "Otherwise: enter enquiries manually or import a CSV \u2014 source tag is automatic."],
    afterConnect: "With push: enquiries arrive automatically. Without a relationship: manual entry is the honest route."
  },
  {
    key: "justdial",
    name: "JustDial",
    method: "Manual entry from SMS/email today. Webhook (GET push) only via the JustDial account manager",
    sourceTag: "JustDial",
    steps: ["JustDial leads arrive by SMS + email + the business app.", "Enter them here the same hour \u2014 JustDial leads often go to several businesses at once, speed wins.", "Phase 2: give our webhook URL to the account manager."],
    afterConnect: "Today: fast manual entry with the right source tag. After the webhook: enquiries arrive automatically."
  },
  {
    key: "google-ads",
    name: "Google Search Ads (Lead Forms)",
    method: "Official self-serve webhook (Google Ads Help) \u2014 the only fully self-serve webhook in this list",
    sourceTag: "Google Search Ad",
    steps: ["Client creates a Lead Form asset in their own Google Ads account.", "Paste our webhook URL + key in the form settings (5 minutes).", 'Use "Send test data" to verify. Until then: email notifications + weekly CSV import.'],
    afterConnect: "Every lead-form submission lands in the CRM automatically. Google keeps leads 60 days; CSV download covers the last 30 days."
  },
  {
    key: "gbp",
    name: "Google Business Profile",
    method: "No lead delivery \u2014 Google only reports counts (calls, views, directions). Leads come via the website form or manual entry",
    sourceTag: "Google Business Profile",
    steps: ["Verify the Google Business Profile.", "Keep the phone number on the profile (calls are counted only then).", "Point the website link to our site \u2014 form enquiries arrive tagged automatically.", "Staff enters call enquiries manually with the GBP source tag."],
    afterConnect: "Profile performance counts (views/calls/directions) can be read after connection. Caller names/numbers are never provided by Google \u2014 calls are entered manually, honestly."
  }
];
function setIntegration(s, key, patch) {
  if (patch.apiKey && looksLikeSecretKey(patch.apiKey)) {
    return { ok: false, error: "This key will not work \u2014 never enter a secret/service key here. Use the publishable (anon) key on the Connect screen." };
  }
  if (patch.webhookUrl !== void 0 && patch.webhookUrl.trim() !== "") {
    const u = patch.webhookUrl.trim();
    if (looksLikeSecretKey(u) || !/^https?:\/\/\S+$/i.test(u)) {
      return { ok: false, error: "That is not a webhook URL \u2014 paste the https:// address only. Never paste a secret/service key here." };
    }
  }
  const cur = s.integrations[key] || { status: "pending" };
  const next = { ...cur, updatedAt: (/* @__PURE__ */ new Date()).toISOString() };
  if (patch.status) next.status = patch.status;
  if (patch.accountName !== void 0) next.accountName = patch.accountName.trim();
  if (patch.note !== void 0) next.note = patch.note.trim();
  if (patch.webhookUrl !== void 0) next.webhookUrl = patch.webhookUrl.trim();
  s.integrations[key] = next;
  return { ok: true };
}
var BENCHMARKS = {
  cplMeta: { range: "\u20B9150\u2013\u20B9500", source: "Realatic 2026 (India benchmarks)" },
  cplMetaJaipur: { range: "\u20B9200\u2013\u20B9350", source: "Realatic 2026 city-tier table (Jaipur)" },
  cplGoogle: { range: "\u20B9400\u2013\u20B91,200", source: "Realatic 2026" },
  cpl99acres: { range: "\u20B9300\u2013\u20B9800", source: "Realatic 2026" },
  cplMagicbricks: { range: "\u20B9350\u2013\u20B9900", source: "Realatic 2026" },
  cplHousing: { range: "\u20B9250\u2013\u20B9700", source: "Realatic 2026" },
  cplPortal: { range: "\u20B9250\u2013\u20B9900", source: "Realatic 2026 (portal range)" },
  enquiryToVisit: { range: "8\u201315% of all leads", source: "Advora / OwlClaw, Nov 2026" },
  visitToBooking: { range: "20\u201335% (agency) \xB7 ~10% (practitioner, of all done visits)", source: "Advora/OwlClaw 2026 \xB7 ClosingFox 2026 \u2014 definitions differ" },
  costPerVisit: { range: "\u20B92,000\u2013\u20B912,000 by segment", source: "Codingclave India 2026" },
  costPerBooking: { range: "\u20B98,750\u2013\u20B910,909 (model) \xB7 \u20B915,000\u2013\u20B91,50,000 (segment ranges)", source: "Realatic 2026 model \xB7 Codingclave 2026" },
  whatsappMsg: { range: "Marketing \u20B90.8631/msg \xB7 Utility \u20B90.115/msg (+ GST)", source: "Meta INR rate card, 1 Oct 2026" },
  responseTime: { range: "First call in 5 min vs 30 min: qualify odds 21\xD7", source: "InsideSales/MIT study, 2007 (contact + qualify odds, not bookings)" }
};
function benchmarkForSource(source) {
  switch (normalizeSource(source)) {
    case "Instagram Ad":
    case "Facebook Ad":
      return BENCHMARKS.cplMeta;
    case "Google Search Ad":
      return BENCHMARKS.cplGoogle;
    case "99acres":
      return BENCHMARKS.cpl99acres;
    case "Magicbricks":
      return BENCHMARKS.cplMagicbricks;
    case "Housing.com":
      return BENCHMARKS.cplHousing;
    case "Square Yards":
    case "JustDial":
      return BENCHMARKS.cplPortal;
    case "WhatsApp":
      return BENCHMARKS.whatsappMsg;
    default:
      return null;
  }
}
function dayKeyOf(ms) {
  return istDayKey(new Date(ms).toISOString());
}
function dayKeyAdd(key, days) {
  return new Date(Date.parse(key + "T00:00:00Z") + days * 864e5).toISOString().slice(0, 10);
}
function weekRangeIST(now = Date.now(), weekOffset = 0) {
  const today = dayKeyOf(now);
  const dow = (/* @__PURE__ */ new Date(today + "T00:00:00Z")).getUTCDay();
  const monday = dayKeyAdd(today, -((dow + 6) % 7) + weekOffset * 7);
  const sunday = dayKeyAdd(monday, 6);
  const fmt = (k) => (/* @__PURE__ */ new Date(k + "T00:00:00+05:30")).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
  return { start: monday, end: sunday, label: `${fmt(monday)} \u2013 ${fmt(sunday)}` };
}
function monthRangeIST(now = Date.now(), monthOffset = 0) {
  const today = dayKeyOf(now);
  const y = Number(today.slice(0, 4)), m = Number(today.slice(5, 7)) - 1 + monthOffset;
  const start = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
  const end = new Date(Date.UTC(y, m + 1, 0)).toISOString().slice(0, 10);
  const label = (/* @__PURE__ */ new Date(start + "T00:00:00+05:30")).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
  return { start, end, label };
}
function inDayRange(iso, r) {
  if (!iso) return false;
  const k = istDayKey(iso);
  return !!k && k >= r.start && k <= r.end;
}
function leadsInRange(s, r) {
  return r ? s.leads.filter((l) => inDayRange(l.createdAt, r)) : s.leads;
}
function addSpendEntry(s, input) {
  const amount = Math.round(Number(input.amountInr) || 0);
  if (amount <= 0) return { ok: false, error: "Enter the actual amount charged (\u20B9, GST included) \u2014 it must be more than zero." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date || "")) return { ok: false, error: "Pick the date this spend belongs to." };
  const entry = {
    id: "sp-" + Math.random().toString(36).slice(2, 9),
    source: input.source === "Offline / Other" ? "Offline / Other" : normalizeSource(input.source),
    campaignId: input.campaignId || void 0,
    project: input.project || void 0,
    date: input.date,
    amountInr: amount,
    kind: input.kind || "ad",
    note: input.note?.trim() || void 0,
    renewalDate: input.renewalDate || void 0,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  s.spendEntries.unshift(entry);
  return { ok: true, entry };
}
function deleteSpendEntry(s, id) {
  s.spendEntries = s.spendEntries.filter((e) => e.id !== id);
}
function addCampaign(s, input) {
  if (!input.name.trim()) return { ok: false, error: 'Give the campaign a name \u2014 e.g. "Vaishali Nagar 3BHK \u2014 Diwali Push".' };
  const c = {
    id: "cp-" + Math.random().toString(36).slice(2, 9),
    name: input.name.trim(),
    platform: input.platform || "Meta",
    project: input.project || "",
    budgetInr: Math.max(0, Math.round(Number(input.budgetInr) || 0)),
    startDate: input.startDate || "",
    endDate: input.endDate || "",
    status: input.status || "Draft",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  s.campaigns.unshift(c);
  return { ok: true, campaign: c };
}
function setCampaignStatus(s, id, status) {
  const c = s.campaigns.find((x) => x.id === id);
  if (c) c.status = status;
}
function spendInRange(s, r, f) {
  return s.spendEntries.filter((e) => e.date >= r.start && e.date <= r.end).filter((e) => !f?.source || e.source === f.source).filter((e) => !f?.campaignId || e.campaignId === f.campaignId).filter((e) => !f?.project || e.project === f.project).filter((e) => !f?.kind || e.kind === f.kind).reduce((a, e) => a + e.amountInr, 0);
}
function spendThisMonth(s, now = Date.now()) {
  const entered = spendInRange(s, monthRangeIST(now));
  return entered > 0 ? entered : s.settings.monthlySpend || 0;
}
function lastSpendEnteredAt(s, source) {
  const list = s.spendEntries.filter((e) => !source || e.source === source);
  return list.length ? list.map((e) => e.createdAt).sort().slice(-1)[0] : null;
}
function cplOf(spend, leads) {
  return spend > 0 && leads > 0 ? Math.round(spend / leads) : null;
}
function costPerVisitOf(spend, visitsDone) {
  return spend > 0 && visitsDone > 0 ? Math.round(spend / visitsDone) : null;
}
function costPerBookingOf(spend, bookings) {
  return spend > 0 && bookings > 0 ? Math.round(spend / bookings) : null;
}
function pctOf(part, whole) {
  return whole > 0 ? Math.round(part / whole * 100) : null;
}
function bookingsEver(leads) {
  return leads.filter((l) => l.stage === "Booked" || l.events.some((e) => e.type === "stage" && /Stage changed: Booked/.test(e.text))).length;
}
function cancelledBookings(leads) {
  return leads.filter((l) => l.stage === "Lost" && l.events.some((e) => e.type === "stage" && /Stage changed: Booked/.test(e.text))).length;
}
function sourceVerdict(st) {
  if (!(st.leads >= 30 && st.weeksOfData >= 4 && st.spend > 0)) {
    return { kind: "nodata", text: "Not enough data yet \u2014 no decision" };
  }
  if (st.visitsDone === 0) return { kind: "stop", text: "Consider stopping \u2014 spend with zero visits" };
  if (st.costPerVisit !== null && st.costPerVisit <= 12e3) return { kind: "worth", text: "Worth it \u2014 money well spent" };
  return { kind: "stop", text: "Consider stopping \u2014 cost per visit is high" };
}
function sourceStats(s, r) {
  const leads = leadsInRange(s, r);
  const spendRange = r || { start: "0000-01-01", end: "9999-12-31", label: "All time" };
  const keys = /* @__PURE__ */ new Set([...SOURCES]);
  for (const l of leads) keys.add(l.source);
  for (const e of s.spendEntries) if (e.source !== "Offline / Other") keys.add(e.source);
  const out = [];
  for (const source of keys) {
    const ls = leads.filter((l) => l.source === source);
    const spend = spendInRange(s, spendRange, { source });
    if (!ls.length && !spend) continue;
    const visitsDone = ls.filter((l) => l.visitStatus === "done").length;
    const visitsBooked = ls.filter((l) => l.visitStatus === "booked").length;
    const bookings = bookingsEver(ls);
    const times = ls.map((l) => +new Date(l.createdAt)).filter((n) => isFinite(n));
    const weeks = times.length ? Math.max(1, Math.ceil((Math.max(...times) - Math.min(...times)) / (7 * 864e5))) : 0;
    const base = {
      source,
      leads: ls.length,
      visitsDone,
      visitsBooked,
      bookings,
      lost: ls.filter((l) => l.stage === "Lost").length,
      spend,
      cpl: cplOf(spend, ls.length),
      costPerVisit: costPerVisitOf(spend, visitsDone),
      costPerBooking: costPerBookingOf(spend, bookings),
      convVisitPct: pctOf(visitsDone, ls.length),
      convBookingPct: pctOf(bookings, visitsDone),
      paid: PAID_SOURCES.includes(source),
      firstLeadAt: times.length ? new Date(Math.min(...times)).toISOString() : null,
      lastLeadAt: times.length ? new Date(Math.max(...times)).toISOString() : null,
      weeksOfData: weeks
    };
    out.push({ ...base, verdict: sourceVerdict(base) });
  }
  return out.sort((a, b) => b.leads - a.leads || b.spend - a.spend);
}
function campaignStats(s) {
  return s.campaigns.map((c) => {
    const spend = s.spendEntries.filter((e) => e.campaignId === c.id).reduce((a, e) => a + e.amountInr, 0);
    const ls = s.leads.filter((l) => l.campaignId === c.id);
    const visitsDone = ls.filter((l) => l.visitStatus === "done").length;
    const bookings = bookingsEver(ls);
    const leftPct = c.budgetInr > 0 ? Math.round((c.budgetInr - spend) / c.budgetInr * 100) : null;
    const usedPct = c.budgetInr > 0 ? spend / c.budgetInr * 100 : 0;
    return {
      campaign: c,
      spend,
      budgetLeftPct: leftPct,
      alert: usedPct >= 100 ? "100" : usedPct >= 80 ? "80" : "",
      leads: ls.length,
      visitsDone,
      bookings,
      cpl: cplOf(spend, ls.length),
      costPerVisit: costPerVisitOf(spend, visitsDone),
      costPerBooking: costPerBookingOf(spend, bookings)
    };
  });
}
function moneyControl(s, now = Date.now()) {
  const todayK = dayKeyOf(now);
  const week = weekRangeIST(now);
  const month = monthRangeIST(now);
  const dayRange = { start: todayK, end: todayK, label: "Today" };
  const monthLeads = leadsInRange(s, month);
  const spendToday = spendInRange(s, dayRange);
  const spendWeek = spendInRange(s, week);
  const spendMonthEntered = spendInRange(s, month);
  const spendMonth = spendMonthEntered > 0 ? spendMonthEntered : s.settings.monthlySpend || 0;
  const daysElapsed = Math.max(1, Number(todayK.slice(8, 10)));
  const burnRate = spendMonthEntered > 0 ? Math.round(spendMonthEntered / daysElapsed) : null;
  const budget = s.settings.monthlyBudget || s.settings.monthlySpend || 0;
  const budgetLeftPct = budget > 0 && spendMonthEntered > 0 ? Math.round((budget - spendMonthEntered) / budget * 100) : null;
  const projectedEnd = burnRate && budget > spendMonthEntered ? dayKeyAdd(todayK, Math.ceil((budget - spendMonthEntered) / burnRate)) : null;
  const bySource = sourceStats(s, month);
  const byCampaign = campaignStats(s);
  const projects2 = /* @__PURE__ */ new Map();
  for (const e of s.spendEntries.filter((x) => x.date >= month.start && x.date <= month.end && x.project)) {
    const p = projects2.get(e.project) || { project: e.project, spend: 0, leads: 0, visitsDone: 0, bookings: 0 };
    p.spend += e.amountInr;
    projects2.set(e.project, p);
  }
  for (const l of monthLeads) {
    const key = String(l.property || "").trim() || "Not specified";
    const p = projects2.get(key) || { project: key, spend: 0, leads: 0, visitsDone: 0, bookings: 0 };
    p.leads++;
    if (l.visitStatus === "done") p.visitsDone++;
    projects2.set(key, p);
  }
  for (const p of projects2.values()) p.bookings = bookingsEver(monthLeads.filter((l) => (String(l.property || "").trim() || "Not specified") === p.project));
  const totalMonthLeads = Math.max(1, monthLeads.length);
  const byAgent = s.agents.map((a) => {
    const ls = monthLeads.filter((l) => l.agentId === a.id);
    const visitsDone = ls.filter((l) => l.visitStatus === "done").length;
    const bookings = bookingsEver(ls);
    const estSpend = spendMonthEntered > 0 ? Math.round(spendMonthEntered * ls.length / totalMonthLeads) : 0;
    return { agentId: a.id, name: a.name, leads: ls.length, calls: ls.reduce((n, l) => n + l.callCount, 0), visitsDone, bookings, estSpend, costPerBooking: costPerBookingOf(estSpend, bookings) };
  });
  const whatsappSpend = spendInRange(s, month, { kind: "whatsapp" });
  const packageSpend = spendInRange(s, month, { kind: "package" });
  const offlineSpend = spendInRange(s, month, { kind: "offline" });
  const renewals = s.spendEntries.filter((e) => e.kind === "package" && e.renewalDate && e.renewalDate >= todayK && e.renewalDate <= dayKeyAdd(todayK, 7));
  const visitsDoneMonth = monthLeads.filter((l) => l.visitStatus === "done").length;
  const bookingsMonth = bookingsEver(monthLeads);
  const dealValueMonth = monthLeads.reduce((a, l) => a + (l.dealValueInr || 0), 0);
  const roiRanking = [...bySource].filter((x) => x.paid).map((x) => {
    const dealValue = monthLeads.filter((l) => l.source === x.source).reduce((a, l) => a + (l.dealValueInr || 0), 0);
    const roi = dealValue > 0 && x.spend > 0 ? Math.round((dealValue - x.spend) / x.spend * 100) : null;
    return { source: x.source, leads: x.leads, bookings: x.bookings, spend: x.spend, costPerBooking: x.costPerBooking, dealValue, roi, verdict: x.verdict };
  }).sort((a, b) => (a.costPerBooking ?? Infinity) - (b.costPerBooking ?? Infinity));
  return {
    spendToday,
    spendWeek,
    spendMonth,
    spendMonthEntered,
    burnRate,
    budget,
    budgetLeftPct,
    projectedEnd,
    bySource,
    byCampaign,
    byProject: [...projects2.values()].sort((a, b) => b.leads - a.leads),
    byAgent,
    whatsappSpend,
    packageSpend,
    offlineSpend,
    renewals,
    overall: {
      leads: monthLeads.length,
      visitsDone: visitsDoneMonth,
      bookings: bookingsMonth,
      cpl: cplOf(spendMonth, monthLeads.length),
      costPerVisit: costPerVisitOf(spendMonth, visitsDoneMonth),
      costPerBooking: costPerBookingOf(spendMonth, bookingsMonth),
      dealValue: dealValueMonth
    },
    roiRanking,
    leak: leakMeter(s, now),
    lastSpendAt: lastSpendEnteredAt(s),
    repeatEnquiries: repeatEnquiryCount(s)
  };
}
function repeatEnquiryCount(s) {
  return s.leads.reduce((n, l) => n + l.events.filter((e) => e.type === "created" && /Repeat enquiry/.test(e.text)).length, 0);
}
function stagesEverReached(l) {
  const set = /* @__PURE__ */ new Set([l.stage]);
  for (const e of l.events) {
    if (e.type !== "stage") continue;
    const m = e.text.match(/Stage changed: ([A-Za-z ]+?)(?: \(bulk\))?$/);
    if (m) set.add(m[1].trim());
  }
  if (l.visitStatus === "done" || l.visitStatus === "noshow") {
    set.add("Visit Booked");
  }
  if (l.visitStatus === "done") set.add("Visit Done");
  return set;
}
function everReachedFunnel(leads) {
  const reached = (stages) => leads.filter((l) => {
    const s = stagesEverReached(l);
    return stages.some((x) => s.has(x));
  }).length;
  const raw = [
    { key: "enquiries", label: "Enquiries", count: leads.length },
    { key: "contacted", label: "Contacted", count: reached(["Contacted", "Qualified", "Visit Booked", "Visit Done", "Booked"]) },
    { key: "qualified", label: "Qualified", count: reached(["Qualified", "Visit Booked", "Visit Done", "Booked"]) },
    { key: "visitBooked", label: "Visit Booked", count: reached(["Visit Booked", "Visit Done", "Booked"]) },
    { key: "visitDone", label: "Visit Done", count: reached(["Visit Done", "Booked"]) },
    { key: "booked", label: "Booked", count: bookingsEver(leads) }
  ];
  return raw.map((x, i) => ({ ...x, pctFromPrev: i === 0 || raw[i - 1].count === 0 ? null : Math.round(x.count / raw[i - 1].count * 100) }));
}
function visitOutcomes(leads, now = Date.now()) {
  const due = leads.filter((l) => l.visitAt && new Date(l.visitAt).getTime() < now);
  const done = due.filter((l) => l.visitStatus === "done").length;
  const noshowEvents = leads.reduce((n, l) => n + Math.max(l.noShowCount || 0, l.events.filter((e) => e.type === "visit" && /did not show up/.test(e.text)).length), 0);
  const booked = leads.filter((l) => l.visitStatus === "booked").length;
  return { booked, done, noshow: noshowEvents, noshowPct: pctOf(noshowEvents, done + noshowEvents) };
}
function responseStats(s, leads) {
  const mins = [];
  let withinHour = 0;
  for (const l of leads) {
    const firstCall = l.events.find((e) => e.type === "call");
    if (!firstCall) continue;
    const m = (new Date(firstCall.at).getTime() - new Date(l.createdAt).getTime()) / 6e4;
    if (m >= 0) {
      mins.push(m);
      if (m <= 60) withinHour++;
    }
  }
  mins.sort((a, b) => a - b);
  const median = mins.length ? Math.round(mins[Math.floor(mins.length / 2)]) : null;
  return { called: mins.length, withinHour, pct: pctOf(withinHour, mins.length), medianMinutes: median, fromEntry: leads.some((l) => !l.enquiryAt) };
}
function ageingBuckets(s, now = Date.now()) {
  const active = s.leads.filter((l) => l.stage !== "Lost" && l.stage !== "Booked");
  const b = (lo, hi) => active.filter((l) => {
    const d = leadAgeHours(l, now) / 24;
    return d >= lo && d < hi;
  }).length;
  return [
    { label: "0\u20131 days", count: b(0, 2) },
    { label: "2\u20137 days", count: b(2, 8) },
    { label: "8\u201314 days", count: b(8, 15) },
    { label: "15\u201330 days", count: b(15, 31) },
    { label: "30+ days", count: b(31, Infinity) }
  ];
}
function reportForRange(s, r, prev, now) {
  const leads = leadsInRange(s, r);
  const prevLeads = leadsInRange(s, prev);
  const spend = spendInRange(s, r);
  const visitsDone = leads.filter((l) => l.visitStatus === "done").length;
  const bookings = bookingsEver(leads);
  const prevVisitsDone = prevLeads.filter((l) => l.visitStatus === "done").length;
  const prevBookings = bookingsEver(prevLeads);
  const srcRows = sourceStats(s, r);
  const prevBySource = new Map(sourceStats(s, prev).map((x) => [x.source, x.leads]));
  const overdue = s.leads.filter((l) => isOverdue(l, now)).sort((a, b) => sinceCallHours(b, now) - sinceCallHours(a, now));
  const notActed = s.leads.filter((l) => l.callCount === 0 && l.stage !== "Lost" && l.stage !== "Booked").sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
  const agentRows = s.agents.map((a) => {
    const ls = leads.filter((l) => l.agentId === a.id);
    return {
      agentId: a.id,
      name: a.name,
      leads: ls.length,
      calls: ls.reduce((n, l) => n + l.callCount, 0),
      visitsDone: ls.filter((l) => l.visitStatus === "done").length,
      bookings: bookingsEver(ls),
      overdue: s.leads.filter((l) => l.agentId === a.id && isOverdue(l, now)).length,
      convPct: pctOf(ls.filter((l) => l.visitStatus === "done").length, ls.length)
    };
  });
  const lost = leads.filter((l) => l.stage === "Lost");
  const lostReasons = /* @__PURE__ */ new Map();
  for (const l of lost) lostReasons.set(l.lostReason || "Reason not recorded", (lostReasons.get(l.lostReason || "Reason not recorded") || 0) + 1);
  return {
    range: r,
    prevRange: prev,
    headline: {
      leads: leads.length,
      prevLeads: prevLeads.length,
      visitsDone,
      prevVisitsDone,
      bookings,
      prevBookings,
      spend,
      cpl: cplOf(spend, leads.length),
      costPerVisit: costPerVisitOf(spend, visitsDone),
      costPerBooking: costPerBookingOf(spend, bookings)
    },
    sources: srcRows.map((x) => ({ ...x, prevLeads: prevBySource.get(x.source) || 0 })),
    funnel: everReachedFunnel(leads),
    speed: responseStats(s, leads),
    agents: agentRows,
    overdueCount: overdue.length,
    overdueTop: overdue.slice(0, 5).map((l) => ({ id: l.id, name: l.name, waitingHours: Math.floor(sinceCallHours(l, now)) })),
    notActedCount: notActed.length,
    notActedTop: notActed.slice(0, 5).map((l) => ({ id: l.id, name: l.name, waitingHours: Math.floor(leadAgeHours(l, now)) })),
    visits: visitOutcomes(leads, now),
    topProjects: enquiriesByProject({ ...s, leads }).slice(0, 5),
    ageing: ageingBuckets(s, now),
    leak: leakMeter(s, now),
    lostCount: lost.length,
    lostReasons: [...lostReasons.entries()].map(([reason, count]) => ({ reason, count })).sort((a, b) => b.count - a.count),
    cancelledBookings: cancelledBookings(leads),
    repeatEnquiries: repeatEnquiryCount(s)
  };
}
function weeklyReport(s, now = Date.now(), weekOffset = 0) {
  return reportForRange(s, weekRangeIST(now, weekOffset), weekRangeIST(now, weekOffset - 1), now);
}
function monthlyReport(s, now = Date.now(), monthOffset = 0) {
  const base = reportForRange(s, monthRangeIST(now, monthOffset), monthRangeIST(now, monthOffset - 1), now);
  const trend = [monthOffset - 2, monthOffset - 1, monthOffset].map((off) => {
    const r = monthRangeIST(now, off);
    const ls = leadsInRange(s, r);
    const spend = spendInRange(s, r);
    const vd = ls.filter((l) => l.visitStatus === "done").length;
    return { label: r.label, leads: ls.length, visitsDone: vd, bookings: bookingsEver(ls), spend, cpl: cplOf(spend, ls.length), costPerVisit: costPerVisitOf(spend, vd) };
  });
  return { ...base, trend, money: moneyControl(s, now) };
}
var PORTAL_CSV_MAPS = [
  { key: "99acres", label: "99acres", source: "99acres", columns: { name: ["name", "lead name", "customer name", "enquirer"], phone: ["phone", "mobile", "contact", "phone number", "mobile number"], email: ["email", "email id"], property: ["property", "project", "project name", "listing"], budget: ["budget", "price", "requirement"], enquiryDate: ["enquiry date", "date", "lead date", "created"] } },
  { key: "magicbricks", label: "Magicbricks", source: "Magicbricks", columns: { name: ["name", "lead name", "buyer name"], phone: ["phone", "mobile", "contact number", "mobile number"], email: ["email"], property: ["property", "project", "property name"], budget: ["budget"], enquiryDate: ["date", "enquiry date", "lead date"] } },
  { key: "housing", label: "Housing.com", source: "Housing.com", columns: { name: ["name", "lead name"], phone: ["phone", "mobile", "contact"], email: ["email"], property: ["project", "property"], budget: ["budget"], enquiryDate: ["date", "enquiry date"] } },
  { key: "squareyards", label: "Square Yards", source: "Square Yards", columns: { name: ["name", "lead name"], phone: ["phone", "mobile", "contact"], email: ["email"], property: ["project", "property"], budget: ["budget"], enquiryDate: ["date", "enquiry date"] } },
  { key: "justdial", label: "JustDial", source: "JustDial", columns: { name: ["name", "customer name"], phone: ["phone", "mobile", "number", "contact"], email: ["email"], property: ["requirement", "property", "category"], budget: ["budget"], enquiryDate: ["date", "enquiry date"] } },
  { key: "google", label: "Google Ads Lead Form", source: "Google Search Ad", columns: { name: ["name", "full name"], phone: ["phone", "phone number", "mobile"], email: ["email"], property: ["project", "property"], budget: ["budget"], enquiryDate: ["date", "created", "timestamp"] } },
  { key: "linkedin", label: "LinkedIn", source: "Other", columns: { name: ["name", "full name", "first name"], phone: ["phone", "mobile", "phone number"], email: ["email", "email address"], property: ["project", "property"], budget: ["budget"], enquiryDate: ["date", "submitted at"] } },
  { key: "generic", label: "Other / Generic CSV", source: "Other", columns: { name: ["name", "full name", "lead name"], phone: ["phone", "mobile", "phone number", "contact"], email: ["email"], property: ["project", "property"], budget: ["budget"], enquiryDate: ["date", "enquiry date", "created"] } }
];
function parseCSV(text) {
  const lines = String(text || "").replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (!lines.length) return { headers: [], rows: [] };
  const split = (line) => {
    const out = [];
    let cur = "";
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (q) {
        if (c === '"') {
          if (line[i + 1] === '"') {
            cur += '"';
            i++;
          } else q = false;
        } else cur += c;
      } else if (c === '"') q = true;
      else if (c === ",") {
        out.push(cur.trim());
        cur = "";
      } else cur += c;
    }
    out.push(cur.trim());
    return out;
  };
  const headers = split(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim());
  const rows = lines.slice(1).map((line) => {
    const cells = split(line);
    const row = {};
    headers.forEach((h, i) => {
      row[h] = cells[i] || "";
    });
    return row;
  });
  return { headers, rows };
}
function csvPreview(s, text, portalKey) {
  const portal = PORTAL_CSV_MAPS.find((p) => p.key === portalKey) || PORTAL_CSV_MAPS[PORTAL_CSV_MAPS.length - 1];
  const { rows } = parseCSV(text);
  const pick = (row, field) => {
    for (const col of portal.columns[field] || []) if (row[col]) return row[col];
    return "";
  };
  const existingPhones = new Set(s.leads.filter((l) => l.stage !== "Lost").map((l) => l.phone));
  const seen = /* @__PURE__ */ new Set();
  const out = rows.map((row) => {
    const name = pick(row, "name");
    const phone = normalizePhone(pick(row, "phone"));
    const base = { name, phone, email: pick(row, "email"), property: pick(row, "property"), budget: pick(row, "budget"), enquiryDate: pick(row, "enquiryDate") };
    if (!name || name.length < 2) return { ...base, status: "error", error: "Name missing" };
    if (!/^[6-9]\d{9}$/.test(phone)) return { ...base, status: "error", error: "Invalid mobile number" };
    if (existingPhones.has(phone) || seen.has(phone)) return { ...base, status: "duplicate" };
    seen.add(phone);
    return { ...base, status: "new" };
  });
  return { portal, rows: out, newCount: out.filter((r) => r.status === "new").length, dupCount: out.filter((r) => r.status === "duplicate").length, errorCount: out.filter((r) => r.status === "error").length };
}
function csvImport(s, preview) {
  let added = 0, merged = 0, skipped = 0;
  for (const r of preview.rows) {
    if (r.status === "error") {
      skipped++;
      continue;
    }
    const res = addLead(s, { name: r.name, phone: r.phone, property: r.property, budget: r.budget, source: preview.portal.source, enquiryAt: r.enquiryDate || void 0 });
    if (r.email && !res.lead.email) res.lead.email = r.email;
    if (res.merged) merged++;
    else added++;
  }
  s.audit.unshift({ at: (/* @__PURE__ */ new Date()).toISOString(), who: "Owner", what: `CSV import (${preview.portal.label}): ${added} new, ${merged} merged, ${skipped} skipped` });
  return { added, merged, skipped };
}
function setLostReason(lead, reason) {
  const t = String(reason || "").trim();
  if (t) {
    lead.lostReason = t;
    lead.events.push({ at: (/* @__PURE__ */ new Date()).toISOString(), type: "note", text: `Lost reason: ${t}` });
  } else delete lead.lostReason;
}
function setDealValue(lead, inr) {
  const v = Math.round(Number(inr) || 0);
  if (v > 0) {
    lead.dealValueInr = v;
    lead.events.push({ at: (/* @__PURE__ */ new Date()).toISOString(), type: "note", text: `Deal value recorded: \u20B9${v.toLocaleString("en-IN")}` });
  } else delete lead.dealValueInr;
}
function setLeadCampaign(lead, campaignId) {
  if (campaignId) lead.campaignId = campaignId;
  else delete lead.campaignId;
}
var SERVER_COLUMNS = ["id", "client_id", "name", "phone", "budget", "timeline", "property", "message", "source", "stage", "agent_id", "created_at", "visit_at"];
function looksLikeSecretKey(k) {
  return /service_role|secret/i.test(k) || k.startsWith("eyJ") && k.length > 200 && /service/i.test(k);
}
async function supabaseInsert(s, table, row) {
  const { supabaseUrl, supabaseKey } = s.connect;
  if (!supabaseUrl || !supabaseKey) return { ok: false, note: "Database is not connected \u2014 data is currently stored on this device only. Connect Supabase from the Connect screen." };
  if (looksLikeSecretKey(supabaseKey)) return { ok: false, note: "This key will not work \u2014 please enter the publishable (anon) key, never the secret key." };
  try {
    const res = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/${table}`, {
      method: "POST",
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(row)
    });
    if (res.ok) {
      s.connect.lastSyncAt = (/* @__PURE__ */ new Date()).toISOString();
      s.connect.lastSyncNote = "Sync successful \u2713";
      return { ok: true, note: "Sync successful \u2713" };
    }
    const txt = await res.text();
    s.connect.lastSyncNote = `Sync failed (${res.status}): ${txt.slice(0, 120)}`;
    return { ok: false, note: s.connect.lastSyncNote };
  } catch (e) {
    s.connect.lastSyncNote = "Network error \u2014 sync did not go through; your data is safe on this device.";
    return { ok: false, note: s.connect.lastSyncNote };
  }
}
async function syncLeadToSupabase(s, lead) {
  const row = {
    id: lead.id,
    client_id: CLIENT_ID,
    name: lead.name,
    phone: lead.phone,
    budget: lead.budget,
    timeline: lead.timeline,
    property: lead.property,
    message: lead.message,
    source: lead.source,
    stage: lead.stage,
    agent_id: lead.agentId,
    created_at: lead.createdAt,
    visit_at: lead.visitAt || null
  };
  return supabaseInsert(s, "leads", row);
}
var VISIT_COLUMNS = ["client_id", "lead_id", "visit_at", "status"];
var EVENT_COLUMNS = ["client_id", "lead_id", "type", "text", "created_at"];
async function syncVisitToSupabase(s, lead) {
  if (!lead.visitAt) return { ok: false, note: "No visit to sync." };
  return supabaseInsert(s, "visits", {
    client_id: CLIENT_ID,
    lead_id: lead.id,
    visit_at: lead.visitAt,
    status: lead.visitStatus || "booked"
  });
}
async function syncLeadEventToSupabase(s, leadId, event) {
  return supabaseInsert(s, "lead_events", {
    client_id: CLIENT_ID,
    lead_id: leadId,
    type: event.type,
    text: event.text,
    created_at: event.at
  });
}
function syncLatestEvent(s, lead) {
  const ev = lead.events[lead.events.length - 1];
  if (!ev) return;
  syncLeadEventToSupabase(s, lead.id, ev).then(() => saveState(s)).catch(() => {
  });
}
export {
  BENCHMARKS,
  CLIENT_ID,
  DRIP_PLAN,
  EVENT_COLUMNS,
  INTEGRATION_DEFS,
  LOST_REASONS,
  MODULES,
  PAID_SOURCES,
  PORTAL_CSV_MAPS,
  SERVER_COLUMNS,
  SOURCES,
  STAGES,
  VISIT_COLUMNS,
  addCampaign,
  addLead,
  addSpendEntry,
  ageingBuckets,
  attentionCount,
  benchmarkForSource,
  bookVisit,
  bookingsEver,
  campaignStats,
  cancelledBookings,
  contactStatus,
  conversionFunnel,
  costPerBookingOf,
  costPerVisit,
  costPerVisitOf,
  cplOf,
  csvImport,
  csvPreview,
  customerReplied,
  dayKeyAdd,
  dayKeyOf,
  defaultState,
  deleteSpendEntry,
  enquiriesByProject,
  enquiriesVisitsSeries,
  everReachedFunnel,
  featureOn,
  filterVisits,
  firstDeadline,
  getProjectPrice,
  inDayRange,
  isOverdue,
  lastSpendEnteredAt,
  leadAgeHours,
  leadTimeline,
  leadsToCSV,
  leakMeter,
  loadState,
  looksLikeSecretKey,
  markVisit,
  moneyControl,
  monthRangeIST,
  monthlyReport,
  morningList,
  nextAgent,
  normalizeSource,
  parseCSV,
  pctOf,
  repeatEnquiryCount,
  repool,
  repoolReady,
  responseStats,
  saveState,
  scheduleDrip,
  scoreLead,
  setCampaignStatus,
  setDealValue,
  setFollowUp,
  setIntegration,
  setLeadCampaign,
  setLostReason,
  setProjectPrice,
  setToggle,
  setupStatus,
  sinceCallHours,
  sourceStats,
  sourceVerdict,
  speedStats,
  spendInRange,
  spendThisMonth,
  stageCounts,
  stagesEverReached,
  syncLatestEvent,
  syncLeadEventToSupabase,
  syncLeadToSupabase,
  syncVisitToSupabase,
  updateProfile,
  visitOutcomes,
  weekRangeIST,
  weeklyReport
};
