# RE OS — Team & Skills Map (2026-12-05, founder Addenda 4 + reaffirmation)

Founder order: "In saare kaamon ke liye kaun-kaun si team aur skills required hain, experts
required hain, unko add karo team me." + reaffirmation 17:29 IST: "skills top-notch level ki
chahiye, generic kaam kuch nahi, kuch bhi miss nahi hona chahiye, sara imaandari se karo."

**QUALITY BAR (applies to every row below):** a skill counts as "in the team" only if
(1) its coverage is listed in full, (2) its source is verified — GitHub stars/licence/activity
on the real repo page, official docs, or proven-in-production evidence in this project — and
(3) where it was actually used is named (screen/file). Anything that cannot meet this bar is
marked **GAP** honestly. No generic padding.

## Team (expertise → coverage → verification → used in this round)

| # | Expertise | Covers (all sub-topics) | Source / verification | Used this round (evidence) |
|---|---|---|---|---|
| 1 | UI/UX Design | Layout grids, visual hierarchy, spacing systems, card design, navigation (sidebar/bottom-nav/profile menu), mobile recomposition (not resize), empty states, micro-interactions, accessibility (contrast AA, focus, ARIA) | Design Asset Library `~/workspace/design-asset-library/RESOURCES.md` — GitHub-verified 2026-11-29 on real repo pages: shadcn/ui 129,330★ MIT (pattern), Radix 19,632★ MIT, Tailwind 98,872★ MIT, Lucide 26,062★ ISC (main icons), Chart.js 67,832★ MIT, ECharts 67,819★ Apache-2.0, Motion 35,720★ MIT, Lottie 32,646★ MIT; fonts Playfair/Jost SIL OFL 1.1. Internal skills `ui_ux_design_system`, `ui_ux_pro_max`, `design_taste_frontend`, `website_design_craft` — proven in shipped rounds (§13 CRM premium, §14 Havenly, this round) with measured gates. Founder screenshots studied own-eye in `research-design-inspiration.md` | Project pages: cinematic hero, carousel, section rhythm, price card (`[slug].astro` + global.css). Panels: greeting/KPI/schedule (agent.astro), profile menu + setup pill + Quick Actions (App.astro), photo kanban cards (crm.astro) |
| 2 | Frontend Development | Astro static build, component structure, CSS design system, scroll-snap carousels, drag-drop board, performance budgets (CWV), deploy pipeline | Astro (64,428★ MIT, re-verified 2026-12-04 in RE OS Master Blueprint §5); Vibe Coding Master Rulebook (286 rules, founder-locked, auto-apply); Vercel deploy via `tools/deploy.mjs` (proven every round) | All changed files this round; build 23 pages; gates in `skills/re-phone-visual-audit.md` |
| 3 | RE Domain / Buyer Psychology | Plot vs villa vs investor scan order, Jaipur corridors (Tonk/Sikar/Ring/Ajmer), price/EMI psychology, RERA trust, possession/status honesty, agent-vs-promoter role wording | `research-project-page-structure.md` (2026-12-05 — GrowthSparx, Veloxis, Growth Improvers, Medium anatomy, Nummero, PropWatch, RDA Realty, TOI, Ghar.tv/PropEquity Jaipur data, all accessed 2026-12-05); `research-hero-presentation.md` (99acres/Magicbricks/SquareYards, Mahindra, Sobha, Sattva, Emaar, Toll Brothers); `pinkwall/PRICE_AND_RERA_RESEARCH.md` (multi-source prices, RERA certs); `RE_OS_MASTER_BLUEPRINT.md` §11–§12 | Section order + wording on all 7 project pages; price card placement; RERA section on every project; skill note `skills/re-project-page-wording.md` |
| 4 | Content & Wording | Headlines, CTA copy, trust lines, eyebrow labels, error/empty-state copy, no-jargon rule, English-professional rule | Wording bank in `research-project-page-structure.md`; founder rules in AGENTS.md (ENGLISH-PROFESSIONAL, terminology rule); banned-words list in skill note | "Get Price on WhatsApp", eyebrows, RERA lines, setup pill text, greeting summaries; "L8" jargon removed from Agent screen |
| 5 | Visual / Photo Direction | Hero selection + crop, gallery order, render/photo/layout labelling, caption specificity, aspect ratios, image weight (≤92KB deploy limit) | `pinkwall/brand/VISUAL_LANGUAGE.md`; hero science in `research-hero-presentation.md`; vault `pinkwall/vault/` (112 files hash-verified, 3 real photos identified); skill note `skills/re-photo-direction.md` | Hero 1024w srcset, carousel + layout card, amenity-specific icons (keyword map, 30 icons — not generic stars), photo-count chips |
| 6 | QA + Phone Visual Auditor | Measured visual gate (6 sizes), tap targets, Safari fold, overflow, wrap, duplication; functional flows; buttons audit; gallery checks; Lighthouse | Playwright WebKit (Safari engine) tools in `tools/` — proven: gate 138/138, flow 80/80, phone 22/22 in prior rounds; runbook `skills/re-phone-visual-audit.md` | Full gate run this round (results in PRODUCTION_REPORT §15) |
| 7 | Guardian Checker | Independent verification (builder ≠ checker), own-eye screenshots, veto on unverified "done", honesty greps | Standing founder rule (AGENTS.md); fresh-eyes checks in §11/§14 rounds caught real bugs (slug-vs-name count, hero-only fix) | Before/after screenshots own-eye this round; honesty greps (OOOO/RAJ-A/fake-sent = 0) |
| 8 | Devil's Advocate | Adversarial tests: rapid drags, corrupt storage, XSS payloads, double-submit, edge dates, fake-claim hunt | §14 devil suite 10/10; XSS fix history (§12 FLAWS_AUDIT Critical, fixed + regression tests) | Carousel scroll/counter checks added to `check-projects.mjs`; setup-pill dead-link caught by buttons audit + fixed |
| 9 | Backend / Data | Supabase schema + RLS, append-only sync, price table, Phase B staff auth, isolation test | `supabase/schema.sql` + `test-supabase-mock.mjs` 30/30 (mock-proven); Supabase ~115,786★ Apache-2.0 (Blueprint §5, 2026-12-04) | No backend change this round; price card reads existing `data-price-slug` system |
| 10 | Security (defensive) | XSS escaping, CSP headers, honeypot, secret-key rejection, DPDP consent | BugHunter skills `~/workspace/custom-skills/bughunter-*` (elementalsouls/Claude-BugHunter 29,698★ MIT, verified 2026-11-30, text-only, own products only); CSP + honeypot live since §9 | No new surface this round; escaping preserved in all new templates (`escapeHtml`) |

## GAPS (honest — skill/resource not yet top-notch-verified or missing)
| Gap | Severity | Who closes it |
|---|---|---|
| Real site photos (Vrindavan/Shyam 2 visuals each; Vedic all renders) | HIGH | Client (Pinkwall) — founder shoot or client photos |
| Written price list + RERA certs (Shyam status, Ganesh phase, Maharaja identity) | HIGH (launch blocker) | Client |
| Role-per-project wording (agent vs promoter) | HIGH (launch blocker) | Client confirmation |
| Supabase keys (enquiries reach every device) | HIGH | Founder (2-min step, guide ready) |
| WhatsApp Meta activation (real auto-send) | HIGH | Client Meta verification (OTP on their phone) |
| Phase B staff login + 2FA (panels are view-switch only) | MEDIUM | Muse build after Supabase keys |
| Turnstile on public forms | MEDIUM | Muse at backend-live (planned, Rulebook 2026-12-05B) |
| Logo original vector (SVG/AI) | LOW | Client (auto-traced version in use) |
| Founder real-iPhone check (Safari toolbar, wa.me, date picker) | MEDIUM | Founder (checklist given 2026-12-05) |

## How each expertise shows up in a round (visible proof required)
- **Designer pass:** before/after screenshots own-eye checked; spacing/tap/fold measured (gate).
- **Wording pass:** every new string vs wording bank + no-jargon + honesty rules.
- **Domain pass:** section order/placement justified from research, not taste.
- **Photo pass:** every image labelled correctly (photo / Artist's Impression / Layout Plan).
- **QA pass:** full suites green + WebKit gate 138/138 + Lighthouse spot-check.
- **Guardian/Devil pass:** independent check or adversarial list in the report.

## Skill notes (reusable, in `skills/`)
- `re-panel-ux-patterns.md` — Havenly/RealtyFlow/Homely patterns → RE OS components.
- `re-project-page-wording.md` — project-page section order + wording bank + banned words.
- `re-phone-visual-audit.md` — Phone Visual Auditor runbook.
- `re-photo-direction.md` — hero/gallery photo rules.
