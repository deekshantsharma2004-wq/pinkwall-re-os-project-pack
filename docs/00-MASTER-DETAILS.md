# PINK WALL GROUP — RE OS COMPLETE PROJECT PACK

**Build version:** RE OS Pilot, deployment `dpl_9RQBqTWjDbcVbWj5sL19YZRqKML2` (7 Dec 2026)
**Live site:** https://re-os-pilot.vercel.app
**Client:** Pink Wall Group, Jaipur (real-estate developer/agent — 7 projects: Swarn Nagari Vistar, Pari Nature Farms, Vrindavan City, Vedic Villa, Maharaja Themed Mansion, Ganesh Vihar Vistar, Shyam Vatika)
**Agency building it:** Craft N Build (founder: Deekshant Sharma)
**Pack purpose:** Full audit by ChatGPT — this folder is the auditor's eyes. Screenshots are labelled; seeded screenshots contain TEST data (marked in filename), never real client data.

---

## 1. What we are building and why

A complete Real Estate Operating System (RE OS) for a Jaipur real-estate company — one software where the whole business runs:
- **Customer website** — 7 project pages, enquiry form, site-visit booking, EMI calculator, favourites, compare, price-on-request (no invented prices).
- **Lead CRM** — 7-stage pipeline board (drag-and-drop), lead scoring, follow-up system, agent Morning List, visit calendar, WhatsApp message queue.
- **Owner/Admin dashboard** — greeting + attention count, money-control (spend portions, burn rate, CPL, cost per visit/booking, ROI by source), weekly/monthly reports.
- **Integrations** — one screen to connect Database (Supabase), WhatsApp (Meta official API), Meta Ads, Instagram, Facebook, LinkedIn, 99acres, Magicbricks, Housing, Square Yards, JustDial, Google Ads, Google Business Profile. Code-ready; nothing fake-live.
- **Super Admin** — agency-side view (no lead personal data).

**Aim/target:** Pink Wall's leads today leak — enquiry form with no system behind it, no follow-up discipline, no idea which source brings buyers. RE OS makes every enquiry land in one board, get called fast, get followed up on schedule, and shows the owner exactly where money is spent and what it returns. This is the first pilot of a reusable RE OS product for other real-estate clients.

## 2. Core logic / algorithms

- **Lead scoring (Hot/Warm/Cold):** points from budget fit, timeline, source quality, engagement (property views), recency. 70+ = HOT.
- **7-touch follow-up:** Day 0/2/5/10/15/21/30 scheduled touches; auto-pause when lead replies.
- **Speed-to-lead:** 60-second auto-reply target (research: 5-min response = 21× qualify chance, MIT/InsideSales).
- **No-show chain:** visit reminders T-24h, T-2h, +30min follow-up.
- **Duplicate merge:** same phone number = same lead, merged.
- **Repooling:** lead untouched 4 hours goes back to pool.
- **Morning List ranking:** overdue calls first, then hot leads, then today's visits.
- **Money maths:** CPL = Spend ÷ Leads; Cost per Visit = Spend ÷ Visits done; Cost per Booking = Spend ÷ Bookings; Burn rate = spend ÷ days. ROI verdict only shown with ≥30 leads + ≥4 weeks + real spend (no verdict on thin data).
- **EMI:** standard amortisation formula (verified: ₹40L, 8.5%, 20y → ₹34,713/month).
- **Feature toggles:** 4-layer (kill switch → plan → client toggle → release flag); OFF = feature fully absent, writes blocked, data export always open.

## 3. Features (built, live)

Customer: home, projects + filters, 7 project pages (cinematic hero, gallery carousel, amenities, location, RERA section, price & EMI card, similar projects), enquiry (DPDP consent, honeypot anti-bot), visit booking (per-project slots, double-book guard, IST), EMI calculator, favourites, compare 2–3 projects, About/FAQ/Privacy/Terms/404.
Agent: Morning List (attention count, first-deadline banner, quick actions, setup ring), CRM board (drag-drop + list view, saved views, bulk actions), client profile (18 fields + full conversation timeline), contacts, visit calendar, message queue (honest states: waiting/paused/sent only after real activation).
Owner: dashboard workspace, Lead Leak Meter, money-control portions, source/area/project charts, funnel, pipeline ring, reports (weekly Mon–Sun IST + monthly, printable), feature toggles, integrations, connect/activation center.
Platform: Lenis smooth scroll, Anime.js count-ups, phone side drawer (no bottom bar), ⌘K search palette, clickable-everything (every card/segment/row opens its detail), measured visual gate 150/150 (25 routes × 6 sizes), 1,100+ automated checks passing.

## 4. How it operates daily

- **Customer** browses projects → enquiry/visit booking → lead lands in CRM instantly (after Supabase connect; on-device until then, honestly labelled).
- **Agent** opens Morning List → calls in priority order → logs calls, books visits, moves stages. Follow-ups auto-scheduled.
- **Owner** sees attention count, money portions, weekly/monthly report; checks CPL by source; decides what to stop/scale.
- **Agency (us)** runs Super Admin, activation, support.

## 5. Mistakes we avoid (standing rules)

No fake data/numbers/reviews ever; no invented prices or RERA numbers (only verified, client-confirmed); RERA honesty (Pink Wall is agent RAJ/A/2017/147 on most projects — wording must match confirmed role); professional English in all product surfaces; real photos only (renders labelled "Artist's Impression"); no internal notes on customer surface; WhatsApp only via official Meta API; client pays ad platforms directly (pass-through, agency never holds ad money); panels login-free until Phase B — never sold as "secure"; no handover-ready claim without founder's own phone check.

## 6. Team & skills

See `docs/TEAM_SKILLS_MAP.md` — 12 departments, 43 roles (frontend, backend, UI/UX, QA, SEO, security, content, admin/owner, support...), each skill with coverage + verification evidence. Key verified tools: Astro (64k★ MIT), Supabase (Apache-2.0), Lucide icons (ISC), Chart.js (MIT), Lenis (MIT), Anime.js (MIT), Playwright WebKit for phone testing.

## 7. Pricing (proposed, pilot price pending founder decision)

Lead System ₹14,999 setup + ₹2,999/mo · Listings Website ₹24,999 + ₹1,999/mo · Full Lead OS ₹39,999 + ₹5,999/mo (care capped 3 hrs/mo written). Pilot recommendation: ₹29,999 + first month care free. Ad spend/message costs pass-through at actuals.

## 8. Honest limits / pending inputs

- Supabase keys (founder, 2-min step) — until then leads stay on-device.
- Meta Business verification + WhatsApp number (client) — until then no auto-send.
- Written price list + RERA certificates (client) — until then "Price on Request".
- Role-per-project wording confirmation (launch blocker).
- Real site photos (client) — Vrindavan/Shyam have only 2 visuals each.
- Staff login + 2FA = Phase B. Meta ad creation = App Review (weeks).
- Real-iPhone Safari not yet verified from our machine — founder phone check decides.
- Pilot price decision pending.

## 9. Folder guide

- `00-MASTER-DETAILS.md` — this file
- `01-CHATGPT-AUDIT-PROMPT.md` — paste-ready audit prompt
- `02-SCREENSHOTS-INDEX.md` — what each screenshot shows
- `screenshots/` — 27 labelled screenshots (phone 393 + laptop 1440; ZERO = empty state, SEEDED-TESTDATA = test data in test browser only, never shipped)
- `code/re-os-pilot-code.zip` — full source (website + Supabase schema + test tools; no node_modules, no secrets)
- `docs/` — production report (§1–18 build history), master blueprint, social/campaigns research (terms glossary + connect steps), team/skills map, price & RERA research, ecosystem plan, requirements, sell-ready notes, WhatsApp activation guide, domain guide
