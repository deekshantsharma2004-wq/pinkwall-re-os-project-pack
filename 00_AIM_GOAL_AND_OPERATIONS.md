# AIM, GOAL & OPERATIONS — Pink Wall Group RE OS

**Build:** RE OS Pilot, deployment `dpl_9RQBqTWjDbcVbWj5sL19YZRqKML2` (7 Dec 2026) · **Live:** https://re-os-pilot.vercel.app
**Client:** Pink Wall Group, Jaipur (7 projects) · **Built by:** Craft N Build

---

## 1. Aim / Goal — kya karna hai

Build ONE Real Estate Operating System (RE OS) where Pink Wall Group's whole business runs:

- **Customer website** — 7 project pages, enquiry form, site-visit booking, EMI calculator, favourites, compare. No invented prices ("Price on Request" until the client gives a written price list).
- **Lead CRM** — every enquiry lands on one 7-stage board; leads are scored (Hot/Warm/Cold), called fast, followed up on a fixed schedule.
- **Owner/Admin** — one screen showing where money is spent and what it returns (spend portions, burn rate, cost per lead/visit/booking, ROI by source), plus weekly/monthly reports.
- **Integrations** — one connect screen for Database (Supabase), WhatsApp (official Meta API), Meta Ads, Instagram, Facebook, LinkedIn, 99acres, Magicbricks, Housing, Square Yards, JustDial, Google Ads, Google Business Profile. Code-ready; nothing fake-live.

**Why:** Pink Wall's leads leak today — an enquiry form with no system behind it, no follow-up discipline, no idea which source brings buyers. RE OS plugs the leak: every enquiry is captured, called fast, followed up on schedule, and the owner sees exactly what each rupee returns. This pilot is also the first brick of a reusable RE OS product for other real-estate clients.

## 2. Kaise karna hai — how it is built

- **Stack (verified open-source):** Astro website, Supabase database (schema in `code/supabase/schema.sql`), Lucide icons, Chart.js, Lenis smooth scroll, Anime.js motion, Playwright WebKit phone testing.
- **Core logic:** lead scoring (70+ = HOT), 7-touch follow-up (Day 0/2/5/10/15/21/30, auto-pause on reply), 60-second speed-to-lead target, no-show reminder chain, duplicate merge by phone, 4-hour repooling, Morning List ranking (overdue → hot → today's visits), money maths (CPL = Spend ÷ Leads, cost per visit/booking, burn rate; ROI verdict only with ≥30 leads + ≥4 weeks + real spend), EMI by standard amortisation (₹40L, 8.5%, 20y → ₹34,713/month, verified).
- **Quality gates:** every round passes automated suites (logic, flow, buttons, gallery, clickables, Devil's Advocate attacks), a measured visual gate (25 routes × 6 screen sizes), and an independent checker (builder ≠ checker) before deploy. No "handover-ready" claim without the founder's own phone check.
- **Honesty rules:** no fake data/numbers/reviews; no invented prices or RERA numbers; renders labelled "Artist's Impression"; real photos only; WhatsApp only via official Meta API; client pays ad platforms directly (agency never holds ad money); professional English on all product surfaces.

## 3. Kaise operate karenge — daily operation

- **Customer** browses projects → sends enquiry / books a visit → lead lands in the CRM instantly (after Supabase connect; until then it stays on-device, honestly labelled).
- **Agent** opens the Morning List → calls in priority order → logs calls, books visits, moves pipeline stages. Follow-ups are auto-scheduled; the WhatsApp queue sends only after Meta activation (until then messages wait, honestly labelled).
- **Owner** checks the attention count, money portions and weekly/monthly reports → decides which source to stop or scale.
- **Agency (Craft N Build)** runs activation (Connect screen), Super Admin (no lead personal data), and support.

**Activation inputs still needed:** Supabase keys (founder, 2-minute step) · Meta Business verification + WhatsApp number (client) · written price list + RERA certificates (client) · role-per-project wording confirmation · real site photos (client) · pilot price decision.

## 4. Roadmap

- **Phase 1 (now):** single-client pilot for Pink Wall — built and live; activation inputs above switch it fully on.
- **Phase B:** staff login + 2FA, per-lead database updates, Turnstile bot protection at backend-live.
- **Phase 2:** feature toggles + Lead Leak Meter + Super Admin across 2–3 clients; Meta Ads API after App Review; portal lead push where account managers enable it.
- **Phase 3:** platform (5–10 clients, self-serve onboarding), Dubai lane (remote software/service for Dubai brokerages).

## 5. Pricing (proposed; pilot price pending founder decision)

Lead System ₹14,999 setup + ₹2,999/mo · Listings Website ₹24,999 + ₹1,999/mo · Full Lead OS ₹39,999 + ₹5,999/mo (care capped at 3 hrs/mo, written). Pilot recommendation: ₹29,999 + first month care free. Ad spend and message costs pass through at actuals.
