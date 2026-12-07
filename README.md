# Pink Wall Group — RE OS Project Pack

**Start here → [00_AIM_GOAL_AND_OPERATIONS.md](00_AIM_GOAL_AND_OPERATIONS.md)** — aim, goal, how it is built, how it operates, roadmap.

A complete Real Estate Operating System (RE OS) for **Pink Wall Group, Jaipur** — customer website + lead CRM + owner money-control dashboard + integrations, in one software. Built by Craft N Build.

- **Live site:** https://re-os-pilot.vercel.app
- **Build in this pack:** RE OS Pilot, deployment `dpl_9RQBqTWjDbcVbWj5sL19YZRqKML2` (7 Dec 2026)
- **Audit prompt for ChatGPT:** [CHATGPT-AUDIT-PROMPT.md](CHATGPT-AUDIT-PROMPT.md) — paste-ready

> **How to read the screenshots:** `ZERO` = honest empty state (the live site looks like this today, no data yet). `SEEDED-TESTDATA` = test data in a test browser only, to show how the screen looks with data — **never real client data**. Screenshots are stored as `.svg` files with the original PNG embedded (GitHub connector pushes text files; the image inside is the exact screenshot). Original PNGs are in the Google Drive pack.

---

## Screenshot gallery

### Customer website (public)

**01 — Project page (Maharaja Themed Mansion), phone top:** cinematic hero, real villa photo, fact chips
![01 Project page Maharaja phone top](screenshots/01-customer-project-maharaja-phone-393-top.svg)

**02 — Same project page, phone full scroll:** price & EMI card, gallery, amenities, location, RERA, enquiry, similar projects
![02 Project page Maharaja phone full](screenshots/02-customer-project-maharaja-phone-393-full.svg)

**03 — Same project page, laptop**
![03 Project page Maharaja laptop](screenshots/03-customer-project-maharaja-laptop-1440.svg)

**04 — Project page (Swarn Nagari Vistar), phone:** 3D render labelled "Artist's Impression", RERA RAJ/P/2026/4939
![04 Project page Swarn phone](screenshots/04-customer-project-swarn-phone-393.svg)

**05 — Projects list, phone:** cards with favourite heart + compare select, sticky WhatsApp/Book bar
![05 Projects list phone](screenshots/05-customer-projects-list-phone-393.svg)

**06 — Home page, phone:** hero with real villa photo, featured projects
![06 Home phone](screenshots/06-customer-home-phone-393.svg)

**07 — EMI calculator, phone**
![07 EMI calculator phone](screenshots/07-customer-emi-calculator-phone-393.svg)

**08 — Book a Visit form, phone**
![08 Book visit phone](screenshots/08-customer-book-visit-phone-393.svg)

### Agent panel (internal)

**09 — Morning List ZERO, phone:** hero card with setup ring 0/2, quick actions, first-enquiry guide
![09 Morning List zero phone](screenshots/09-agent-morning-list-ZERO-phone-393.svg)

**10 — Morning List with test data, phone:** attention count, deadline banner, KPI cards, today's schedule
![10 Morning List seeded phone](screenshots/10-agent-morning-list-SEEDED-TESTDATA-phone-393.svg)

**11 — Morning List with test data, laptop:** workspace grid
![11 Morning List seeded laptop](screenshots/11-agent-morning-list-SEEDED-TESTDATA-laptop-1440.svg)

**26 — Phone side menu open** (drawer replaces bottom bar)
![26 Phone side menu](screenshots/26-phone-side-menu-open-393.svg)

### Owner / Admin panel (internal)

**12 — Owner dashboard ZERO, phone**
![12 Owner dashboard zero phone](screenshots/12-owner-dashboard-ZERO-phone-393.svg)

**13 — Owner dashboard with test data, laptop:** KPI strip, charts, funnel, projects strip
![13 Owner dashboard seeded laptop](screenshots/13-owner-dashboard-SEEDED-TESTDATA-laptop-1440.svg)

**14 — Money-Control with test data, laptop:** spend portions, burn rate, CPL, cost per visit/booking, ROI by source
![14 Money control seeded laptop](screenshots/14-owner-money-control-SEEDED-TESTDATA-laptop-1440.svg)

**15 — Money-Control with test data, phone**
![15 Money control seeded phone](screenshots/15-owner-money-control-SEEDED-TESTDATA-phone-393.svg)

**27 — CRM lead board with test data, laptop:** drag-and-drop pipeline, photo cards, saved views
![27 CRM board seeded laptop](screenshots/27-crm-board-SEEDED-TESTDATA-laptop-1440.svg)

### Contacts & client profile

**16 — Contacts with test data, laptop:** leads/clients/agents with status pills
![16 Contacts seeded laptop](screenshots/16-contacts-SEEDED-TESTDATA-laptop-1440.svg)

**17 — Contacts ZERO, phone**
![17 Contacts zero phone](screenshots/17-contacts-ZERO-phone-393.svg)

**18 — Client profile with test data, phone:** full details + actions
![18 Client profile seeded phone](screenshots/18-client-profile-SEEDED-TESTDATA-phone-393.svg)

**19 — Client profile with test data, laptop:** details + conversation timeline
![19 Client profile seeded laptop](screenshots/19-client-profile-SEEDED-TESTDATA-laptop-1440.svg)

### Visits, integrations, reports

**20 — Visits calendar with test data, laptop**
![20 Visits calendar seeded laptop](screenshots/20-visits-calendar-SEEDED-TESTDATA-laptop-1440.svg)

**21 — Visits calendar ZERO, phone**
![21 Visits calendar zero phone](screenshots/21-visits-calendar-ZERO-phone-393.svg)

**22 — Integrations ZERO, laptop:** 13 connect cards (Database, WhatsApp, Meta, Instagram, portals...)
![22 Integrations zero laptop](screenshots/22-integrations-ZERO-laptop-1440.svg)

**23 — Integrations ZERO, phone**
![23 Integrations zero phone](screenshots/23-integrations-ZERO-phone-393.svg)

**24 — Weekly report ZERO, laptop**
![24 Weekly report zero laptop](screenshots/24-reports-weekly-ZERO-laptop-1440.svg)

**25 — Monthly report with test data, laptop**
![25 Monthly report seeded laptop](screenshots/25-reports-monthly-SEEDED-TESTDATA-laptop-1440.svg)

Full captions: [screenshots/SCREENSHOTS-INDEX.md](screenshots/SCREENSHOTS-INDEX.md)

---

## What's in this repo

| Path | What |
|---|---|
| [00_AIM_GOAL_AND_OPERATIONS.md](00_AIM_GOAL_AND_OPERATIONS.md) | Aim, goal, how it is built, daily operation, roadmap, pricing |
| [CHATGPT-AUDIT-PROMPT.md](CHATGPT-AUDIT-PROMPT.md) | Paste-ready prompt for a full ChatGPT audit |
| [docs/00-MASTER-DETAILS.md](docs/00-MASTER-DETAILS.md) | Master details: logic/algorithms, features, mistakes avoided, honest limits |
| [docs/RE_OS_MASTER_BLUEPRINT.md](docs/RE_OS_MASTER_BLUEPRINT.md) | Product blueprint: modules, screens, logic register, phases |
| [docs/PRODUCTION_REPORT.md](docs/PRODUCTION_REPORT.md) | Build history §1–18 with test evidence per round |
| [docs/research-social-campaigns.md](docs/research-social-campaigns.md) | Integrations + campaigns research: terms glossary, connect steps, money metrics |
| [docs/TEAM_SKILLS_MAP.md](docs/TEAM_SKILLS_MAP.md) | Team structure + skills with verification evidence |
| [docs/PRICE_AND_RERA_RESEARCH.md](docs/PRICE_AND_RERA_RESEARCH.md) | Price + RERA research with sources (what is verified, what is not) |
| [docs/ECOSYSTEM_PLAN.md](docs/ECOSYSTEM_PLAN.md) | Ecosystem plan: parts, phases, prices |
| [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) | What is needed from the client for production |
| [docs/SELL_READY.md](docs/SELL_READY.md) | Demo script, pitch lines, objection answers |
| [docs/WHATSAPP_ACTIVATION.md](docs/WHATSAPP_ACTIVATION.md) | WhatsApp official-API activation guide + per-message costs |
| [docs/DOMAIN_GUIDE.md](docs/DOMAIN_GUIDE.md) | Own-domain setup guide |
| [code/](code/) | Full source as real files: `code/website/` (Astro), `code/supabase/schema.sql`, `code/tools/` (tests) |
| [screenshots/](screenshots/) | 27 labelled screenshots (phone 393 + laptop 1440) + index |

## Honesty notes

- No fake data anywhere: seeded screenshots are test-browser only and labelled in the filename.
- No invented prices or RERA numbers — "Price on Request" until the client confirms in writing.
- Integrations show "Setup pending" until truly connected; WhatsApp uses the official Meta API only.
- Panels have no staff login yet (Phase B) — disclosed, never sold as "secure".
- This repo is **public temporarily** so ChatGPT can audit it; it will be made private after the audit.
