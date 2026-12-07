// RE OS — Data layer + logics (Blueprint §11.4 L1–L16, §12 N1/N2/N12).
//
// Data layer (Route 2, Shivaaye pattern): until Supabase is connected, data stays in this
// browser's localStorage — the activation status is shown clearly on the admin screens.
// The Supabase-ready adapter is below: once the URL + publishable key are entered on the
// Connect screen, plain-INSERT sync starts (SERVER_COLUMNS allowlist, no upsert — Shivaaye
// sync lesson). WhatsApp auto-send activates after Meta approval — until then messages stay
// in the queue and no fake "sent" is ever shown.
//
// Logics live here (pure functions — tested in Node):
//  L1 Hot/Warm/Cold score · L2 7-touch drip · N2 drip auto-pause · L3 60-sec reply (queue)
//  L4 reminder chain · L5 duplicate (phone = identity) · L6 source tag · L8 morning ranking
//  L12 cost-per-visit · L13 leak meter · L14 toggle OFF behaviour · L15 assignment · L16 escalation
//  N1 lead repooling (4h no-call) · N12 timeline question (in the score)

import { normalizePhone, istDayKey as _istDayKey } from "./ui";

export type Stage = "New" | "Contacted" | "Qualified" | "Visit Booked" | "Visit Done" | "Booked" | "Lost";
export const STAGES: Stage[] = ["New", "Contacted", "Qualified", "Visit Booked", "Visit Done", "Booked", "Lost"];

export interface LeadEvent {
  at: string;
  type: "created" | "call" | "note" | "stage" | "message" | "visit" | "system" | "reply";
  text: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string; // normalized 10-digit
  budget: string; // e.g. "₹50–75 Lakh" | "" (not shared)
  timeline: string; // N12: "1–3 months" | "3–6 months" | "6+ months" | ""
  property: string; // project slug or name
  message: string;
  source: string; // L6 source tag
  stage: Stage;
  agentId: string;
  createdAt: string;
  lastCallAt?: string;
  callCount: number;
  replied: boolean; // customer replied on WhatsApp (score + drip pause)
  brochureSeen: boolean;
  visitAt?: string; // ISO datetime
  visitStatus?: "booked" | "done" | "noshow";
  noShowCount: number;
  dripPaused: boolean;
  dripStep: number; // how many touches have been queued/scheduled
  events: LeadEvent[];
  // Client-profile fields (filled by staff on the profile — optional, never invented).
  email?: string;
  propertyType?: string; // Plot | Villa | Farm | Flat | Shop | Other
  preferredArea?: string; // free text; falls back to the project's corridor for display
  decisionMaker?: string; // family / decision-maker info, if recorded
  loanStatus?: string; // Not needed | Applied | Pre-approved | Approved
  tags?: string[];
  // Money-control fields (Integrations round, 6 Dec 2026 — all optional, never invented).
  campaignId?: string; // campaign this enquiry came from (Campaigns planner)
  dealValueInr?: number; // booking amount / brokerage ₹ — only when staff enters it on a Booked lead
  lostReason?: string; // picklist value when the lead is Lost (Budget / Location / Bought elsewhere / Not responding / Wrong number / Other)
  enquiryAt?: string; // actual enquiry time for manual/CSV leads (createdAt = CRM entry time otherwise)
}

export interface Agent {
  id: string;
  name: string;
  phone: string;
}

export interface SimMessage {
  id: string;
  leadId: string;
  kind: "auto-reply" | "reminder-24h" | "reminder-2h" | "noshow-rebook" | "drip" | "morning-guide";
  text: string;
  scheduledFor: string; // ISO
  status: "queued" | "sent" | "paused" | "cancelled"; // "sent" only after real WhatsApp activation
  createdAt: string;
}

export interface AuditEntry {
  at: string;
  who: string;
  what: string;
}

export interface StoreState {
  leads: Lead[];
  agents: Agent[];
  simQueue: SimMessage[];
  toggles: Record<string, boolean>;
  audit: AuditEntry[];
  settings: { monthlySpend: number; monthlyBudget?: number; lastExportAt?: string; waNumber?: string; projectPrices?: Record<string, string> };
  connect: { supabaseUrl: string; supabaseKey: string; lastSyncAt?: string; lastSyncNote?: string };
  // Integrations round (6 Dec 2026): campaigns + dated spend entries + per-platform
  // connect state. All start empty — honest zeros until staff enters real numbers.
  campaigns: Campaign[];
  spendEntries: SpendEntry[];
  integrations: Record<string, IntegrationState>;
}

export const MODULES: { key: string; name: string; desc: string; locked?: boolean }[] = [
  { key: "website", name: "Website + Listings", desc: "The customer website with all properties" },
  { key: "leadCapture", name: "Lead Capture", desc: "Enquiries from the form/WhatsApp go straight into the CRM" },
  { key: "autoReply", name: "60-Second WhatsApp Reply", desc: "A WhatsApp reply within 60 seconds of an enquiry (auto-send starts after Meta approval — until then messages wait in the queue)" },
  { key: "crm", name: "CRM Pipeline", desc: "Lead board — from New to Booked" },
  { key: "visits", name: "Visit Booking + Reminders", desc: "Customers pick their own time; reminders go out automatically" },
  { key: "drip", name: "7-Touch Follow-up (Drip)", desc: "7 light follow-up messages over 30 days — stops the moment the customer replies (auto-pause)" },
  { key: "morningGuide", name: "Morning Guide", desc: "Every morning, the agent gets a 'call these first today' list" },
  { key: "reports", name: "Dashboard + Reports", desc: "Lead Leak Meter, cost-per-visit and the monthly report" },
  { key: "reviewEngine", name: "Review Engine", desc: "Ask for a Google review after the deal (Phase 2)", locked: true },
  { key: "sharedInbox", name: "Shared WhatsApp Inbox", desc: "All agents on one number, one screen (Phase 2 — Chatwoot)", locked: true },
];

const KEY = "reos_pilot_v1";
export const CLIENT_ID = "pinkwall"; // Route 2 pilot: one client. The client_id pattern is ready in the schema.

export function defaultState(): StoreState {
  const toggles: Record<string, boolean> = {};
  for (const m of MODULES) toggles[m.key] = !m.locked;
  return {
    leads: [],
    agents: [
      // Default assignment target until the real team is entered on the Connect screen.
      { id: "ag-team", name: "Pinkwall Sales Team", phone: "" },
    ],
    simQueue: [],
    toggles,
    audit: [],
    settings: { monthlySpend: 25000, projectPrices: {} },
    connect: { supabaseUrl: "", supabaseKey: "" },
    campaigns: [],
    spendEntries: [],
    integrations: {},
  };
}

export function loadState(): StoreState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const s = defaultState();
      saveState(s);
      return s;
    }
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    // Fill in any missing parts from older versions.
    // Type guards (checker Medium fix): no crash on parseable-but-wrong-shape JSON —
    // any part with the wrong type is replaced with the default.
    const d = defaultState();
    const arr = <T,>(v: unknown, fallback: T[]): T[] => (Array.isArray(v) ? (v as T[]) : fallback);
    const obj = <T extends object>(v: unknown, fallback: T): T =>
      v && typeof v === "object" && !Array.isArray(v) ? { ...fallback, ...(v as T) } : fallback;
    // Legacy cleanup (founder order 5 Dec 2026): older versions seeded TEST leads and a
    // test team. They are purged on load — real leads (never flagged sample) are untouched.
    const isLegacySample = (x: unknown): boolean =>
      !!x && typeof x === "object" && (x as { sample?: boolean }).sample === true;
    const leads = arr(parsed.leads, d.leads).filter(
      (l) => l && typeof l === "object" && typeof (l as Lead).id === "string" && !isLegacySample(l)
    );
    const keptIds = new Set(leads.map((l) => l.id));
    let agents = arr(parsed.agents, d.agents).filter(
      (a) => a && typeof a === "object" && typeof (a as Agent).id === "string" && !isLegacySample(a)
    );
    if (!agents.length) agents = d.agents;
    return {
      leads,
      agents,
      simQueue: arr(parsed.simQueue, d.simQueue).filter((m) => m && typeof m === "object" && keptIds.has((m as SimMessage).leadId)),
      audit: arr(parsed.audit, d.audit).filter((a) => a && typeof a === "object"),
      toggles: obj(parsed.toggles, d.toggles),
      settings: obj(parsed.settings, d.settings),
      connect: obj(parsed.connect, d.connect),
      campaigns: arr(parsed.campaigns, d.campaigns).filter((c) => c && typeof c === "object" && typeof (c as Campaign).id === "string"),
      spendEntries: arr(parsed.spendEntries, d.spendEntries).filter((e) => e && typeof e === "object" && typeof (e as SpendEntry).id === "string"),
      integrations: obj(parsed.integrations, d.integrations),
    };
  } catch {
    return defaultState();
  }
}

export function saveState(s: StoreState): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

function uid(): string {
  return "ld-" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
}

// ---------- L1: Hot/Warm/Cold score (Kisslead weights — FULL_LEAD_OS §4.1) ----------
export function scoreLead(l: Lead): { score: number; band: "HOT" | "WARM" | "COLD" } {
  let s = 0;
  // Budget matching the price scores 25 — no prices in the pilot yet, so: budget given = 15, large budget = 25 (proposed, will be calibrated in the pilot)
  if (l.budget) s += /75|1 Cr/.test(l.budget) ? 25 : 15;
  // Buying within 1–3 months scores 20 (N12 timeline question)
  if (l.timeline === "1–3 months") s += 20;
  else if (l.timeline === "3–6 months") s += 10;
  // Spoken on a call scores 20
  if (l.callCount > 0) s += 20;
  // Good source scores 20 (website/referral > walk-in > portal)
  if (l.source === "Website" || l.source === "Referral") s += 20;
  else if (l.source === "Walk-in" || l.source === "Reel") s += 15;
  else if (l.source) s += 10;
  // WhatsApp reply / brochure download scores 15
  if (l.replied || l.brochureSeen) s += 15;
  s = Math.min(100, s);
  let band: "HOT" | "WARM" | "COLD" = s >= 70 ? "HOT" : s >= 40 ? "WARM" : "COLD";
  // Visit booked = straight to HOT (proposed)
  if (l.stage === "Visit Booked" || l.stage === "Visit Done") band = "HOT";
  // Two no-shows = one band down (proposed)
  if (l.noShowCount >= 2 && band === "HOT") band = "WARM";
  else if (l.noShowCount >= 2 && band === "WARM") band = "COLD";
  return { score: s, band };
}

// ---------- L15: Assignment (round-robin) ----------
export function nextAgent(s: StoreState): Agent {
  const counts = new Map<string, number>();
  for (const a of s.agents) counts.set(a.id, 0);
  for (const l of s.leads) if (l.stage !== "Lost" && l.stage !== "Booked") counts.set(l.agentId, (counts.get(l.agentId) || 0) + 1);
  return [...s.agents].sort((a, b) => (counts.get(a.id) || 0) - (counts.get(b.id) || 0))[0] || s.agents[0];
}

// ---------- L5 duplicate + L6 source + lead create ----------
export interface NewLeadInput {
  name: string;
  phone: string;
  budget?: string;
  timeline?: string;
  property?: string;
  message?: string;
  source?: string;
  campaignId?: string;
  enquiryAt?: string; // actual enquiry time (CSV/manual) — becomes createdAt so response time stays honest
}

export function addLead(s: StoreState, input: NewLeadInput): { lead: Lead; merged: boolean } {
  const phone = normalizePhone(input.phone);
  const existing = s.leads.find((l) => l.phone === phone && l.stage !== "Lost");
  const now = new Date().toISOString();
  const src = normalizeSource(input.source || "Website");
  if (existing) {
    // L5: phone = identity. A repeat enquiry = the same lead; new details are merged in.
    // First-touch source is kept (source reports stay honest); the repeat is recorded
    // in the event text so "repeat enquiries" can be counted separately.
    if (input.budget) existing.budget = input.budget;
    if (input.timeline) existing.timeline = input.timeline;
    if (input.property) existing.property = input.property;
    if (input.message) existing.message = input.message;
    if (input.campaignId && !existing.campaignId) existing.campaignId = input.campaignId;
    existing.events.push({ at: now, type: "created", text: `Repeat enquiry received (${src}) — merged into the existing lead` });
    return { lead: existing, merged: true };
  }
  const agent = nextAgent(s);
  const enquiryISO = input.enquiryAt && !isNaN(new Date(input.enquiryAt).getTime()) ? new Date(input.enquiryAt).toISOString() : now;
  const lead: Lead = {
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
    enquiryAt: input.enquiryAt ? enquiryISO : undefined,
    campaignId: input.campaignId || undefined,
    callCount: 0,
    replied: false,
    brochureSeen: false,
    noShowCount: 0,
    dripPaused: false,
    dripStep: 0,
    events: [{ at: now, type: "created", text: `Enquiry received (${src})` }],
  };
  s.leads.unshift(lead);
  // L3: the 60-second auto-reply goes into the queue — it auto-sends after WhatsApp activation
  // (Meta approval). Until then the status stays "queued" — a fake "sent" is never shown.
  if (featureOn(s, "autoReply")) {
    s.simQueue.unshift({
      id: uid(),
      leadId: lead.id,
      kind: "auto-reply",
      text: `Hello ${lead.name.split(" ")[0]}, welcome to Pinkwall Group. We have received your enquiry. Our team will shortly share the complete property details with you. Would you like to pick a time for a site visit?`,
      scheduledFor: now,
      status: "queued",
      createdAt: now,
    });
    lead.events.push({ at: now, type: "message", text: "60-second auto-reply queued (WhatsApp activation pending)" });
  }
  // L2: drip schedule (queue)
  if (featureOn(s, "drip")) scheduleDrip(s, lead);
  return { lead, merged: false };
}

// ---------- L2 drip + N2 auto-pause ----------
export const DRIP_PLAN: { day: number; angle: string; text: string }[] = [
  { day: 0, angle: "Details + brochure", text: "Sharing the property details and brochure. Feel free to ask any questions here." },
  { day: 2, angle: "Price details", text: "For pricing, please speak with our team — they will share the exact rates." },
  { day: 5, angle: "Location highlights", text: "The best part of this location — connectivity and nearby conveniences. Would you like to visit once?" },
  { day: 10, angle: "Testimonial", text: "Sharing the experience of one of our happy families. We would love to host you for a site visit." },
  { day: 15, angle: "EMI details", text: "Would you like an EMI estimate? The calculator is on our website — or we can work it out and send it to you." },
  { day: 21, angle: "Visit invitation", text: "Shall we schedule a site visit this week? Morning or evening — whatever suits you." },
  { day: 30, angle: "Check-in", text: "Are you still looking for a property? If something new comes up, you will be the first to know." },
];

export function scheduleDrip(s: StoreState, lead: Lead): void {
  const base = new Date(lead.createdAt).getTime();
  DRIP_PLAN.forEach((d, i) => {
    if (i === 0) return; // Day 0 is the auto-reply itself
    s.simQueue.push({
      id: uid(),
      leadId: lead.id,
      kind: "drip",
      text: d.text,
      scheduledFor: new Date(base + d.day * 86400 * 1000).toISOString(),
      status: "queued",
      createdAt: new Date().toISOString(),
    });
  });
}

/** N2: the moment the customer replies, the drip stops — never spam. */
export function customerReplied(s: StoreState, lead: Lead): void {
  lead.replied = true;
  lead.dripPaused = true;
  for (const m of s.simQueue) {
    if (m.leadId === lead.id && m.kind === "drip" && m.status === "queued") m.status = "paused";
  }
  lead.events.push({ at: new Date().toISOString(), type: "reply", text: "Customer replied — follow-up auto-paused (N2)" });
}

// ---------- Visit booking + L4 reminder chain + double-booking guard ----------
export function bookVisit(s: StoreState, lead: Lead, whenISO: string): { ok: boolean; error?: string } {
  const when = new Date(whenISO).getTime();
  if (isNaN(when)) return { ok: false, error: "Please select a valid date and time." };
  if (when <= Date.now()) return { ok: false, error: "Past times cannot be booked — please choose a future time." };
  // Double-booking guard: no two visits in the same slot FOR THE SAME PROJECT.
  // Different projects can share a time (separate site teams) — only same-project clashes block.
  const clash = s.leads.find((l) => l.id !== lead.id && l.property === lead.property && l.visitAt && Math.abs(new Date(l.visitAt).getTime() - when) < 30 * 60 * 1000 && l.visitStatus === "booked");
  if (clash) return { ok: false, error: "This slot is already booked — please choose another time." };
  lead.visitAt = new Date(when).toISOString();
  lead.visitStatus = "booked";
  lead.stage = "Visit Booked";
  lead.events.push({ at: new Date().toISOString(), type: "visit", text: `Visit booked: ${new Date(when).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}` });
  // Rebook fix (independent check, 4 Dec): cancel the old slot's reminders —
  // otherwise the customer would get a wrong-time reminder after activation.
  for (const m of s.simQueue) {
    if (m.leadId === lead.id && m.status === "queued" && (m.kind === "reminder-24h" || m.kind === "reminder-2h" || m.kind === "noshow-rebook")) {
      m.status = "cancelled";
    }
  }
  // L4: T-24h + T-2h reminders (queued — they auto-send after WhatsApp activation)
  const mk = (kind: SimMessage["kind"], atMs: number, text: string) =>
    s.simQueue.push({ id: uid(), leadId: lead.id, kind, text, scheduledFor: new Date(atMs).toISOString(), status: "queued", createdAt: new Date().toISOString() });
  mk("reminder-24h", when - 24 * 3600 * 1000, `Your site visit is tomorrow. We will share the location and directions. Please let us know if anything changes.`);
  mk("reminder-2h", when - 2 * 3600 * 1000, `See you in 2 hours! Our team will be waiting for you at the site.`);
  return { ok: true };
}

export function markVisit(s: StoreState, lead: Lead, done: boolean): void {
  const now = new Date().toISOString();
  if (done) {
    lead.visitStatus = "done";
    lead.stage = "Visit Done";
    lead.events.push({ at: now, type: "visit", text: "Visit completed" });
  } else {
    lead.visitStatus = "noshow";
    lead.noShowCount += 1;
    lead.stage = "Qualified";
    lead.events.push({ at: now, type: "visit", text: "Customer did not show up (no-show) — re-booking message queued" });
    s.simQueue.push({
      id: uid(),
      leadId: lead.id,
      kind: "noshow-rebook",
      text: "Could not make it today? No problem — shall we reschedule for tomorrow or the day after? We will arrange it again.",
      scheduledFor: now,
      status: "queued",
      createdAt: now,
    });
  }
}

// ---------- L8 Morning ranking + L16 escalation + N1 repooling ----------
export function leadAgeHours(l: Lead, now: number = Date.now()): number {
  return (now - new Date(l.createdAt).getTime()) / 3600000;
}
export function sinceCallHours(l: Lead, now: number = Date.now()): number {
  const ref = l.lastCallAt ? new Date(l.lastCallAt).getTime() : new Date(l.createdAt).getTime();
  return (now - ref) / 3600000;
}
export function isOverdue(l: Lead, now: number = Date.now()): boolean {
  return l.stage !== "Lost" && l.stage !== "Booked" && sinceCallHours(l, now) >= 24;
}
/** N1: no call for 4 hours → the lead can move to another agent (repool ready). */
export function repoolReady(l: Lead, now: number = Date.now()): boolean {
  return l.stage === "New" && l.callCount === 0 && leadAgeHours(l, now) >= 4;
}
export function repool(s: StoreState, lead: Lead, who: string): Agent | null {
  const others = s.agents.filter((a) => a.id !== lead.agentId);
  if (!others.length) return null;
  const target = others.sort((a, b) => s.leads.filter((l) => l.agentId === a.id && l.stage !== "Lost").length - s.leads.filter((l) => l.agentId === b.id && l.stage !== "Lost").length)[0];
  const old = s.agents.find((a) => a.id === lead.agentId)?.name || "?";
  lead.agentId = target.id;
  lead.events.push({ at: new Date().toISOString(), type: "system", text: `Lead repooled: ${old} → ${target.name} (no call for 4 hours — N1)` });
  s.audit.unshift({ at: new Date().toISOString(), who, what: `Lead ${lead.name} repooled: ${old} → ${target.name}` });
  return target;
}
/** L8: hot leads first, no-call leads on top, today's visits separate. */
export function morningList(s: StoreState, agentId?: string, now: number = Date.now()): Lead[] {
  return s.leads
    .filter((l) => l.stage !== "Lost" && l.stage !== "Booked" && (!agentId || l.agentId === agentId))
    .sort((a, b) => {
      const oa = isOverdue(a, now) ? 1 : 0;
      const ob = isOverdue(b, now) ? 1 : 0;
      if (oa !== ob) return ob - oa;
      return scoreLead(b).score - scoreLead(a).score;
    })
    .slice(0, 5);
}

// ---------- L13 Leak Meter + L12 cost-per-visit ----------
export function leakMeter(s: StoreState, now: number = Date.now()): { noCall: number; noShow: number; stale: number; totalLeads: number; estRupees: number } {
  const active = s.leads.filter((l) => l.stage !== "Lost" && l.stage !== "Booked");
  const noCall = active.filter((l) => l.callCount === 0 && leadAgeHours(l, now) >= 24).length;
  const noShow = active.filter((l) => l.visitStatus === "noshow").length;
  const stale = active.filter((l) => leadAgeHours(l, now) >= 24 * 14 && sinceCallHours(l, now) >= 24 * 7).length;
  const totalLeads = noCall + noShow + stale;
  // Estimate (proposed, stated clearly on screen): ~1 deal per 10 stuck leads, avg deal ₹50L, brokerage 1% → ₹50,000/deal
  const estRupees = Math.round((totalLeads / 10) * 5000000 * 0.01);
  return { noCall, noShow, stale, totalLeads, estRupees };
}
export function costPerVisit(s: StoreState): number {
  // Honest denominator (research Devil's Advocate #7): only visits that actually
  // HAPPENED (done) — booked/future visits would make the cost look falsely cheap.
  // Spend = this month's entered spend entries when they exist, else the monthly
  // spend setting. 0 = "not enough data" — callers show "—", never ₹0.
  const visits = s.leads.filter((l) => l.visitStatus === "done").length;
  const spend = spendThisMonth(s);
  return visits && spend ? Math.round(spend / visits) : 0;
}

// ---------- L14 toggles ----------
export function featureOn(s: StoreState, key: string): boolean {
  const m = MODULES.find((x) => x.key === key);
  if (m?.locked) return false;
  return s.toggles[key] !== false;
}
export function setToggle(s: StoreState, key: string, on: boolean, who: string): void {
  s.toggles[key] = on;
  const name = MODULES.find((m) => m.key === key)?.name || key;
  s.audit.unshift({ at: new Date().toISOString(), who, what: `Feature ${on ? "ON" : "OFF"}: ${name}` });
}

// ---------- CSV export (M19) ----------
export function leadsToCSV(s: StoreState, onlyIds?: Set<string>): string {
  const head = ["Name", "Phone", "Budget", "Timeline", "Property", "Source", "Stage", "Score", "Band", "Agent", "Created", "Last Call", "Visit"];
  const rows = s.leads.filter((l) => !onlyIds || onlyIds.has(l.id)).map((l) => {
    const sc = scoreLead(l);
    const agent = s.agents.find((a) => a.id === l.agentId)?.name || "";
    return [l.name, l.phone, l.budget, l.timeline, l.property, l.source, l.stage, String(sc.score), sc.band, agent, l.createdAt, l.lastCallAt || "", l.visitAt || ""];
  });
  // csvCell from ui.ts — local copy here so store.ts stays self-contained (Node test)
  const cell = (v: unknown) => {
    let t = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
    return '"' + t.replace(/"/g, '""') + '"';
  };
  return [head, ...rows].map((r) => r.map(cell).join(",")).join("\n");
}

// ---------- USE-IT round (6 Dec 2026): attention count, first deadline, speed, series ----------
// All computed from real lead/visit data only. Zero data = null/0 → honest empty states in UI.

/** Things needing attention right now: overdue follow-ups + visits booked for today (IST). */
export function attentionCount(s: StoreState, now: number = Date.now()): { total: number; overdue: number; visitsToday: number } {
  const todayKey = _istDayKey(new Date(now).toISOString());
  const overdue = s.leads.filter((l) => isOverdue(l, now)).length;
  const visitsToday = s.leads.filter((l) => l.visitAt && l.visitStatus === "booked" && _istDayKey(l.visitAt) === todayKey).length;
  return { total: overdue + visitsToday, overdue, visitsToday };
}

/**
 * The single most urgent thing ("first deadline"):
 * 1) the overdue lead waiting longest for a call, else
 * 2) today's first upcoming visit, else null (nothing urgent).
 */
export function firstDeadline(
  s: StoreState, now: number = Date.now()
): { kind: "overdue"; leadId: string; name: string; waitingHours: number } | { kind: "visit"; leadId: string; name: string; atISO: string } | null {
  const overdue = s.leads.filter((l) => isOverdue(l, now)).sort((a, b) => sinceCallHours(b, now) - sinceCallHours(a, now))[0];
  if (overdue) return { kind: "overdue", leadId: overdue.id, name: overdue.name, waitingHours: Math.floor(sinceCallHours(overdue, now)) };
  const todayKey = _istDayKey(new Date(now).toISOString());
  const visit = s.leads
    .filter((l) => l.visitAt && l.visitStatus === "booked" && _istDayKey(l.visitAt) === todayKey && new Date(l.visitAt).getTime() >= now)
    .sort((a, b) => +new Date(a.visitAt!) - +new Date(b.visitAt!))[0];
  if (visit) return { kind: "visit", leadId: visit.id, name: visit.name, atISO: visit.visitAt! };
  return null;
}

/**
 * Speed-to-lead: of the leads that HAVE been called, how many got their FIRST call
 * within 1 hour of the enquiry? First-call time = first "call" event (real timestamps).
 * Returns null when no lead has a call event yet — UI shows "No call data yet", never a fake %.
 */
export function speedStats(s: StoreState): { called: number; withinHour: number; pct: number; totalLeads: number } | null {
  let called = 0;
  let withinHour = 0;
  for (const l of s.leads) {
    const firstCall = l.events.find((e) => e.type === "call");
    if (!firstCall) continue;
    called++;
    const mins = (new Date(firstCall.at).getTime() - new Date(l.createdAt).getTime()) / 60000;
    if (mins >= 0 && mins <= 60) withinHour++;
  }
  if (!called) return null;
  return { called, withinHour, pct: Math.round((withinHour / called) * 100), totalLeads: s.leads.length };
}

/**
 * Enquiries vs visits per bucket over the last `days` (7/30 daily, 90 → 7-day buckets).
 * Enquiries = leads created that day. Visits = visits scheduled that day (booked or done).
 */
export function enquiriesVisitsSeries(
  s: StoreState, days: number, now: number = Date.now()
): { labels: string[]; enquiries: number[]; visits: number[]; bucketDays: number; dayKeys: string[] } {
  const bucketDays = days > 30 ? 7 : 1;
  const buckets = Math.ceil(days / bucketDays);
  const enquiries = new Array(buckets).fill(0);
  const visits = new Array(buckets).fill(0);
  const labels: string[] = [];
  const dayMs = 86400000;
  const startKey = _istDayKey(new Date(now - (days - 1) * dayMs).toISOString());
  const dayIndex = (iso: string): number => {
    const k = _istDayKey(iso);
    const diff = Math.round((Date.parse(k + "T00:00:00Z") - Date.parse(startKey + "T00:00:00Z")) / dayMs);
    return diff;
  };
  const dayKeys: string[] = [];
  for (let b = 0; b < buckets; b++) {
    const d = new Date(now - (days - 1 - b * bucketDays) * dayMs);
    labels.push(d.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" }));
    dayKeys.push(_istDayKey(d.toISOString()));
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

// ---------- Setup status (single source for App setup pill + Agent hero ring) ----------
// Database step is complete only when BOTH the Supabase URL and a publishable
// (non-secret) key are present. WhatsApp auto-send has no activation state in
// the store yet (Meta approval is external), so it stays honestly pending.
export interface SetupStep { key: string; label: string; done: boolean }
export interface SetupStatus { total: number; completed: number; pending: number; steps: SetupStep[] }
export function setupStatus(s: StoreState): SetupStatus {
  const url = String(s.connect?.supabaseUrl || "").trim();
  const key = String(s.connect?.supabaseKey || "").trim();
  const dbDone = !!url && !!key && !looksLikeSecretKey(key);
  const steps: SetupStep[] = [
    { key: "database", label: "Database connection", done: dbDone },
    { key: "whatsapp", label: "WhatsApp auto-send", done: false },
  ];
  const completed = steps.filter((x) => x.done).length;
  return { total: steps.length, completed, pending: steps.length - completed, steps };
}

// ---------- V64 analytics helpers (real data only, honest zeros) ----------
// Pipeline ring: live count per stage (all 7 stages, zeros included).
export function stageCounts(s: StoreState): Record<Stage, number> {
  const out = {} as Record<Stage, number>;
  for (const st of STAGES) out[st] = 0;
  for (const l of s.leads) out[l.stage] = (out[l.stage] || 0) + 1;
  return out;
}

// Conversion funnel (V64 pattern, mapped to the 7-stage pipeline):
// a lead counts in a funnel step when its CURRENT stage is at-or-beyond that step.
//   Enquiries  → every lead received
//   Qualified  → Qualified / Visit Booked / Visit Done / Booked
//   Site Visit → Visit Booked / Visit Done / Booked
//   Booked     → Booked
// Lost leads stay in "Enquiries" only. pctFromPrev = share of the previous step
// (null when the previous step is 0 — never divide by zero, never invent a %).
export interface FunnelStep { key: string; label: string; count: number; pctFromPrev: number | null }
export function conversionFunnel(s: StoreState): FunnelStep[] {
  const c = stageCounts(s);
  const total = s.leads.length;
  const qualified = c["Qualified"] + c["Visit Booked"] + c["Visit Done"] + c["Booked"];
  const visited = c["Visit Booked"] + c["Visit Done"] + c["Booked"];
  const booked = c["Booked"];
  const raw: { key: string; label: string; count: number }[] = [
    { key: "enquiries", label: "Enquiries", count: total },
    { key: "qualified", label: "Qualified", count: qualified },
    { key: "visit", label: "Site Visit", count: visited },
    { key: "booked", label: "Booked", count: booked },
  ];
  return raw.map((step, i) => ({
    ...step,
    pctFromPrev: i === 0 || raw[i - 1].count === 0 ? null : Math.round((step.count / raw[i - 1].count) * 100),
  }));
}

// Enquiries grouped by the project named on the lead (raw property string —
// the page maps it to display names / corridors). Sorted desc, zeros omitted.
export function enquiriesByProject(s: StoreState): { property: string; count: number }[] {
  const map = new Map<string, number>();
  for (const l of s.leads) {
    const k = String(l.property || "").trim() || "Not specified";
    map.set(k, (map.get(k) || 0) + 1);
  }
  return [...map.entries()].map(([property, count]) => ({ property, count })).sort((a, b) => b.count - a.count);
}

// Visit filters (calendar): agent-wise + area-wise over real booked visits.
// areaOf maps a lead's property to its area/corridor label (page supplies it
// from the project catalogue); empty filter = no filtering on that axis.
export interface VisitFilter { agentId?: string; area?: string }
export function filterVisits(leads: Lead[], f: VisitFilter, areaOf: (property: string) => string): Lead[] {
  return leads.filter((l) => {
    if (f.agentId && l.agentId !== f.agentId) return false;
    if (f.area && areaOf(l.property) !== f.area) return false;
    return true;
  });
}

// Contact status pill (Contacts view): derived from the lead's real stage.
export function contactStatus(l: Lead): string {
  if (l.stage === "Booked") return "Booked";
  if (l.stage === "Lost") return "Lost";
  if (l.stage === "Visit Booked" || l.stage === "Visit Done") return "In Visit";
  if (l.stage === "Qualified") return "Qualified";
  if (l.stage === "Contacted") return "Contacted";
  return "New";
}

// ---------- Client profile: full conversation timeline + actions ----------
// One chronological stream for the profile: every lead event (calls, notes,
// visits, stage changes, replies) merged with every WhatsApp message queued
// for this lead (with its honest status). Newest first.
export interface TimelineEntry { at: string; kind: "event" | "message"; type: string; text: string; status?: string }
export function leadTimeline(s: StoreState, lead: Lead): TimelineEntry[] {
  const evs: TimelineEntry[] = lead.events.map((e) => ({ at: e.at, kind: "event" as const, type: e.type, text: e.text }));
  const msgs: TimelineEntry[] = s.simQueue
    .filter((m) => m.leadId === lead.id)
    .map((m) => ({ at: m.scheduledFor, kind: "message" as const, type: m.kind, text: m.text, status: m.status }));
  return [...evs, ...msgs].sort((a, b) => +new Date(b.at) - +new Date(a.at));
}

// Set a follow-up: queues a WhatsApp follow-up message for the chosen time
// (honest "queued" until Meta activation) + records it in the history.
export function setFollowUp(s: StoreState, lead: Lead, whenISO: string, note = ""): { ok: boolean; error?: string } {
  const when = new Date(whenISO);
  if (isNaN(when.getTime())) return { ok: false, error: "Please choose a valid date and time." };
  const first = lead.name.split(" ")[0];
  s.simQueue.unshift({
    id: "msg-" + Math.random().toString(36).slice(2, 8),
    leadId: lead.id,
    kind: "drip",
    text: note.trim() || `Hello ${first}, following up from Pinkwall Group — shall we fix a time for your site visit?`,
    scheduledFor: when.toISOString(),
    status: "queued",
    createdAt: new Date().toISOString(),
  });
  lead.events.push({ at: new Date().toISOString(), type: "note", text: `Follow-up set for ${when.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}${note.trim() ? ` — ${note.trim()}` : ""}` });
  return { ok: true };
}

// Save staff-entered profile details (only fields actually provided are set;
// empty string clears back to "not recorded"). Records a history entry.
export interface ProfileFields { email?: string; propertyType?: string; preferredArea?: string; decisionMaker?: string; loanStatus?: string; tags?: string[] }
export function updateProfile(lead: Lead, fields: ProfileFields): void {
  const set = (k: "email" | "propertyType" | "preferredArea" | "decisionMaker" | "loanStatus", v?: string) => {
    if (v === undefined) return;
    const t = String(v).trim();
    if (t) lead[k] = t; else delete lead[k];
  };
  set("email", fields.email);
  set("propertyType", fields.propertyType);
  set("preferredArea", fields.preferredArea);
  set("decisionMaker", fields.decisionMaker);
  set("loanStatus", fields.loanStatus);
  if (fields.tags !== undefined) {
    const tags = fields.tags.map((x) => String(x).trim()).filter(Boolean);
    if (tags.length) lead.tags = tags; else delete lead.tags;
  }
  lead.events.push({ at: new Date().toISOString(), type: "system", text: "Client details updated on the profile" });
}

// ---------- Project prices (admin-set; empty = "Price on Request") ----------
/** Admin-entered display price for a project slug, e.g. "₹45 Lakh onwards". "" = not set. */
export function getProjectPrice(s: StoreState, slug: string): string {
  return (s.settings.projectPrices?.[slug] || "").trim();
}
export function setProjectPrice(s: StoreState, slug: string, price: string): void {
  if (!s.settings.projectPrices) s.settings.projectPrices = {};
  const p = price.trim();
  if (p) s.settings.projectPrices[slug] = p;
  else delete s.settings.projectPrices[slug];
}

// ---------- Integrations round (6 Dec 2026): sources, campaigns, spend, money-control ----------
// Research: research-social-campaigns.md (608 lines, incl. 21:25 + 21:28 addendums).
// Honesty rules enforced here, not just in the UI:
//  · CPL/cost numbers are null when spend or denominator is missing — never ₹0.
//  · "Worth it / Consider stopping" verdicts need ≥30 leads + ≥4 weeks + real spend.
//  · Benchmarks are market ranges with sources — never presented as our numbers.

export const SOURCES = [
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
  "Other",
] as const;
export type SourceName = (typeof SOURCES)[number];

/** Sources with real ad/package spend — CPL applies only to these. Others = "No spend". */
export const PAID_SOURCES: string[] = ["Instagram Ad", "Facebook Ad", "Google Search Ad", "99acres", "Magicbricks", "Housing.com", "Square Yards", "JustDial", "WhatsApp"];

const SOURCE_ALIASES: Record<string, string> = {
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
  "sync check": "Other",
};

/** Map any free-text source to the canonical 15-source list (kills spelling variants). */
export function normalizeSource(raw: string): string {
  const t = String(raw || "").trim();
  if (!t) return "Website";
  const hit = SOURCES.find((x) => x.toLowerCase() === t.toLowerCase());
  if (hit) return hit;
  return SOURCE_ALIASES[t.toLowerCase()] || "Other";
}

export const LOST_REASONS = ["Budget", "Location", "Bought elsewhere", "Not responding", "Wrong number", "Other"] as const;

export interface Campaign {
  id: string;
  name: string;
  platform: string; // Meta / Google / Portal / WhatsApp / Offline / Other
  project: string; // project slug or name ("" = all projects)
  budgetInr: number;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  status: "Draft" | "Live" | "Paused" | "Done";
  createdAt: string;
}

export interface SpendEntry {
  id: string;
  source: string; // canonical source (or "Offline / Other" for hoarding/pamphlet spend)
  campaignId?: string;
  project?: string;
  date: string; // YYYY-MM-DD (the day the spend belongs to)
  amountInr: number; // actual amount charged, GST included
  kind: "ad" | "package" | "whatsapp" | "offline" | "other";
  note?: string;
  renewalDate?: string; // portal package renewal (7-day warning on the dashboard)
  createdAt: string;
}

export interface IntegrationState {
  status: "manual" | "pending"; // never "connected" without a real API connect (Phase 2)
  accountName?: string;
  note?: string;
  webhookUrl?: string; // Phase-2 lead-push URL (stored for the account manager; not live yet)
  updatedAt?: string;
}

export interface IntegrationDef {
  key: string;
  name: string;
  method: string; // honest connect method
  sourceTag: string; // canonical lead source this feeds ("" = infrastructure)
  steps: string[];
  afterConnect: string; // "connect ke baad kya automatic hoga"
  needsReview?: string; // plain warning when Meta App Review / partner gate applies
}

export const INTEGRATION_DEFS: IntegrationDef[] = [
  {
    key: "database", name: "Database (Supabase)", method: "API — connect on the Connect screen (URL + publishable key)", sourceTag: "",
    steps: ["Create a free Supabase project (founder account).", "Run supabase/schema.sql in the SQL editor.", "Paste the Project URL + publishable (anon) key on the Connect screen — secret keys are rejected."],
    afterConnect: "Every website enquiry is also stored safely on the server, so a buyer's enquiry becomes visible to the agent.",
  },
  {
    key: "whatsapp", name: "WhatsApp (Meta Cloud API)", method: "Official Meta Cloud API — activation pending Meta approval", sourceTag: "WhatsApp",
    steps: ["Client completes Meta Business verification (documents + code on the client's own phone).", "Register a new dedicated number for leads.", "Get message templates approved (usually within 24 hours).", "Add a payment method in Meta (per-message pricing)."],
    afterConnect: "60-second auto-reply on every new lead, visit reminders (T-24h + T-2h), and the 7-touch follow-up — all automatic. Until then, messages wait in the queue; nothing is faked.",
    needsReview: "Needs Meta Business verification + template approval. OTPs are never shared with us.",
  },
  {
    key: "meta-ads", name: "Meta Ads / Lead Ads (Facebook + Instagram)", method: "Phase 1: manual spend entry + CSV. Phase 2: Meta API (webhook) after App Review", sourceTag: "Facebook Ad",
    steps: ["Client creates a Business Portfolio and keeps the Ad Account + Page + Instagram in it (client's card, client's account).", "Client gives Partner Access to the agency — the client stays the owner.", "We submit the Meta App for review (lead + ads permissions).", "After approval: one login + Allow on the Connect screen."],
    afterConnect: "New Lead Ads enquiries land in the CRM automatically (name, phone, campaign), spend syncs from Meta, and CPL updates itself. Until approval: enter spend manually below — the CPL board works today.",
    needsReview: "Needs Meta App Review + Business Verification — this takes weeks, not days. No date is promised.",
  },
  {
    key: "instagram", name: "Instagram (Organic)", method: "Phase 2: Meta API after App Review. Today: manual entry / CSV", sourceTag: "Reel / Organic Social",
    steps: ["Make the Instagram account a Business/Creator account.", "Link it to the Facebook Page.", "After App Review: Connect → Meta login → Allow."],
    afterConnect: "Views, reach and engagement for posts/reels appear on the board automatically. Reel enquiries are tagged \"Reel / Organic Social\" today via manual entry.",
    needsReview: "Needs Meta App Review. Personal accounts cannot use the Insights API.",
  },
  {
    key: "facebook-page", name: "Facebook Page", method: "Phase 2: Meta API after App Review. Today: manual entry", sourceTag: "Facebook Ad",
    steps: ["Page admin access with the client.", "After App Review: Connect → Meta login → Allow."],
    afterConnect: "Page views, followers and post performance update automatically. Page enquiries are tagged today via manual entry.",
    needsReview: "Needs Meta App Review. Page insights need 100+ likes.",
  },
  {
    key: "linkedin", name: "LinkedIn", method: "Manual CSV import only — LinkedIn's Lead Sync API is a restricted partner program", sourceTag: "Other",
    steps: ["Run LinkedIn ads as usual.", "Download leads as CSV from Campaign Manager.", "Import the CSV here — source is tagged automatically."],
    afterConnect: "Nothing automatic yet — LinkedIn lead sync needs partner approval (registered company + verified Page + vetting, no fixed timeline). CSV import is the honest route today.",
    needsReview: "Partner program — not practical for a small team right now. CSV only.",
  },
  {
    key: "99acres", name: "99acres", method: "CSV import today. Lead push only via the 99acres account manager (paid advertiser accounts)", sourceTag: "99acres",
    steps: ["Client logs in to the 99acres seller dashboard (password stays with the client).", "Download the leads CSV (weekly is enough).", "Import it here — duplicates merge by phone automatically.", "Phase 2: give our webhook URL to the account manager to switch push ON."],
    afterConnect: "Today: CSV import puts every portal lead in the CRM with the right source tag. After push is enabled: new enquiries arrive automatically.",
  },
  {
    key: "magicbricks", name: "Magicbricks", method: "CSV import today. PUSH integration only via the Magicbricks account manager", sourceTag: "Magicbricks",
    steps: ["Client logs in to the Magicbricks broker dashboard.", "Download the leads CSV and import it here.", "Phase 2: send a PUSH request to the account manager with our webhook URL."],
    afterConnect: "Today: CSV import with automatic phone de-duplication. After PUSH: enquiries arrive automatically.",
  },
  {
    key: "housing", name: "Housing.com", method: "CSV import today. Builder-leads API exists for builders — broker eligibility to confirm with the account manager", sourceTag: "Housing.com",
    steps: ["Client logs in to the Housing dashboard.", "Download the leads CSV and import it here.", "Ask the Housing account manager what lead delivery the broker package includes."],
    afterConnect: "Today: CSV import with automatic phone de-duplication. API/push only if the package allows it.",
  },
  {
    key: "squareyards", name: "Square Yards", method: "Manual entry / CSV. Webhook push only with an advertiser relationship (their team sets it up)", sourceTag: "Square Yards",
    steps: ["If the client advertises on Square Yards: give our webhook URL to their account manager.", "Otherwise: enter enquiries manually or import a CSV — source tag is automatic."],
    afterConnect: "With push: enquiries arrive automatically. Without a relationship: manual entry is the honest route.",
  },
  {
    key: "justdial", name: "JustDial", method: "Manual entry from SMS/email today. Webhook (GET push) only via the JustDial account manager", sourceTag: "JustDial",
    steps: ["JustDial leads arrive by SMS + email + the business app.", "Enter them here the same hour — JustDial leads often go to several businesses at once, speed wins.", "Phase 2: give our webhook URL to the account manager."],
    afterConnect: "Today: fast manual entry with the right source tag. After the webhook: enquiries arrive automatically.",
  },
  {
    key: "google-ads", name: "Google Search Ads (Lead Forms)", method: "Official self-serve webhook (Google Ads Help) — the only fully self-serve webhook in this list", sourceTag: "Google Search Ad",
    steps: ["Client creates a Lead Form asset in their own Google Ads account.", "Paste our webhook URL + key in the form settings (5 minutes).", "Use \"Send test data\" to verify. Until then: email notifications + weekly CSV import."],
    afterConnect: "Every lead-form submission lands in the CRM automatically. Google keeps leads 60 days; CSV download covers the last 30 days.",
  },
  {
    key: "gbp", name: "Google Business Profile", method: "No lead delivery — Google only reports counts (calls, views, directions). Leads come via the website form or manual entry", sourceTag: "Google Business Profile",
    steps: ["Verify the Google Business Profile.", "Keep the phone number on the profile (calls are counted only then).", "Point the website link to our site — form enquiries arrive tagged automatically.", "Staff enters call enquiries manually with the GBP source tag."],
    afterConnect: "Profile performance counts (views/calls/directions) can be read after connection. Caller names/numbers are never provided by Google — calls are entered manually, honestly.",
  },
];

/** Save an integration's connect state. Secret/service keys are rejected, never stored. */
export function setIntegration(s: StoreState, key: string, patch: Partial<IntegrationState> & { apiKey?: string }): { ok: boolean; error?: string } {
  if (patch.apiKey && looksLikeSecretKey(patch.apiKey)) {
    return { ok: false, error: "This key will not work — never enter a secret/service key here. Use the publishable (anon) key on the Connect screen." };
  }
  // Webhook field is for a URL the account manager will call — a pasted secret
  // key (or anything that is not an http(s) URL) is rejected, never stored.
  if (patch.webhookUrl !== undefined && patch.webhookUrl.trim() !== "") {
    const u = patch.webhookUrl.trim();
    if (looksLikeSecretKey(u) || !/^https?:\/\/\S+$/i.test(u)) {
      return { ok: false, error: "That is not a webhook URL — paste the https:// address only. Never paste a secret/service key here." };
    }
  }
  const cur = s.integrations[key] || { status: "pending" as const };
  const next: IntegrationState = { ...cur, updatedAt: new Date().toISOString() };
  if (patch.status) next.status = patch.status;
  if (patch.accountName !== undefined) next.accountName = patch.accountName.trim();
  if (patch.note !== undefined) next.note = patch.note.trim();
  if (patch.webhookUrl !== undefined) next.webhookUrl = patch.webhookUrl.trim();
  s.integrations[key] = next;
  return { ok: true };
}

// Market benchmarks — copied from research-social-campaigns.md (21:28 addendum).
// Agency estimates; no official Indian CPL index exists. Display rule: our number
// big, market range as a small line with its source. Never a target or promise.
export interface Benchmark { range: string; source: string }
export const BENCHMARKS: Record<string, Benchmark> = {
  cplMeta: { range: "₹150–₹500", source: "Realatic 2026 (India benchmarks)" },
  cplMetaJaipur: { range: "₹200–₹350", source: "Realatic 2026 city-tier table (Jaipur)" },
  cplGoogle: { range: "₹400–₹1,200", source: "Realatic 2026" },
  cpl99acres: { range: "₹300–₹800", source: "Realatic 2026" },
  cplMagicbricks: { range: "₹350–₹900", source: "Realatic 2026" },
  cplHousing: { range: "₹250–₹700", source: "Realatic 2026" },
  cplPortal: { range: "₹250–₹900", source: "Realatic 2026 (portal range)" },
  enquiryToVisit: { range: "8–15% of all leads", source: "Advora / OwlClaw, Nov 2026" },
  visitToBooking: { range: "20–35% (agency) · ~10% (practitioner, of all done visits)", source: "Advora/OwlClaw 2026 · ClosingFox 2026 — definitions differ" },
  costPerVisit: { range: "₹2,000–₹12,000 by segment", source: "Codingclave India 2026" },
  costPerBooking: { range: "₹8,750–₹10,909 (model) · ₹15,000–₹1,50,000 (segment ranges)", source: "Realatic 2026 model · Codingclave 2026" },
  whatsappMsg: { range: "Marketing ₹0.8631/msg · Utility ₹0.115/msg (+ GST)", source: "Meta INR rate card, 1 Oct 2026" },
  responseTime: { range: "First call in 5 min vs 30 min: qualify odds 21×", source: "InsideSales/MIT study, 2007 (contact + qualify odds, not bookings)" },
};
export function benchmarkForSource(source: string): Benchmark | null {
  switch (normalizeSource(source)) {
    case "Instagram Ad": case "Facebook Ad": return BENCHMARKS.cplMeta;
    case "Google Search Ad": return BENCHMARKS.cplGoogle;
    case "99acres": return BENCHMARKS.cpl99acres;
    case "Magicbricks": return BENCHMARKS.cplMagicbricks;
    case "Housing.com": return BENCHMARKS.cplHousing;
    case "Square Yards": case "JustDial": return BENCHMARKS.cplPortal;
    case "WhatsApp": return BENCHMARKS.whatsappMsg;
    default: return null;
  }
}

// ---------- IST date-range helpers (day keys compare as strings) ----------
export function dayKeyOf(ms: number): string { return _istDayKey(new Date(ms).toISOString()); }
export function dayKeyAdd(key: string, days: number): string {
  return new Date(Date.parse(key + "T00:00:00Z") + days * 86400000).toISOString().slice(0, 10);
}
export interface DayRange { start: string; end: string; label: string }
/** Monday–Sunday (IST) week containing `now`, shifted by whole weeks. */
export function weekRangeIST(now: number = Date.now(), weekOffset = 0): DayRange {
  const today = dayKeyOf(now);
  const dow = new Date(today + "T00:00:00Z").getUTCDay(); // 0=Sun..6=Sat (key is already IST-shifted)
  const monday = dayKeyAdd(today, -((dow + 6) % 7) + weekOffset * 7);
  const sunday = dayKeyAdd(monday, 6);
  const fmt = (k: string) => new Date(k + "T00:00:00+05:30").toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
  return { start: monday, end: sunday, label: `${fmt(monday)} – ${fmt(sunday)}` };
}
/** Calendar month (IST) containing `now`, shifted by whole months. */
export function monthRangeIST(now: number = Date.now(), monthOffset = 0): DayRange {
  const today = dayKeyOf(now);
  const y = Number(today.slice(0, 4)), m = Number(today.slice(5, 7)) - 1 + monthOffset;
  const start = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
  const end = new Date(Date.UTC(y, m + 1, 0)).toISOString().slice(0, 10);
  const label = new Date(start + "T00:00:00+05:30").toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
  return { start, end, label };
}
export function inDayRange(iso: string | undefined, r: DayRange): boolean {
  if (!iso) return false;
  const k = _istDayKey(iso);
  return !!k && k >= r.start && k <= r.end;
}
function leadsInRange(s: StoreState, r?: DayRange): Lead[] {
  return r ? s.leads.filter((l) => inDayRange(l.createdAt, r)) : s.leads;
}

// ---------- Spend entries + campaigns ----------
export function addSpendEntry(s: StoreState, input: { source: string; campaignId?: string; project?: string; date: string; amountInr: number; kind?: SpendEntry["kind"]; note?: string; renewalDate?: string }): { ok: boolean; error?: string; entry?: SpendEntry } {
  const amount = Math.round(Number(input.amountInr) || 0);
  if (amount <= 0) return { ok: false, error: "Enter the actual amount charged (₹, GST included) — it must be more than zero." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date || "")) return { ok: false, error: "Pick the date this spend belongs to." };
  const entry: SpendEntry = {
    id: "sp-" + Math.random().toString(36).slice(2, 9),
    source: input.source === "Offline / Other" ? "Offline / Other" : normalizeSource(input.source),
    campaignId: input.campaignId || undefined,
    project: input.project || undefined,
    date: input.date,
    amountInr: amount,
    kind: input.kind || "ad",
    note: input.note?.trim() || undefined,
    renewalDate: input.renewalDate || undefined,
    createdAt: new Date().toISOString(),
  };
  s.spendEntries.unshift(entry);
  return { ok: true, entry };
}
export function deleteSpendEntry(s: StoreState, id: string): void {
  s.spendEntries = s.spendEntries.filter((e) => e.id !== id);
}
export function addCampaign(s: StoreState, input: { name: string; platform: string; project?: string; budgetInr: number; startDate: string; endDate: string; status?: Campaign["status"] }): { ok: boolean; error?: string; campaign?: Campaign } {
  if (!input.name.trim()) return { ok: false, error: "Give the campaign a name — e.g. \"Vaishali Nagar 3BHK — Diwali Push\"." };
  const c: Campaign = {
    id: "cp-" + Math.random().toString(36).slice(2, 9),
    name: input.name.trim(),
    platform: input.platform || "Meta",
    project: input.project || "",
    budgetInr: Math.max(0, Math.round(Number(input.budgetInr) || 0)),
    startDate: input.startDate || "",
    endDate: input.endDate || "",
    status: input.status || "Draft",
    createdAt: new Date().toISOString(),
  };
  s.campaigns.unshift(c);
  return { ok: true, campaign: c };
}
export function setCampaignStatus(s: StoreState, id: string, status: Campaign["status"]): void {
  const c = s.campaigns.find((x) => x.id === id);
  if (c) c.status = status;
}
export function spendInRange(s: StoreState, r: DayRange, f?: { source?: string; campaignId?: string; project?: string; kind?: SpendEntry["kind"] }): number {
  return s.spendEntries
    .filter((e) => e.date >= r.start && e.date <= r.end)
    .filter((e) => !f?.source || e.source === f.source)
    .filter((e) => !f?.campaignId || e.campaignId === f.campaignId)
    .filter((e) => !f?.project || e.project === f.project)
    .filter((e) => !f?.kind || e.kind === f.kind)
    .reduce((a, e) => a + e.amountInr, 0);
}
/** This month's entered spend; falls back to the monthly-spend setting until entries exist. */
export function spendThisMonth(s: StoreState, now: number = Date.now()): number {
  const entered = spendInRange(s, monthRangeIST(now));
  return entered > 0 ? entered : (s.settings.monthlySpend || 0);
}
export function lastSpendEnteredAt(s: StoreState, source?: string): string | null {
  const list = s.spendEntries.filter((e) => !source || e.source === source);
  return list.length ? list.map((e) => e.createdAt).sort().slice(-1)[0] : null;
}

// ---------- Money math (honest nulls — never ₹0, never divide-by-zero) ----------
export function cplOf(spend: number, leads: number): number | null { return spend > 0 && leads > 0 ? Math.round(spend / leads) : null; }
export function costPerVisitOf(spend: number, visitsDone: number): number | null { return spend > 0 && visitsDone > 0 ? Math.round(spend / visitsDone) : null; }
export function costPerBookingOf(spend: number, bookings: number): number | null { return spend > 0 && bookings > 0 ? Math.round(spend / bookings) : null; }
export function pctOf(part: number, whole: number): number | null { return whole > 0 ? Math.round((part / whole) * 100) : null; }

/** Bookings ever reached (stage events count even if the lead later moved — Devil #9). */
export function bookingsEver(leads: Lead[]): number {
  return leads.filter((l) => l.stage === "Booked" || l.events.some((e) => e.type === "stage" && /Stage changed: Booked/.test(e.text))).length;
}
export function cancelledBookings(leads: Lead[]): number {
  return leads.filter((l) => l.stage === "Lost" && l.events.some((e) => e.type === "stage" && /Stage changed: Booked/.test(e.text))).length;
}

export interface SourceStat {
  source: string; leads: number; visitsDone: number; visitsBooked: number; bookings: number; lost: number;
  spend: number; cpl: number | null; costPerVisit: number | null; costPerBooking: number | null;
  convVisitPct: number | null; convBookingPct: number | null; paid: boolean;
  firstLeadAt: string | null; lastLeadAt: string | null; weeksOfData: number;
  verdict: { kind: "worth" | "stop" | "nodata"; text: string };
}
/** Labelling rule: a verdict needs ≥30 leads + ≥4 weeks of data + real entered spend. */
export function sourceVerdict(st: { leads: number; visitsDone: number; bookings: number; spend: number; weeksOfData: number; costPerVisit: number | null }): { kind: "worth" | "stop" | "nodata"; text: string } {
  if (!(st.leads >= 30 && st.weeksOfData >= 4 && st.spend > 0)) {
    return { kind: "nodata", text: "Not enough data yet — no decision" };
  }
  if (st.visitsDone === 0) return { kind: "stop", text: "Consider stopping — spend with zero visits" };
  if (st.costPerVisit !== null && st.costPerVisit <= 12000) return { kind: "worth", text: "Worth it — money well spent" };
  return { kind: "stop", text: "Consider stopping — cost per visit is high" };
}
export function sourceStats(s: StoreState, r?: DayRange): SourceStat[] {
  const leads = leadsInRange(s, r);
  const spendRange: DayRange = r || { start: "0000-01-01", end: "9999-12-31", label: "All time" };
  const keys = new Set<string>([...SOURCES]);
  for (const l of leads) keys.add(l.source);
  for (const e of s.spendEntries) if (e.source !== "Offline / Other") keys.add(e.source);
  const out: SourceStat[] = [];
  for (const source of keys) {
    const ls = leads.filter((l) => l.source === source);
    const spend = spendInRange(s, spendRange, { source });
    if (!ls.length && !spend) continue;
    const visitsDone = ls.filter((l) => l.visitStatus === "done").length;
    const visitsBooked = ls.filter((l) => l.visitStatus === "booked").length;
    const bookings = bookingsEver(ls);
    const times = ls.map((l) => +new Date(l.createdAt)).filter((n) => isFinite(n));
    const weeks = times.length ? Math.max(1, Math.ceil((Math.max(...times) - Math.min(...times)) / (7 * 86400000))) : 0;
    const base = {
      source, leads: ls.length, visitsDone, visitsBooked, bookings,
      lost: ls.filter((l) => l.stage === "Lost").length,
      spend, cpl: cplOf(spend, ls.length), costPerVisit: costPerVisitOf(spend, visitsDone),
      costPerBooking: costPerBookingOf(spend, bookings),
      convVisitPct: pctOf(visitsDone, ls.length), convBookingPct: pctOf(bookings, visitsDone),
      paid: PAID_SOURCES.includes(source),
      firstLeadAt: times.length ? new Date(Math.min(...times)).toISOString() : null,
      lastLeadAt: times.length ? new Date(Math.max(...times)).toISOString() : null,
      weeksOfData: weeks,
    };
    out.push({ ...base, verdict: sourceVerdict(base) });
  }
  return out.sort((a, b) => b.leads - a.leads || b.spend - a.spend);
}

export interface CampaignStat {
  campaign: Campaign; spend: number; budgetLeftPct: number | null; alert: "" | "80" | "100";
  leads: number; visitsDone: number; bookings: number;
  cpl: number | null; costPerVisit: number | null; costPerBooking: number | null;
}
export function campaignStats(s: StoreState): CampaignStat[] {
  return s.campaigns.map((c) => {
    const spend = s.spendEntries.filter((e) => e.campaignId === c.id).reduce((a, e) => a + e.amountInr, 0);
    const ls = s.leads.filter((l) => l.campaignId === c.id);
    const visitsDone = ls.filter((l) => l.visitStatus === "done").length;
    const bookings = bookingsEver(ls);
    const leftPct = c.budgetInr > 0 ? Math.round(((c.budgetInr - spend) / c.budgetInr) * 100) : null;
    const usedPct = c.budgetInr > 0 ? (spend / c.budgetInr) * 100 : 0;
    return {
      campaign: c, spend, budgetLeftPct: leftPct, alert: (usedPct >= 100 ? "100" : usedPct >= 80 ? "80" : "") as "" | "80" | "100",
      leads: ls.length, visitsDone, bookings,
      cpl: cplOf(spend, ls.length), costPerVisit: costPerVisitOf(spend, visitsDone), costPerBooking: costPerBookingOf(spend, bookings),
    };
  });
}

/** M1–M9 + R1–R11 money-control portions (research 21:28 spec). Real data only. */
export function moneyControl(s: StoreState, now: number = Date.now()) {
  const todayK = dayKeyOf(now);
  const week = weekRangeIST(now);
  const month = monthRangeIST(now);
  const dayRange: DayRange = { start: todayK, end: todayK, label: "Today" };
  const monthLeads = leadsInRange(s, month);
  const spendToday = spendInRange(s, dayRange);
  const spendWeek = spendInRange(s, week);
  const spendMonthEntered = spendInRange(s, month);
  const spendMonth = spendMonthEntered > 0 ? spendMonthEntered : (s.settings.monthlySpend || 0);
  const daysElapsed = Math.max(1, Number(todayK.slice(8, 10)));
  const burnRate = spendMonthEntered > 0 ? Math.round(spendMonthEntered / daysElapsed) : null;
  const budget = s.settings.monthlyBudget || s.settings.monthlySpend || 0;
  const budgetLeftPct = budget > 0 && spendMonthEntered > 0 ? Math.round(((budget - spendMonthEntered) / budget) * 100) : null;
  const projectedEnd = burnRate && budget > spendMonthEntered ? dayKeyAdd(todayK, Math.ceil((budget - spendMonthEntered) / burnRate)) : null;
  const bySource = sourceStats(s, month);
  const byCampaign = campaignStats(s);
  const projects = new Map<string, { project: string; spend: number; leads: number; visitsDone: number; bookings: number }>();
  for (const e of s.spendEntries.filter((x) => x.date >= month.start && x.date <= month.end && x.project)) {
    const p = projects.get(e.project!) || { project: e.project!, spend: 0, leads: 0, visitsDone: 0, bookings: 0 };
    p.spend += e.amountInr; projects.set(e.project!, p);
  }
  for (const l of monthLeads) {
    const key = String(l.property || "").trim() || "Not specified";
    const p = projects.get(key) || { project: key, spend: 0, leads: 0, visitsDone: 0, bookings: 0 };
    p.leads++; if (l.visitStatus === "done") p.visitsDone++; projects.set(key, p);
  }
  for (const p of projects.values()) p.bookings = bookingsEver(monthLeads.filter((l) => (String(l.property || "").trim() || "Not specified") === p.project));
  const totalMonthLeads = Math.max(1, monthLeads.length);
  const byAgent = s.agents.map((a) => {
    const ls = monthLeads.filter((l) => l.agentId === a.id);
    const visitsDone = ls.filter((l) => l.visitStatus === "done").length;
    const bookings = bookingsEver(ls);
    // Effort view (M7): source spend shared by lead share — labelled an estimate in the UI.
    const estSpend = spendMonthEntered > 0 ? Math.round((spendMonthEntered * ls.length) / totalMonthLeads) : 0;
    return { agentId: a.id, name: a.name, leads: ls.length, calls: ls.reduce((n, l) => n + l.callCount, 0), visitsDone, bookings, estSpend, costPerBooking: costPerBookingOf(estSpend, bookings) };
  });
  const whatsappSpend = spendInRange(s, month, { kind: "whatsapp" });
  const packageSpend = spendInRange(s, month, { kind: "package" });
  const offlineSpend = spendInRange(s, month, { kind: "offline" });
  const renewals = s.spendEntries.filter((e) => e.kind === "package" && e.renewalDate && e.renewalDate >= todayK && e.renewalDate <= dayKeyAdd(todayK, 7));
  const visitsDoneMonth = monthLeads.filter((l) => l.visitStatus === "done").length;
  const bookingsMonth = bookingsEver(monthLeads);
  const dealValueMonth = monthLeads.reduce((a, l) => a + (l.dealValueInr || 0), 0);
  const roiRanking = [...bySource]
    .filter((x) => x.paid)
    .map((x) => {
      const dealValue = monthLeads.filter((l) => l.source === x.source).reduce((a, l) => a + (l.dealValueInr || 0), 0);
      const roi = dealValue > 0 && x.spend > 0 ? Math.round(((dealValue - x.spend) / x.spend) * 100) : null;
      return { source: x.source, leads: x.leads, bookings: x.bookings, spend: x.spend, costPerBooking: x.costPerBooking, dealValue, roi, verdict: x.verdict };
    })
    .sort((a, b) => (a.costPerBooking ?? Infinity) - (b.costPerBooking ?? Infinity));
  return {
    spendToday, spendWeek, spendMonth, spendMonthEntered, burnRate, budget, budgetLeftPct, projectedEnd,
    bySource, byCampaign, byProject: [...projects.values()].sort((a, b) => b.leads - a.leads),
    byAgent, whatsappSpend, packageSpend, offlineSpend, renewals,
    overall: {
      leads: monthLeads.length, visitsDone: visitsDoneMonth, bookings: bookingsMonth,
      cpl: cplOf(spendMonth, monthLeads.length), costPerVisit: costPerVisitOf(spendMonth, visitsDoneMonth),
      costPerBooking: costPerBookingOf(spendMonth, bookingsMonth), dealValue: dealValueMonth,
    },
    roiRanking, leak: leakMeter(s, now),
    lastSpendAt: lastSpendEnteredAt(s), repeatEnquiries: repeatEnquiryCount(s),
  };
}
export function repeatEnquiryCount(s: StoreState): number {
  return s.leads.reduce((n, l) => n + l.events.filter((e) => e.type === "created" && /Repeat enquiry/.test(e.text)).length, 0);
}

// ---------- Reports (weekly Mon–Sun IST + monthly) ----------
const STAGE_ORDER: Stage[] = ["New", "Contacted", "Qualified", "Visit Booked", "Visit Done", "Booked", "Lost"];
/** Stages a lead EVER reached (current + stage events) — Devil #5 fix for the funnel. */
export function stagesEverReached(l: Lead): Set<string> {
  const set = new Set<string>([l.stage]);
  for (const e of l.events) {
    if (e.type !== "stage") continue;
    const m = e.text.match(/Stage changed: ([A-Za-z ]+?)(?: \(bulk\))?$/);
    if (m) set.add(m[1].trim());
  }
  if (l.visitStatus === "done" || l.visitStatus === "noshow") { set.add("Visit Booked"); }
  if (l.visitStatus === "done") set.add("Visit Done");
  return set;
}
export function everReachedFunnel(leads: Lead[]): { key: string; label: string; count: number; pctFromPrev: number | null }[] {
  const reached = (stages: string[]) => leads.filter((l) => { const s = stagesEverReached(l); return stages.some((x) => s.has(x)); }).length;
  const raw = [
    { key: "enquiries", label: "Enquiries", count: leads.length },
    { key: "contacted", label: "Contacted", count: reached(["Contacted", "Qualified", "Visit Booked", "Visit Done", "Booked"]) },
    { key: "qualified", label: "Qualified", count: reached(["Qualified", "Visit Booked", "Visit Done", "Booked"]) },
    { key: "visitBooked", label: "Visit Booked", count: reached(["Visit Booked", "Visit Done", "Booked"]) },
    { key: "visitDone", label: "Visit Done", count: reached(["Visit Done", "Booked"]) },
    { key: "booked", label: "Booked", count: bookingsEver(leads) },
  ];
  return raw.map((x, i) => ({ ...x, pctFromPrev: i === 0 || raw[i - 1].count === 0 ? null : Math.round((x.count / raw[i - 1].count) * 100) }));
}
/** Visit outcomes for DUE visits only (future bookings excluded — Devil #14). */
export function visitOutcomes(leads: Lead[], now: number = Date.now()): { booked: number; done: number; noshow: number; noshowPct: number | null } {
  const due = leads.filter((l) => l.visitAt && new Date(l.visitAt).getTime() < now);
  const done = due.filter((l) => l.visitStatus === "done").length;
  const noshowEvents = leads.reduce((n, l) => n + Math.max(l.noShowCount || 0, l.events.filter((e) => e.type === "visit" && /did not show up/.test(e.text)).length), 0);
  const booked = leads.filter((l) => l.visitStatus === "booked").length;
  return { booked, done, noshow: noshowEvents, noshowPct: pctOf(noshowEvents, done + noshowEvents) };
}
export function responseStats(s: StoreState, leads: Lead[]): { called: number; withinHour: number; pct: number | null; medianMinutes: number | null; fromEntry: boolean } {
  const mins: number[] = [];
  let withinHour = 0;
  for (const l of leads) {
    const firstCall = l.events.find((e) => e.type === "call");
    if (!firstCall) continue;
    const m = (new Date(firstCall.at).getTime() - new Date(l.createdAt).getTime()) / 60000;
    if (m >= 0) { mins.push(m); if (m <= 60) withinHour++; }
  }
  mins.sort((a, b) => a - b);
  const median = mins.length ? Math.round(mins[Math.floor(mins.length / 2)]) : null;
  return { called: mins.length, withinHour, pct: pctOf(withinHour, mins.length), medianMinutes: median, fromEntry: leads.some((l) => !l.enquiryAt) };
}
export function ageingBuckets(s: StoreState, now: number = Date.now()): { label: string; count: number }[] {
  const active = s.leads.filter((l) => l.stage !== "Lost" && l.stage !== "Booked");
  const b = (lo: number, hi: number) => active.filter((l) => { const d = leadAgeHours(l, now) / 24; return d >= lo && d < hi; }).length;
  return [
    { label: "0–1 days", count: b(0, 2) }, { label: "2–7 days", count: b(2, 8) },
    { label: "8–14 days", count: b(8, 15) }, { label: "15–30 days", count: b(15, 31) },
    { label: "30+ days", count: b(31, Infinity) },
  ];
}
function reportForRange(s: StoreState, r: DayRange, prev: DayRange, now: number) {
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
      agentId: a.id, name: a.name, leads: ls.length, calls: ls.reduce((n, l) => n + l.callCount, 0),
      visitsDone: ls.filter((l) => l.visitStatus === "done").length, bookings: bookingsEver(ls),
      overdue: s.leads.filter((l) => l.agentId === a.id && isOverdue(l, now)).length,
      convPct: pctOf(ls.filter((l) => l.visitStatus === "done").length, ls.length),
    };
  });
  const lost = leads.filter((l) => l.stage === "Lost");
  const lostReasons = new Map<string, number>();
  for (const l of lost) lostReasons.set(l.lostReason || "Reason not recorded", (lostReasons.get(l.lostReason || "Reason not recorded") || 0) + 1);
  return {
    range: r, prevRange: prev,
    headline: {
      leads: leads.length, prevLeads: prevLeads.length, visitsDone, prevVisitsDone, bookings, prevBookings,
      spend, cpl: cplOf(spend, leads.length), costPerVisit: costPerVisitOf(spend, visitsDone), costPerBooking: costPerBookingOf(spend, bookings),
    },
    sources: srcRows.map((x) => ({ ...x, prevLeads: prevBySource.get(x.source) || 0 })),
    funnel: everReachedFunnel(leads),
    speed: responseStats(s, leads),
    agents: agentRows,
    overdueCount: overdue.length, overdueTop: overdue.slice(0, 5).map((l) => ({ id: l.id, name: l.name, waitingHours: Math.floor(sinceCallHours(l, now)) })),
    notActedCount: notActed.length, notActedTop: notActed.slice(0, 5).map((l) => ({ id: l.id, name: l.name, waitingHours: Math.floor(leadAgeHours(l, now)) })),
    visits: visitOutcomes(leads, now),
    topProjects: enquiriesByProject({ ...s, leads }).slice(0, 5),
    ageing: ageingBuckets(s, now),
    leak: leakMeter(s, now),
    lostCount: lost.length, lostReasons: [...lostReasons.entries()].map(([reason, count]) => ({ reason, count })).sort((a, b) => b.count - a.count),
    cancelledBookings: cancelledBookings(leads),
    repeatEnquiries: repeatEnquiryCount(s),
  };
}
export function weeklyReport(s: StoreState, now: number = Date.now(), weekOffset = 0) {
  return reportForRange(s, weekRangeIST(now, weekOffset), weekRangeIST(now, weekOffset - 1), now);
}
export function monthlyReport(s: StoreState, now: number = Date.now(), monthOffset = 0) {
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

// ---------- CSV import (portal leads — preview first, dedupe by phone L5) ----------
export interface PortalCsvMap { key: string; label: string; source: string; columns: Record<string, string[]> }
export const PORTAL_CSV_MAPS: PortalCsvMap[] = [
  { key: "99acres", label: "99acres", source: "99acres", columns: { name: ["name", "lead name", "customer name", "enquirer"], phone: ["phone", "mobile", "contact", "phone number", "mobile number"], email: ["email", "email id"], property: ["property", "project", "project name", "listing"], budget: ["budget", "price", "requirement"], enquiryDate: ["enquiry date", "date", "lead date", "created"] } },
  { key: "magicbricks", label: "Magicbricks", source: "Magicbricks", columns: { name: ["name", "lead name", "buyer name"], phone: ["phone", "mobile", "contact number", "mobile number"], email: ["email"], property: ["property", "project", "property name"], budget: ["budget"], enquiryDate: ["date", "enquiry date", "lead date"] } },
  { key: "housing", label: "Housing.com", source: "Housing.com", columns: { name: ["name", "lead name"], phone: ["phone", "mobile", "contact"], email: ["email"], property: ["project", "property"], budget: ["budget"], enquiryDate: ["date", "enquiry date"] } },
  { key: "squareyards", label: "Square Yards", source: "Square Yards", columns: { name: ["name", "lead name"], phone: ["phone", "mobile", "contact"], email: ["email"], property: ["project", "property"], budget: ["budget"], enquiryDate: ["date", "enquiry date"] } },
  { key: "justdial", label: "JustDial", source: "JustDial", columns: { name: ["name", "customer name"], phone: ["phone", "mobile", "number", "contact"], email: ["email"], property: ["requirement", "property", "category"], budget: ["budget"], enquiryDate: ["date", "enquiry date"] } },
  { key: "google", label: "Google Ads Lead Form", source: "Google Search Ad", columns: { name: ["name", "full name"], phone: ["phone", "phone number", "mobile"], email: ["email"], property: ["project", "property"], budget: ["budget"], enquiryDate: ["date", "created", "timestamp"] } },
  { key: "linkedin", label: "LinkedIn", source: "Other", columns: { name: ["name", "full name", "first name"], phone: ["phone", "mobile", "phone number"], email: ["email", "email address"], property: ["project", "property"], budget: ["budget"], enquiryDate: ["date", "submitted at"] } },
  { key: "generic", label: "Other / Generic CSV", source: "Other", columns: { name: ["name", "full name", "lead name"], phone: ["phone", "mobile", "phone number", "contact"], email: ["email"], property: ["project", "property"], budget: ["budget"], enquiryDate: ["date", "enquiry date", "created"] } },
];
/** Minimal CSV parser (quoted fields, commas, CRLF). Returns header + row objects. */
export function parseCSV(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines = String(text || "").replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (!lines.length) return { headers: [], rows: [] };
  const split = (line: string): string[] => {
    const out: string[] = []; let cur = ""; let q = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (q) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true;
      else if (c === ",") { out.push(cur.trim()); cur = ""; }
      else cur += c;
    }
    out.push(cur.trim());
    return out;
  };
  const headers = split(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim());
  const rows = lines.slice(1).map((line) => {
    const cells = split(line);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => { row[h] = cells[i] || ""; });
    return row;
  });
  return { headers, rows };
}
export interface CsvPreviewRow { name: string; phone: string; email: string; property: string; budget: string; enquiryDate: string; status: "new" | "duplicate" | "error"; error?: string }
export function csvPreview(s: StoreState, text: string, portalKey: string): { portal: PortalCsvMap; rows: CsvPreviewRow[]; newCount: number; dupCount: number; errorCount: number } {
  const portal = PORTAL_CSV_MAPS.find((p) => p.key === portalKey) || PORTAL_CSV_MAPS[PORTAL_CSV_MAPS.length - 1];
  const { rows } = parseCSV(text);
  const pick = (row: Record<string, string>, field: string): string => {
    for (const col of portal.columns[field] || []) if (row[col]) return row[col];
    return "";
  };
  const existingPhones = new Set(s.leads.filter((l) => l.stage !== "Lost").map((l) => l.phone));
  const seen = new Set<string>();
  const out: CsvPreviewRow[] = rows.map((row) => {
    const name = pick(row, "name");
    const phone = normalizePhone(pick(row, "phone"));
    const base = { name, phone, email: pick(row, "email"), property: pick(row, "property"), budget: pick(row, "budget"), enquiryDate: pick(row, "enquiryDate") };
    if (!name || name.length < 2) return { ...base, status: "error" as const, error: "Name missing" };
    if (!/^[6-9]\d{9}$/.test(phone)) return { ...base, status: "error" as const, error: "Invalid mobile number" };
    if (existingPhones.has(phone) || seen.has(phone)) return { ...base, status: "duplicate" as const };
    seen.add(phone);
    return { ...base, status: "new" as const };
  });
  return { portal, rows: out, newCount: out.filter((r) => r.status === "new").length, dupCount: out.filter((r) => r.status === "duplicate").length, errorCount: out.filter((r) => r.status === "error").length };
}
/** Apply a previewed import: new rows become leads, duplicates merge (L5), errors skipped. */
export function csvImport(s: StoreState, preview: ReturnType<typeof csvPreview>): { added: number; merged: number; skipped: number } {
  let added = 0, merged = 0, skipped = 0;
  for (const r of preview.rows) {
    if (r.status === "error") { skipped++; continue; }
    const res = addLead(s, { name: r.name, phone: r.phone, property: r.property, budget: r.budget, source: preview.portal.source, enquiryAt: r.enquiryDate || undefined });
    if (r.email && !res.lead.email) res.lead.email = r.email;
    if (res.merged) merged++; else added++;
  }
  s.audit.unshift({ at: new Date().toISOString(), who: "Owner", what: `CSV import (${preview.portal.label}): ${added} new, ${merged} merged, ${skipped} skipped` });
  return { added, merged, skipped };
}

/** Drawer helpers: lost reason + deal value (only stored when staff enters them). */
export function setLostReason(lead: Lead, reason: string): void {
  const t = String(reason || "").trim();
  if (t) { lead.lostReason = t; lead.events.push({ at: new Date().toISOString(), type: "note", text: `Lost reason: ${t}` }); }
  else delete lead.lostReason;
}
export function setDealValue(lead: Lead, inr: number): void {
  const v = Math.round(Number(inr) || 0);
  if (v > 0) { lead.dealValueInr = v; lead.events.push({ at: new Date().toISOString(), type: "note", text: `Deal value recorded: ₹${v.toLocaleString("en-IN")}` }); }
  else delete lead.dealValueInr;
}
export function setLeadCampaign(lead: Lead, campaignId: string): void {
  if (campaignId) lead.campaignId = campaignId; else delete lead.campaignId;
}

// ---------- Supabase-ready adapter (Route 2 pilot) ----------
// Shivaaye lesson: anon = plain INSERT (upsert needs UPDATE), SERVER_COLUMNS allowlist,
// the panel itself rejects secret keys. Sync runs only once the founder enters keys — default OFF.
export const SERVER_COLUMNS = ["id", "client_id", "name", "phone", "budget", "timeline", "property", "message", "source", "stage", "agent_id", "created_at", "visit_at"] as const;

export function looksLikeSecretKey(k: string): boolean {
  return /service_role|secret/i.test(k) || (k.startsWith("eyJ") && k.length > 200 && /service/i.test(k));
}

async function supabaseInsert(s: StoreState, table: string, row: Record<string, unknown>): Promise<{ ok: boolean; note: string }> {
  const { supabaseUrl, supabaseKey } = s.connect;
  if (!supabaseUrl || !supabaseKey) return { ok: false, note: "Database is not connected — data is currently stored on this device only. Connect Supabase from the Connect screen." };
  if (looksLikeSecretKey(supabaseKey)) return { ok: false, note: "This key will not work — please enter the publishable (anon) key, never the secret key." };
  try {
    const res = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/${table}`, {
      method: "POST",
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(row),
    });
    if (res.ok) {
      s.connect.lastSyncAt = new Date().toISOString();
      s.connect.lastSyncNote = "Sync successful ✓";
      return { ok: true, note: "Sync successful ✓" };
    }
    const txt = await res.text();
    s.connect.lastSyncNote = `Sync failed (${res.status}): ${txt.slice(0, 120)}`;
    return { ok: false, note: s.connect.lastSyncNote };
  } catch (e) {
    s.connect.lastSyncNote = "Network error — sync did not go through; your data is safe on this device.";
    return { ok: false, note: s.connect.lastSyncNote };
  }
}

export async function syncLeadToSupabase(s: StoreState, lead: Lead): Promise<{ ok: boolean; note: string }> {
  const row: Record<string, unknown> = {
    id: lead.id, client_id: CLIENT_ID, name: lead.name, phone: lead.phone, budget: lead.budget,
    timeline: lead.timeline, property: lead.property, message: lead.message, source: lead.source,
    stage: lead.stage, agent_id: lead.agentId, created_at: lead.createdAt, visit_at: lead.visitAt || null,
  };
  return supabaseInsert(s, "leads", row);
}

export const VISIT_COLUMNS = ["client_id", "lead_id", "visit_at", "status"] as const;
export const EVENT_COLUMNS = ["client_id", "lead_id", "type", "text", "created_at"] as const;

/** Sync a booked visit to the visits table (append-only INSERT — works with the anon key). */
export async function syncVisitToSupabase(s: StoreState, lead: Lead): Promise<{ ok: boolean; note: string }> {
  if (!lead.visitAt) return { ok: false, note: "No visit to sync." };
  return supabaseInsert(s, "visits", {
    client_id: CLIENT_ID,
    lead_id: lead.id,
    visit_at: lead.visitAt,
    status: lead.visitStatus || "booked",
  });
}

/** Sync one activity (lead event) to the lead_events table (append-only INSERT). */
export async function syncLeadEventToSupabase(s: StoreState, leadId: string, event: LeadEvent): Promise<{ ok: boolean; note: string }> {
  return supabaseInsert(s, "lead_events", {
    client_id: CLIENT_ID,
    lead_id: leadId,
    type: event.type,
    text: event.text,
    created_at: event.at,
  });
}

/** Fire-and-forget sync of the lead's latest event (call after pushing an event + saveState). */
export function syncLatestEvent(s: StoreState, lead: Lead): void {
  const ev = lead.events[lead.events.length - 1];
  if (!ev) return;
  syncLeadEventToSupabase(s, lead.id, ev).then(() => saveState(s)).catch(() => {});
}
