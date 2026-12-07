// RE OS Pilot — shared UI helpers (pure functions, testable in Node).
// XSS guard: always escape lead data before putting it into HTML (Pinkwall fix round L2 lesson).

export function escapeHtml(s: unknown): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Honeypot spam check: the hidden "company_website" field is invisible to humans
 * (off-screen, not focusable) but bots that auto-fill every field will fill it.
 * A filled honeypot = bot → the form silently rejects (no lead, no success screen).
 */
export function honeypotFilled(value: unknown): boolean {
  return String(value ?? "").trim().length > 0;
}

/** Clean 10-digit number with +91 / 91 / 0 prefixes removed. */
export function normalizePhone(raw: string): string {
  let d = String(raw || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
}

/** Indian mobile = 10 digits, starting with 6–9. */
export function isValidIndianMobile(raw: string): boolean {
  return /^[6-9]\d{9}$/.test(normalizePhone(raw));
}

/** Indian number format: ₹50,00,000 */
export function fmtINR(n: number): string {
  if (!isFinite(n)) return "₹0";
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

export function fmtNum(n: number): string {
  return Math.round(n).toLocaleString("en-IN");
}

/**
 * EMI — standard reducing-balance formula: EMI = P·r·(1+r)^n / ((1+r)^n − 1)
 * Verified example: ₹40,00,000 loan, 8.5%/yr, 20 years → ₹34,713 (verified in the Pinkwall fix round).
 * Never NaN/∞ on wrong/empty input — returns 0 and the UI shows the example value.
 */
export function calcEMI(principal: number, annualRatePct: number, years: number): number {
  const P = Number(principal) || 0;
  const r = (Number(annualRatePct) || 0) / 100 / 12;
  const n = Math.round((Number(years) || 0) * 12);
  if (P <= 0 || n <= 0) return 0;
  if (r === 0) return P / n;
  const f = Math.pow(1 + r, n);
  return (P * r * f) / (f - 1);
}

export function timeAgo(iso: string, now: number = Date.now()): string {
  const t = new Date(iso).getTime();
  if (isNaN(t)) return "";
  const s = Math.max(0, Math.floor((now - t) / 1000));
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} d ago`;
  const mo = Math.floor(d / 30);
  return `${mo} mo ago`;
}

export function initials(name: string): string {
  const p = String(name || "?").trim().split(/\s+/);
  return ((p[0]?.[0] || "?") + (p[1]?.[0] || "")).toUpperCase();
}

/** CSV formula guard: make cells starting with = + - @ safe (blocks spreadsheet injection). */
export function csvCell(v: unknown): string {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

export function istTodayISO(now: Date = new Date()): string {
  // IST date (UTC+5:30) — avoids the UTC date bug (Pinkwall audit finding).
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

/** IST calendar-day key (YYYY-MM-DD) for any ISO timestamp — "today" checks in panels. */
export function istDayKey(iso: string): string {
  const t = new Date(iso).getTime();
  if (isNaN(t)) return "";
  return new Date(t + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/**
 * Next action for a lead — the single most useful line on a lead card
 * (HubSpot/Pipedrive pattern: every card answers "what happens next?").
 * Pure display logic over existing fields; no new data is invented.
 */
export function nextAction(
  l: { stage: string; callCount: number; lastCallAt?: string; visitAt?: string; visitStatus?: string; replied: boolean; createdAt: string },
  now: number = Date.now()
): { label: string; tone: "red" | "amber" | "green" | "grey" } {
  const hrs = (iso?: string) => (iso ? (now - new Date(iso).getTime()) / 3600000 : Infinity);
  if (l.stage === "Booked") return { label: "Booked ✓ — paperwork next", tone: "green" };
  if (l.stage === "Lost") return { label: "Closed — lost", tone: "grey" };
  if (l.visitStatus === "booked" && l.visitAt) {
    const when = new Date(l.visitAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
    return { label: `Visit: ${when}`, tone: "green" };
  }
  if (l.callCount === 0) {
    const age = hrs(l.createdAt);
    return age >= 24
      ? { label: `Call now — waiting ${Math.floor(age)}h`, tone: "red" }
      : { label: "First call pending", tone: "amber" };
  }
  if (l.visitStatus === "noshow") return { label: "Re-book the visit", tone: "red" };
  if (l.visitStatus === "done") return { label: "Visit done — close the deal", tone: "green" };
  // lastCallAt can be missing on imported/seeded rows — fall back to enquiry
  // age so the label never renders "Infinityd" (audit fix, 6 Dec 2026).
  const since = hrs(l.lastCallAt ?? l.createdAt);
  if (Number.isFinite(since) && since >= 24 * 7) return { label: `Follow up — quiet ${Math.floor(since / 24)}d`, tone: "amber" };
  return { label: l.replied ? "Replied — continue the chat" : "Follow-up in progress", tone: "grey" };
}

/** When the lead entered its current stage (last stage event, else creation). */
export function stageSince(l: { createdAt: string; events: { at: string; type: string }[] }): string {
  for (let i = l.events.length - 1; i >= 0; i--) {
    if (l.events[i].type === "stage") return l.events[i].at;
  }
  return l.createdAt;
}

// ---------- Favourites + Compare (customer site, device-only storage) ----------
export const FAV_KEY = "reos_favourites_v1";
export const CMP_KEY = "reos_compare_v1";
export const COMPARE_MAX = 3;

/** Parse a stored slug list safely — corrupt/foreign data yields an empty list, never a crash. */
export function parseSlugList(raw: unknown): string[] {
  try {
    const v = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!Array.isArray(v)) return [];
    return [...new Set(v.filter((x) => typeof x === "string" && x.length > 0 && x.length < 80))];
  } catch {
    return [];
  }
}
/** Toggle one slug in a list. Returns the new list (input not mutated). */
export function toggleSlug(list: string[], slug: string): string[] {
  return list.includes(slug) ? list.filter((x) => x !== slug) : [...list, slug];
}
/** Toggle a compare pick with the 3-project cap. Adding a 4th returns an honest error. */
export function toggleCompare(list: string[], slug: string): { list: string[]; error?: string } {
  if (list.includes(slug)) return { list: list.filter((x) => x !== slug) };
  if (list.length >= COMPARE_MAX) return { list, error: `You can compare up to ${COMPARE_MAX} projects — remove one first.` };
  return { list: [...list, slug] };
}

/**
 * Command-palette lead search (⌘K): match by name (case-insensitive) or phone
 * digits, newest first, capped. Empty query = no lead results (actions show instead).
 */
export function paletteSearch<T extends { name: string; phone: string; createdAt: string }>(leads: T[], query: string, limit = 8): T[] {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return [];
  const digits = q.replace(/\D/g, "");
  return leads
    .filter((l) => l.name.toLowerCase().includes(q) || (digits.length >= 3 && l.phone.includes(digits)))
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, limit);
}

import { projects } from "../data/projects";
/** Leads store the project slug (e.g. "vedic-villa") — always show the human name to users. */
export function propertyLabel(prop: string): string {
  if (!prop) return "";
  const p = projects.find((x) => x.slug === prop || x.name === prop);
  return p ? p.name : prop;
}
/** Does a lead's stored property (slug or name) belong to this project? */
export function propertyMatches(prop: string, slug: string, name: string): boolean {
  const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, "");
  return !!prop && (norm(prop) === norm(slug) || norm(prop) === norm(name));
}
