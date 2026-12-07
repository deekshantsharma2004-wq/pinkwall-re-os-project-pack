# RE OS — MASTER BLUEPRINT (All-in-One Real Estate Software)

**Date:** 4 Dec 2026 · **Status:** PLAN/BLUEPRINT stage — build abhi shuru NAHI. Founder approve karega, phir build.
**Kiske liye:** Deekshant (founder) — simple Hinglish me, har technical shabd bracket me samjhaya gaya hai.
**Badi company wala tareeka:** Ye file Dental OS Master File (`~/workspace/dental-os-product/MASTER_FILE_DENTAL_OS_2026-12-03.md`) ke structure par bani hai — pehle poora naksha, phir team, phir quality gates, phir build. Badi companies aise hi banati hain: pehle blueprint, phir department-wise kaam, har cheez ka checker alag.
**Sources:** FULL_LEAD_OS_DECONSTRUCTION.md · EARNING_MAP.md · GLOBAL_RE_MONEY_MODELS.md · OUT_OF_BOX_FEATURES.md · DEV_SERVICES_MAP.md · COMPETITOR_TEARDOWN_DEV.md · pinkwall/SELL_READY.md (§4 + §4.5) — sab isi folder me, har number wahan sourced hai. Tools ke stars/licence **4 Dec 2026 ko GitHub real pages se dobara verify** kiye gaye (§2.1). Jo verify nahi hua = **UNVERIFIED** + verify-step saath me.

---

## 0. EK LINE ME — Ye blueprint kya hai

Ek hi software (ek login) jisme real-estate builder/broker ki **website + listings + CRM (customer list wala system) + WhatsApp + visit booking + agent panel + owner panel + reports** sab jude hue hain — taaki enquiry aate hi 60 second me reply jaye, koi lead mare nahi, aur malik ko har hafte dikhe kitna paisa kahan phansa hai.

---

## 1. PRODUCT — Ek page me poora product

### 1.1 Kya hai, kiske liye

- **Kya hai:** Real Estate ke liye "Lead OS" — enquiry se deal tak ka poora chalne wala system. Machine yaad rakhti hai, insaan bechta hai.
- **Kiske liye (primary):** 3+ agent wali brokerage aur chhote-mid builders (Jaipur pehle, phir India, phir Dubai remote service).
- **Kiske liye NAHI (imaandari):** 1–2 agent wale dealer ke liye sasta SaaS (WAFI ₹24,990/yr) humse sasta hai — unhe "Lead System lite" (₹14,999 + ₹2,999/mo) ya free WhatsApp Business app + sheet. 50+ agent + CP network + ERP chahiye to Sell.do/Farvision ki jagah hai — hum basic version de sakte hain, poora builder ERP hamara kaam nahi (DEV_SERVICES_MAP §7C).

### 1.2 Problem → Module mapping (har dard ka ilaaj kaunsa hissa hai)

Research se nikli 10 problems (EARNING_MAP P-series + FULL_LEAD_OS §0 — sab sourced wahan):

| # | Problem (data ke saath) | Ilaaj wala module | Kaise theek hoga |
|---|---|---|---|
| P1 | **58% enquiry par kabhi baat hi nahi hoti** (ClosingFox, 34,148 enquiries, 14 brokerages); pehla call avg ~158 ghante baad | **M2 60-Sec Reply + M3 CRM Pipeline + M4 Call Task** | Enquiry aate hi auto WhatsApp reply + agent ko call task; dashboard me "call hua ya nahi" dikhta hai |
| P2 | **Reply late** — 10 min me contact = ~22% visit rate, 1 ghante baad ~7%, same-day miss = <3% | **M2 Speed-to-Lead** | 60 second me pehla message; 20 min me human call ka rule; response-time naapa jata hai (Scoreboard) |
| P3 | **Site visit no-show 30–50%** (ClosingFox benchmarks) | **M5 Visit Booking + M6 Reminders** | Booking link + map pin; T-24h/T-2h reminder; no-show par auto re-book message. (Reminder se no-show 40–50% kam = **AGENCY CLAIM**, Realatic — pitch me aise hi bolna) |
| P4 | **Pata nahi lead kahan se aayi** — website/portal/WhatsApp/walk-in sab bikhra | **M1 Lead Capture + Source Tag** | Har lead par source tag lazmi; report: kaunsi reel/ad se kitni enquiry, kitni visit |
| P5 | **Property dikhane ka system nahi** — photos/price/availability WhatsApp par idhar-udhar, purani listing stale | **M0 Website + Listings (CMS)** | Ek jagah saari properties, price + RERA + map ke saath; client khud listing badal sakta hai |
| P6 | **Garam lead kaun hai pata nahi** — kisne villa 4 baar dekha, koi nahi jaanta | **M9 Behaviour + Listing View Alert + Hot/Warm/Cold score** | "Rakesh ne villa 4 baar dekha, abhi call karo" alert; score se pehle garam ko call |
| P7 | **Purani (dead) leads padi hain** — dobara jagana nahi hota, jabki wahi sabse sasti deal hai | **M7 7-Touch Drip + Dead-Lead Revival** | 30 din me 7 halke messages; purani list import + revival campaign |
| P8 | **Google par pehchan kamzor** — reviews nahi, profile adhoora | **M11 Review Engine + GBP care** | Deal ke baad auto review maangna; bura review aaye to pehle malik ko khabar |
| P9 | **Mahine ke aakhir me report nahi** — kitni leads, kitni visits, paisa kahan gaya, andaza chalta hai | **M10 Dashboard + Lead Leak Meter + Monthly Report** | Roz dashboard; har hafte ek number "₹X phansa hai"; mahine ki 1-page report (cost per visit) |
| P10 | **Agent gaya to customer gaya** — chats agent ke personal phone me band | **M8 Shared WhatsApp Inbox** | Ek company number, ek screen, saari chats company ke paas; agent chhode to login band, data ruka |

### 1.3 Ek lead ki poori yatra (enquiry → deal) — simple steps

Raat 10:40 baje Rakesh reel dekhta hai, website form bharta hai. Phir:

| Step | Kya hota hai | Kitni der me | Kaun |
|---|---|---|---|
| 1 | Lead CRM me banti hai — naam, phone, budget, source tag ("Reel: Mansarovar 3BHK") | Turant | System (auto) |
| 2 | Rakesh ko WhatsApp: jaankari + brochure + "visit ke liye time chunein?" | 60 sec ke andar | System (auto) |
| 3 | Agent ko task: "Rakesh ko call karo — budget ₹60L" | Turant | System (auto) |
| 4 | Agent call karke "Qualified" stage + note | 20 min ke andar (rule) | Agent (insaan) |
| 5 | Rakesh booking link se Sunday 11 baje chunta hai; map pin ke saath confirmation | Jab wo chune | System + customer |
| 6 | Reminders: T-24h + T-2h | Time par | System (auto) |
| 7 | Visit hoti hai; agent "Visit Done" + note | Usi din | Agent |
| 8 | No-show ho to auto message: "Kal ka time chalega?" | Usi din shaam | System (auto) |
| 9 | Visit ke baad follow-up: Day 2 payment plan, Day 4 dusra option, Day 7 last units | Din gin ke | System + agent call |
| 10 | Deal pakki → "Booked"; malik ko dikhta hai ye booking kaunsi reel se aayi | — | Agent + system |
| 11 | Deal ke baad: Google review maangna + "dost ko bhi batao" | 2–3 din baad | System (auto) |
| 12 | Jo abhi nahi kharid raha: 30-din drip, phir 90 din halka touch; nayi matching property aaye to khabar | Mahino tak | System (auto) |

**Sachchai wali boundary (client ko pehle din likhit me):** System call nahi karta. Agent call na kare to system sirf reminder bhejta rahega — deal nahi hogi. Isiliye dashboard me "call hua ya nahi" dikhta hai.

### 1.4 Product ke 3 roop (packages — DEV_SERVICES_MAP se, founder-approved pricing nahi, proposal hai)

| Package | Kya milega | Daam (proposal) | Kiske liye |
|---|---|---|---|
| **Lead System** | Krayin CRM + pipeline + webform + visit booking/reminders + Excel import + training | ₹14,999 setup + ₹2,999/mo | 1–3 agent dealer |
| **Listings Website** | Astro website + CMS listings + WhatsApp per listing + EMI calculator + analytics | ₹24,999 + ₹1,999/mo | Jiski apni website nahi / purani hai |
| **Full Lead OS** | Lead System + WhatsApp automation (60s reply, drip, shared inbox) + dashboard/report | ₹39,999 + ₹5,999/mo | 3+ agent brokerage / builder |

Saath me content: Sample reel FREE · Shoot + premium edit ₹9,999/reel · Monthly 8 reels ₹25,000/mo · Full social handling ₹35,000/mo. (**Caveat:** editor ki asal cost abhi UNVERIFIED — koi test edit nahi hua; reels par margin ka daava mat karo — SELL_READY §2c.)

---

## 2. MODULES — Har hissa detail me

### 2.1 Tools — 4 Dec 2026 ko GitHub real pages se fresh verify

| Tool | Repo | Stars (4 Dec 2026) | Licence | Kaam | Verdict |
|---|---|---|---|---|---|
| **Krayin CRM** | krayin/laravel-crm | **24,249★** (last commit 30 Nov 2026, active) | **MIT** (sabse saaf free licence) | CRM — system ka dil | ✅ KEEP |
| **Chatwoot** | chatwoot/chatwoot | **~37,700★** (Oct 2026 repo figures; official site "37k+") | **MIT core**; `enterprise/` folder alag commercial licence (paid) — use nahi karenge | Shared WhatsApp inbox | ✅ KEEP (core only) |
| **Cal.diy** | calcom/cal.diy | **50,555★** | **MIT** — par README khud kehta hai: *"strictly recommended for personal, non-production use"*; Cal.com Apr 2026 me closed-source ho gaya | Visit booking | ⚠️ KEEP-WITH-RISK (pilot OK, client ko bata kar; backup ready) |
| **Astro** | withastro/astro | **64,428★** | **MIT** (GitHub NOASSERTION dikhata hai kyunki LICENSE me extra MIT notices bundled hain; asal licence MIT). Note: Cloudflare ne Jan 2026 me Astro company acquire ki — MIT rehta hai, kahin bhi deploy hota hai | Website | ✅ KEEP |
| **Payload** | payloadcms/payload | **46,106★** (active, last commit 3 Dec 2026) | **MIT** | Website CMS (client khud listing badle) | ✅ KEEP |
| **Umami** | umami-software/umami | **40,495★** | **MIT** | Website analytics (kaunsi listing kitni dekhi) | ✅ KEEP |
| **n8n** | n8n-io/n8n | **~213,000★** | **Sustainable Use License (fair-code, OSI open-source NAHI)** — apne internal kaam + client ke instance par consulting allowed; n8n ko hosted service bana kar bechna allowed NAHI | Automation glue (peeche se jodne wala) | ✅ KEEP (internal/consulting model only) |
| **listmonk** | knadh/listmonk | **24,538★** | **AGPL-3.0** — bina badle, ek client ke server par chalana theek; badal kar service banana = code public karna padega | Email drip (optional) | ✅ KEEP (unmodified, single-client) |
| **Supabase** | supabase/supabase | **~115,786★** | **Apache-2.0** (self-host bhi hota hai) | Phase 2/3 platform database + sync pattern (Shivaaye-proven) | ✅ KEEP (pattern; pricing §7) |
| **faster-whisper** | SYSTRAN/faster-whisper | 27,087★ (28 Nov 2026 verify, OUT_OF_BOX_FEATURES) | MIT | Voice-note → text (agent ki awaaz ko note banana) | ✅ KEEP (hamare VM par pehle se chalta hai) |
| **changedetection.io** | dgtlmoon/changedetection.io | 36,109★ (28 Nov 2026 verify) | Apache-2.0 | Competitor price watch (hamara internal tool) | ✅ KEEP (internal) |

**Licence ke jaal (yaad rakho):** AGPL wale tool (listmonk, Twenty, Formbricks, HeyForm) badal ke service bana kar bechna = code public karna padega. Chatwoot ka `enterprise/` folder paid hai. n8n fair-code hai. **Standard stack MIT/Apache walo par rahega** (Krayin/Chatwoot-core/Astro/Payload/Umami/Supabase); AGPL sirf bina-badle, ek client ke server par; n8n kabhi client-facing product nahi.

**Krayin note (naya, 4 Dec search se):** Krayin ka paid multi-tenant SaaS module ~$1,799 one-time dikhta hai (vendor pricing, Sep 2026 — ek source). Phase 3 me apna `client_id`+RLS wala raasta vs ye module — build time par compare hoga. **UNVERIFIED** (vendor page khud check karna hoga).

### 2.2 Har module — kya karega, kaun use karega, example, toggle

Har module par **ON/OFF toggle per client** lagega (package ke hisaab se — §4.3). OFF = feature chhupa + data surakshit + link kabhi 404 nahi (dostana page).

| # | Module | Kya karega | Kaun use karega | Use-case example | Tool | Phase |
|---|---|---|---|---|---|---|
| M0 | **Website + Listings** | Saari properties ek jagah: photo, price, RERA no., map, "Price on Request" jab price confirm na ho; per-listing WhatsApp button; EMI + Stamp Duty calculator | Customer (dekhega), Owner/Staff (listing badlega CMS se) | Customer villa page par EMI nikaalta hai, WhatsApp dabata hai → lead ban jaati hai | Astro + Payload + Umami | 1 |
| M1 | **Lead Capture** | Website form / Meta lead form / GBP — jahan se enquiry aaye, CRM me entry + source tag | System (auto) | Reel se aayi enquiry par tag: "Reel-Mansarovar-3BHK" | Krayin webform + REST API | 1 |
| M2 | **60-Second WhatsApp Reply** | Enquiry aate hi auto-message: jaankari + brochure + visit ka sawaal | System → Customer | Raat 11 baje enquiry, 11:01 par jawab — customer dusre dealer ke paas nahi gaya | Meta WhatsApp Cloud API (official) + Chatwoot | 1 (API version; free-app version pehle) |
| M3 | **CRM Pipeline** | Lead cards stage-wise: New → Contacted → Qualified → Visit Booked → Visit Done → Booked → Lost | Agent (card badhayega), Owner (ek nazar me dekhega) | Malik dekhta hai 12 leads "Visit Booked" par atki hain | Krayin | 1 |
| M4 | **Call Task + Assignment** | Nayi lead par sahi agent ko task; round-robin ya locality-wise; purani lead dobara aaye to usi agent ko | Agent | "Rakesh ko 20 min me call karo" — call hua ya nahi system me dikhta hai | Krayin activities | 1 |
| M5 | **Visit Booking** | Customer khud date/time chunta hai; confirmation me map pin + landmark | Customer + Agent | Sunday 11 baje book, Saturday shaam reminder | Cal.diy ⚠️ (risk §8) | 1 |
| M6 | **Reminders + No-show Rescue** | T-24h/T-2h reminder; no-show par auto re-book message | System → Customer | Visit miss hui, shaam ko "kal ka time rakhein?" gaya | WhatsApp templates | 1 |
| M7 | **7-Touch Drip + Dead-Lead Revival** | 30 din me 7 messages (brochure→price→locality→testimonial→EMI→visit→check); purani list ko jagana | System | 6 mahine purani 500 leads me se 25–75 wapas jaagi (OUT_OF_BOX estimate — pilot me naapna hai) | WhatsApp templates + n8n glue + listmonk (email) | 1 (drip) / 2 (revival scale) |
| M8 | **Shared WhatsApp Inbox** | Saare agents ek number, ek screen; kaunsi chat kisne ki — sab dikhta hai | Agent team | Agent naukri chhode, chats company ke paas rahi | Chatwoot (MIT core) | 1 |
| M9 | **Behaviour + Alerts** | Listing views ginna; "4 baar dekha" alert; Hot/Warm/Cold score (budget 25 + urgency 20 + baat hui 20 + source 20 + reply 15; 70+ HOT) | Owner/Agent | Subah alert: "Rakesh garam hai, pehle use call karo" | Umami + Krayin tags + hamari rule-logic | 2 (score Phase 1, view-alert Phase 2) |
| M10 | **Dashboard + Leak Meter + Report** | Roz: enquiries, garam leads, visits, call-na-hui list. Har hafte Leak Meter: "₹X phansa hai" (bina-call leads + no-show + bina-follow-up purani). Mahine ki 1-page report: cost per visit | Owner | Monday subah owner ko ek number — system kaam kar raha hai ya nahi, saboot ke saath | Krayin dashboard + hamari report (custom dashboard baad me) | 1 (basic) / 2 (Leak Meter) |
| M11 | **Review Engine + GBP** | Deal ke baad review maangna; bura review pehle malik ko; GBP profile care | System + Owner | Khush customer ka 5-star Google par gaya — free leads | WhatsApp template + GBP manager access | 1 |
| M12 | **Morning Guide** | Roz subah agent ko WhatsApp: "Aaj pehle in 3 ko call karo" | Agent | Agent ko sochna nahi padta kisse shuru kare | n8n + WhatsApp | 2 |
| M13 | **Voice-Note → Note** | Agent WhatsApp voice note bheje → text ban ke lead me likh jaye (audio bhi saath rahe — Hindi ASR galti kar sakta hai) | Agent | "Rakesh ko 3BHK pasand aaya, budget 55 tak" — type kiye bina note ban gaya | faster-whisper (MIT) | 2 (pilot test) |
| M14 | **Inventory Matching** | Nayi property aaye to match karti purani leads ko auto khabar | System | Nayi 2BHK listing par 40 purani leads ko message gaya | Krayin + n8n | 2–3 |
| M15 | **CP (Channel Partner) Module** | Dusre chhote dealers ko property dikhana, unki lead + commission track | Builder + CP dealers | Builder ka CP network ek screen par | Krayin config (basic) | 3 (builder aaye tab) |
| M16 | **Portal Lead Parser** | 99acres/Magicbricks ki lead-email padh ke CRM me daalna | System | Portal lead bhi pipeline me aa gayi | Hamara internal code (email parser) — **best-effort, guarantee nahi** | 3 |
| M17 | **Super Admin (hum)** | Saare clients ek screen: clients list, paisa board (MRR), connect status, support-enter (audit ke saath), pause-not-delete | Hum (agency) | Dusra client aate hi "sab ek jagah" ki zaroorat | Hamara code (Supabase pattern) | 2 (basic) / 3 (poora) |
| M18 | **Social/Reels Calendar** | Reel/post ka calendar, RERA number har creative par lazmi | Agency + Owner | Mahine ka content plan ek jagah | Hamara code / Postiz (AGPL, internal — 28 Nov verify ~42,500★) | 3 |
| M19 | **Backup + Export** | Roz backup; client kabhi bhi poora data CSV me le sakta hai — free, likhit me | Owner | "Data aapka hai" wala vaada yahin se banta hai | Server backup + Krayin export | 1 |

**Jo module kabhi nahi banega (NEVER list):** AI voice calling / AI se lead qualify karna (galat jawab = galat vaada), guaranteed leads ka daava, fake reviews, per-lead fee wala model hamari taraf se, AI photo ko asli batana, unofficial WhatsApp (number ban), payment/token money hum lena (RBI niyam — client ka apna Razorpay link chalega), mobile app (alag business), apna CRM scratch se banana (Krayin hai), apna WhatsApp gateway, builder ERP (Farvision ki jagah).

---

## 3. BIG-COMPANY TEAM STRUCTURE — Kaun kya karega

**Badi company ka matlab:** har kaam ka ek malik (owner), har malik ke paas proper skill, aur **builder ≠ checker** (jo banaye wo khud pass nahi bolega). Neeche 12 departments hain. Har role **Intermediate ya Advanced** level ka hai — beginner koi nahi. Ye roles abhi **AI agents (Muse subagents)** nibhayenge; founder sirf permission gates par aayega (account connect, OTP, paisa, final haan).

**Ginti (honest):** 12 departments · **43 roles** (neeche gin sakte ho) · har role ke saath skills list.

### 3.1 Departments aur roles

#### D1. PRODUCT (kya banega, kis order me)
| Role | Level | Kaam | Skills chahiye |
|---|---|---|---|
| Product Manager | Advanced | Kya banega, kis order me; Product Lock (kiske liye, dard, price, pehle 10 client kahan se, kill rule) | `dentalos-product-management` pattern (RE version banana hai), FULL_LEAD_OS deconstruction |
| Business Analyst | Advanced | Requirements saaf karna + ulta case (why-not) har feature par | `verified_research_before_build`, `competitor_research` |
| Product Ops / Project Manager | Intermediate | Kaam ka kram, blocker hatana, phase gates ki list | `round_closure`, `reporting_ops` |

#### D2. DESIGN (screen + flow + ek design language)
| Role | Level | Kaam | Skills |
|---|---|---|---|
| UX Designer | Advanced | Flow (lead ki yatra screen par), ≤3-tap rule | `ui_ux_design_system`, `ui_ux_pro_max`, `aangan_ux_research` pattern |
| Visual / UI Designer | Advanced | Ek design language (tokens, cards, buttons) — generic/AI-look kabhi nahi | `website_design_craft`, `design_taste_frontend`, `design_taste_extraction` |
| UX Writer + Localization | Intermediate | Shabd: customer ko Hinglish, agent ko Hindi guide; Hindi/English parity | `brand_voice_lint` pattern, `humanizer_writing` |

#### D3. FRONTEND (jo screen par dikhta hai)
| Role | Level | Kaam | Skills |
|---|---|---|---|
| Frontend Engineer | Advanced | Astro website, listings, calculators, CRM screens ka front | `frontend_craft`, `frontend_best_stack_2026`, `ponytail_coding` |
| PWA / Mobile Engineer | Intermediate | Phone-browser experience (app nahi — PWA soch), sticky CTA, tap targets ≥44px | `frontend_craft`, `ecommerce_uiux` |

#### D4. BACKEND (software ka dimaag)
| Role | Level | Kaam | Skills |
|---|---|---|---|
| Tech Lead / Architect | Advanced | Technology ka faisla pehle (stack, tenant model, toggle design) | `backend_best_stack_saas`, `dentalos-backend-api-toggles` pattern |
| Backend + API Engineer | Advanced | Krayin config/custom, REST API, webhooks, n8n workflows | `backend_best_stack_saas`, `ponytail_coding` |
| Database Engineer | Advanced (**Expert-mandatory**) | Data ki neev: schema, `client_id`, RLS, backup/restore | `dentalos-database-multitenant-data` pattern |
| Toggle / Flag Engineer | Intermediate | Switch-board ka malik: `featureOn()` ek hi sawaal, audit log | `dentalos-backend-api-toggles` pattern |
| Integrations Engineer | Intermediate | WhatsApp API, Meta lead forms, calendar, portal parser | `dentalos-channels-intro-only` pattern (intro-only seekh) |

#### D5. QA + GUARDIAN (galti pakadne ki machine — builder ≠ checker)
| Role | Level | Kaam | Skills |
|---|---|---|---|
| QA Engineer + Test Automation | Advanced | Har feature ki checklist + toggle test matrix (ON/OFF/data-safe) + flow tests | `dentalos-qa-toggle-user-test` pattern, `service_booking_audit`, `re_qa_gate` |
| **Guardian Agent** | Advanced (**veto power**) | Har "done" daave ko evidence se verify — tests dobara, screenshots khud dekhkar; bina proof NO-SHIP veto | `dentalos-independent-audit-guardian`, `deliverable_quality_gate`, `website_quality_gate_all_departments` |
| **Devil's Advocate** | Advanced | Kaam par hamla: todne ki koshish, post-launch error possibilities, edge cases | `bughunter-redteam-mindset`, `impeccable_audit` |
| Independent Auditor | Advanced (**Expert-mandatory**) | Builder se alag hokar poora check; REJECT power | `dentalos-independent-audit-guardian`, `web_quality_audit` |
| Mistake Registry Keeper | Intermediate | Galtiyon ki kitaab ka malik — har galti/near-miss likhit, system fix lazmi | `dentalos-independent-audit-guardian` pattern |

#### D6. DEVOPS (live karna, rollback taiyaar)
| Role | Level | Kaam | Skills |
|---|---|---|---|
| DevOps Engineer | Advanced | Server setup, deploy (single-deployer rule — deploy sirf ek hi karega), rollback plan har deploy ke saath | `dentalos-devops-sre-platform` pattern, `dentalos-release-canary-rollback` pattern |
| SRE / Monitoring Owner | Intermediate | Uptime monitor, backup-check, system health board | `dentalos-devops-sre-platform` pattern |
| Release Manager | Intermediate | Release checklist ka malik; sterile deploy (launch window me naye feature park) | `dentalos-release-canary-rollback` pattern |
| Incident Commander | Advanced (**Expert-mandatory for SEV1**) | Gadbad ka malik — server down / data leak par pehla banda | `dentalos-devops-sre-platform` pattern |

#### D7. SECURITY (data suraksha)
| Role | Level | Kaam | Skills |
|---|---|---|---|
| Security Engineer | Advanced (**Expert-mandatory**) | Launch se pehle security jaanch; isolation test ka malik | `security_scan_stack`, `bughunter-hunt-idor`, `bughunter-hunt-xss`, `bughunter-hunt-auth-bypass`, `bughunter-hunt-cors`, `bughunter-hunt-jwt-crypto`, `bughunter-triage-validation` (sab `~/workspace/custom-skills/bughunter-*` me installed — **sirf apne products par, defensive use**) |
| Legal/Compliance Checker | Advanced (**Expert-mandatory for claims**) | DPDP, RERA, WhatsApp policy — har daava claim se pehle check | `compliance_qa_ops`, `dentalos-legal-compliance-check` pattern |

#### D8. SALES / PITCH (bechna)
| Role | Level | Kaam | Skills |
|---|---|---|---|
| Founder-Led Sales (Deekshant) | — (founder) | Walk-in, demo, deal — sirf yehi founder ka kaam hai | SELL_READY §2 sell pack (script + pitch lines + objection answers) |
| Sales Ops Agent | Intermediate | Client list, audit (existing vendor/website check), follow-up; Free Leak Audit hook | `dentalos-sales-walkin` pattern, `validate_prospect_before_build`, `lead_conversion_ops` |
| Sales Engineer | Intermediate | Technical demo wala — client ke technical sawaal ka jawab | `dentalos-sales-engineering` pattern |
| Pricing / Packaging Owner | Advanced | Daam tay karna — verified band se, margin honesty ke saath | `dentalos-pricing-packaging` pattern, `offer_design_ops` |

#### D9. ONBOARDING / MIGRATION (client ko chadhana — Dental audit ka sabse bada missing department)
| Role | Level | Kaam | Skills |
|---|---|---|---|
| Onboarding Specialist | Advanced | Signup → pehli enquiry test → live; Connect panels ("Connect karo → OTP dalo → Ho gaya") | `dentalos-onboarding-migration` pattern |
| Migration Specialist | Intermediate | Purani lead list (Excel/WhatsApp) import + phone dedupe + source tag | `safe_file_cleanup`, `asset_management` |
| Trainer | Intermediate | Agent ko Hindi me sikhana: 1 call + 3 chhoti videos + 1-page guide | `dentalos-help-centre-hindi` pattern |

#### D10. SUPPORT (madad — L0→L3 seedhi)
| Role | Level | Kaam | Skills |
|---|---|---|---|
| Support Agent (L0–L1) | Intermediate | Pehla jawab <1h (business hours); Hindi guide se self-help | `dentalos-support-l0-l3` pattern |
| Bug Triage + Maintenance Engineer (L2) | Advanced | Fix ka malik; tech debt + toggle governance | `dentalos-support-l0-l3` pattern, `bughunter-regression-hunting` |
| Customer Success / Retention | Intermediate | Client ko rokna: monthly report, Leak Meter numbers, renewal | `dentalos-customer-success` pattern, `crm_followup_ops` |

#### D11. CONTENT / REELS (dikhana — reels open the door)
| Role | Level | Kaam | Skills |
|---|---|---|---|
| Content Strategist | Advanced | Reel/post plan, corridor reports, property-type × style matrix | `content_strategy`, `content_strategy_ops`, `trend_intelligence` |
| Reel Editor | Advanced | Kinetic typography STYLE LOCK (REFERENCE_REVERSE_ENGINEERING §I) — voice-locked text, contrast-adaptive color | `re_edit_pipeline`, `caption_pipeline`, `ffmpeg_editing_ops`, `motion_graphics`, `typography_craft` |
| Shooting Guide / Cameraman (founder) | — (founder) | Shoot founder karega; Muse guide dega (4K/30 vertical, exposure lock, 8–12s shots) | `re_shooting_guide`, SHOOTING_GUIDE.md |
| Social Media Manager | Intermediate | Calendar, posting, GBP care, review replies | `social_media_ops`, `social_media_management`, `gbp_ops`, `aeo_geo_audit` |
| Ads Operator | Intermediate | Meta/Google ads (flat-fee only; per-lead fee kabhi nahi — RE me RERA/ASCI risk) | `ads_ops` |

#### D12. DATA / REPORTS (apne numbers padhna)
| Role | Level | Kaam | Skills |
|---|---|---|---|
| Data Analyst | Advanced | Cost-per-visit, source-wise report, Leak Meter numbers; vanity (likes) headline nahi | `analytics_experimentation`, `reporting_ops` |
| Research & Intelligence | Advanced | Market/competitor/pricing research — coverage map ke saath, har claim sourced | `dentalos-research-intelligence` pattern, `verified_research_before_build`, `last30days_research`, `competitor_research` |
| RevOps Agent | Intermediate | Paisa ka poora flow ek system me (billing, renewals, MRR board) | `dentalos-revops` pattern, `dentalos-billing-ops` pattern |
| Finance / CA Agent | Intermediate | GST, invoices, pass-through hisaab (CA external — expert-mandatory bahar se) | `dentalos-finance-ca-pack` pattern |

### 3.2 Skills ki haalat — kya hai, kya banana hai

- **Pehle se hai (`~/workspace/custom-skills/`):** RE/editing set (`re_edit_pipeline`, `caption_pipeline`, `re_qa_gate`, `re_shooting_guide`, `re_colour_look`, `re_sound_mix`, `re_reference_decode`, `re_caption_style`), frontend/design set, `security_scan_stack` + 85 BugHunter skills (defensive only), `crm_followup_ops`, `lead_conversion_ops`, `gbp_ops`, `ads_ops`, `service_booking_audit`, `deliverable_quality_gate`, `validate_prospect_before_build`, `verified_research_before_build`.
- **Pattern hai, RE version banana hai:** Dental OS ke 32 `dentalos-*` skills — wahi structure RE ke liye copy hoga (`reos-product-management`, `reos-backend-api-toggles`, `reos-database-multitenant-data`, `reos-qa-toggle-user-test`, `reos-onboarding-migration`, `reos-independent-audit-guardian`, `reos-support-l0-l3`, `reos-sales-walkin`, `reos-pricing-packaging`, `reos-help-centre-hindi`…). **Rule:** skill pehle DESIGNED, phir pilot/real test se PROVEN — bina proof "proven" nahi bolega; har skill par review date (purani skill blind trust nahi).
- **GitHub se nayi skill/tool lage to:** pehle real page par stars/licence/activity verify, phir KEEP/STUDY-ONLY verdict — naam dekh kar kabhi nahi (Founder Gate 6).

### 3.3 Agent assignment plan — kaun kya banayega, kis order me

| Order | Team (agents) | Kya banayega | Gate (aage badhne se pehle) |
|---|---|---|---|
| 0 | Research (D12) + Product (D1) | Coverage map, competitor/benchmark refresh, Product Lock draft | Founder haan Product Lock par |
| 1 | Design (D2) | Design system tokens + screens (website, CRM board, agent/owner panel) — **visuals pehle, founder pick karega** | Founder visual approval (Design-First Rule) |
| 2 | Backend (D4) + DevOps (D6) | Server + Krayin CRM + pipeline + fields + import (system ka dil pehle) | QA flow test pass (form→CRM→task) |
| 3 | Frontend (D3) + Backend (D4) | Website + listings + calculators; WhatsApp connect (Chatwoot) + 3 templates | Meta template approval + test lead poora flow |
| 4 | Backend (D4) | Booking (Cal.diy) + reminders + n8n workflows | Booking audit pass (`service_booking_audit`) |
| 5 | QA+Guardian (D5) + Security (D7) | Poora user-test (saare personas), isolation test, security scan | **Guardian NO-SHIP veto clear** — bina iske client ko nahi |
| 6 | Onboarding (D9) + Sales (D8) | Pilot client onboarding + training + pehli enquiry test | Pilot numbers (§5.1) naape jayenge |
| 7 | Data (D12) + Support (D10) | Monthly report, Leak Meter, care routine | 30-din gate (§5) |

**Coordination guards (AGENTS.md):** deploy sirf ek hi karega (single-deployer); duplicate edits / deploy races / stale context / double-counting ki list har bade kaam se pehle; har agent ka band scope + band output; kaam khatam = agent band (zombie agent kabhi nahi).

---

## 4. ARCHITECTURE — Andar ka naksha (SELL_READY §4.5 base, RE ke hisaab se expand)

Ye design Dental OS Master File §3 (Phase+Toggle+Validation) aur §4 (Super Admin) se seedha uthaya gaya hai, Shivaaye ke chalte hue code ke saath. RE me sirf naam badalte hain: `clinic_id` → `client_id`, Clinic Admin → Builder/Broker Admin, Doctor/Reception → Agent/Telecaller, Patient → Buyer.

### 4.1 Tenant model — har client ka data alag kaise rahega

- **Raasta 1 (RECOMMENDED): ek hi Supabase project, har table par `client_id` column, Row Level Security (RLS = database ka apna taala) se database khud rokta hai** — Client A ka login Client B ki row dekh hi nahi sakta, app galti kare tab bhi leak nahi. Naya client = ek row, turant live. Saare clients milkar ~$25/mo (Supabase Pro).
- **Raasta 2 (Shivaaye wala): har client ka apna Supabase project + Backend Connect panel** — data sach me client ke paas, par 50 clients = 50 projects sambhalna mushkil, self-serve mar jata hai. Pilot ke liye sahi, platform ke liye default nahi; baad me "apna database" premium option ban sakta hai. Phase 1 single-client model me client ka apna VPS (Hostinger KVM 2) yahi soch hai — server client ke naam par.
- **Raasta 3 (schema-per-client): SKIP** — chhoti team ke liye kaam bahut badh jata hai.
- **Multi-branch:** `client_id` (group) ke andar `branch_id` (jagah) — ek builder ke kai offices/sites; agent ek login se branch switch kare; lead group me shared, report branch-wise + combined. Structure abhi, UI baad me.
- **⚠️ FOUNDER DECISION PENDING:** Raasta 1 vs 2 ka final pick founder ka hai — platform build (Phase 2/3) se pehle ye ek decision lena hoga (§9, Sawal 1).

### 4.2 Isolation test — har release par mandatory (release gate)

2 test clients banao (Test Builder A, Test Builder B), dono me lead daalo, phir A ke login se B ki lead nikaalne ki koshish karo — list, search, CSV export, direct ID guess, chaaro raaste. **A ko B ka data dikha = FAIL, release rukega.** Har nayi table par yahi test — "kisi table par RLS bhool gaye = sab clients ka data khul sakta hai."

### 4.3 Toggle system — switch-board ka naksha

**4 tarah ke switch, kabhi ek mat samjho:**
1. **Kill Switch** — sirf hum (Super Admin), risky integration par hamesha, seconds me bina naya code.
2. **Entitlement** — billing se aata hai (Lead System ₹14,999 vs Full Lead OS ₹39,999 package); flag ON par plan me na ho to feature "locked" dikhega (upsell), error nahi.
3. **Client Toggle** — Builder Admin apne haq ke andar ON/OFF kare (Shivaaye ka `features.js` registry yahi hai — pehle se bana hai: har feature ka id, group, defaultOn, entity, needs).
4. **Release Flag** — naya feature pehle 1 pilot client par, phir dheere-dheere (owner + remove-by date lazmi).

- **Switch kahan rahega:** do tables — `feature_flags` (key, kind, default, owner, remove_by) + `flag_overrides` (kis client ke liye kya, kisne, kab, kyun), har row par `client_id` + RLS. Code sirf ek sawaal puchega: `featureOn('whatsappBot', {clientId, branchId, role})`.
- **Faisla ka order (takraav ho to):** Kill → NEVER → Entitlement → Client setting → Branch setting → Release ring (hash, random kabhi nahi) → Default (purane features ON, naye integrations OFF). **Role switch ko ulta nahi karega** — role sirf kam kar sakta hai (agent ko paisa/report tab nahi dikhega chahe toggle ON ho).
- **OFF ka vyavhaar har jagah ek jaisa:** Admin tab gayab (khali page nahi — Shivaaye hard rule: "OFF renders nothing — no empty div, no dead link, no orphan CTA"); website par section gayab, purana link khule to dostana page ("ye seva abhi uplabdh nahi, sampark karein: number"), 404 kabhi nahi; data layer naya likhna mana karega saaf jawab ke saath (`feature_off` + audit — Shivaaye `refuseFeature` pattern), **padhna/export hamesha khula**; automation queue me naya message nahi jayega, purani queue ruki rahegi, delete nahi.
- **Dependency rules:** WhatsApp integration OFF → bot/reminder/broadcast queue me rukenge (PENDING_META pattern, ON hote hi wahi se chalenge); Booking OFF → nayi enquiry band, purani leads dikhengi; Billing OFF → purane bills + export chalega, paisa data kabhi delete nahi.
- **Audit:** har toggle badlav `audit_log` me — kisne, kab, purana → naya, wajah. Super Admin ka support-enter bhi isi me. Bina log ke switch badalna = kabhi nahi.
- **RE NEVER list (switch board par hoga hi nahi):** guaranteed leads ka daava, fake reviews, per-lead fee wala model, AI photo ko asli batana, unofficial WhatsApp. Jo list me nahi, use koi ON kar hi nahi sakta — yahi sabse mazboot taala hai.

### 4.4 Super Admin — hum kya dekhenge

1. **Clients list** — naam, area, plan, status (trial/active/paused/band), join date, last login.
2. **Paisa board** — har client se kitna aana hai/aaya, renew kab; total MRR ek number me.
3. **Support-enter** — client bole "ye nahi chal raha" to hum uske panel me jaakar dekhein; **har enter audit log me** (kisne, kab, kyun). Bina log ke enter = kabhi nahi.
4. **Plan badalna/pause** — payment nahi aaya → login band, **data delete kabhi nahi**, export hamesha khula.
5. **Connect status** — kis client ka WhatsApp/website/domain connected hai, kis ka pending.
6. **System health** — kitne messages gaye, kahan error aaya, database kitna bhara.

**Jo Super Admin me NAHI hoga:** client ki leads ki personal detail ki list — wo client ka data hai, humara nahi (DPDP rule).

### 4.5 Onboarding — client khud kaise judega

- **Phase 1 — Muse-assisted (pilot clients, abhi wala tareeka):** Client signup (naam, mobile, area) → account + pilot shuru → Admin panel me **Connect panels** (Shivaaye Backend Connect pattern: secret key panel khud reject karta hai — `backend.js` line 531: `sb_secret_`/`service_role` keys rejected; sirf publishable key chalti hai) → Website Connect ("meri website hai" → booking link/QR, website edit zero; nahi hai → hum banakar denge) → WhatsApp Connect (Muse setup kare, client sirf OTP/permission de — **hum OTP kabhi nahi lete**) → Agent invite (mobile/email link) → **pehli enquiry test → live**.
- **Phase 2 — asli self-serve (Meta approval ke baad):** WhatsApp Embedded Signup (Facebook popup → number chuna → ho gaya, token server par automatic). Shart: humare Meta App ko Advanced Access approval — kitne din lagega **UNVERIFIED** (verify-step: Meta App Review submit karke time naapna), isliye Phase 1 pehle chalega.
- **Har step ka rule:** client ko technical shabd nahi dikhenge — "Supabase/RLS/JWT" andar ki baatein hain; client ko dikhega: "Connect karo → OTP dalo → Ho gaya."
- **Shivaaye sync seekh (RE Phase 2 backend me seedha lagegi):** public form se server push 4 fix rounds ke baad proven hai (3 Dec 2026): anon = plain INSERT (upsert ko UPDATE privilege chahiye jo anon ke paas nahi — 42501), SERVER_COLUMNS allowlist (ek galat column = poora insert fail), PGRST204 self-heal (lagging column strip karke retry + drift note), keys per-device wala jaal (public sync ke liye publishable key build-time par bake karni hogi — launch blocker, pehle se likha hai). RE me ye chaaro galtiyaan dobara nahi hongi.

### 4.6 Data model (kya jaankari, kahan, kitne din) + Roles

- **Lead** = naam, phone, budget, BHK, locality, source, stage, score, notes, visit history, chat history. **Property** = naam, price (ya "Price on Request"), size, RERA no., photos. **Kitne din:** lead data tab tak jab tak client chahe (uska data hai); band leads 24 mahine baad archive; backup copies 30 din ghumti hui.
- **Roles:** **Owner** — sab dekhe/badle, report, export. **Agent** — sirf apni leads, stage badle, note likhe; dusre ki lead/export nahi. **Telecaller/Staff** — sirf call list. **Hum (agency)** — manager access, client ka password kabhi nahi. Agent naukri chhode to login usi din band — data company ke paas (P10 ka ilaaj). Lead delete ka haq sirf malik ko (lead chhupa ke bechne wala khel rukta hai).
- **Ek khaas technical baat:** Meta ek app par **ek hi webhook** deta hai — isiliye WhatsApp ki saari khabar pehle Chatwoot ko jaati hai, wahan se aage (verified: Chatwoot docs/issue threads, FULL_LEAD_OS §3.2). Matlab Chatwoot is design ka kendra hai — use hata nahi sakte.
- **Data kahan rehta hai:** Phase 1 me client ke apne VPS par (unke naam ke account me). Phase 2/3 me Raasta 1 Supabase (humara project, RLS se alag) — **ye badlav founder decision se hoga** (data ownership ki baat pitch me saaf bolni hogi). Hamare VM par client ka data kabhi nahi rehta — sirf setup ke time thodi der, phir hata dete hain.

---

## 5. BUILD ROADMAP — Phase 1 → 2 → 3 (ghante imaandari se, gate ke saath)

**Niyam pehle:** Combined platform **baad** ki baat hai. Pehle jo **bik sakta hai** wo bane — ek client, ek system, paisa aaye. Platform tab bane jab 3+ clients ho jayein aur dard asal ho. (Dental ka bhi yahi sabak: build NOT authorized jab tak Product Lock na ho.)

### 5.1 Phase 1 — Single-client sellable (abhi)

**Kya banega:** Pinkwall jaisa single-client system: Website + Listings (M0) + Lead Capture (M1) + 60-sec Reply (M2) + CRM Pipeline (M3) + Call Task (M4) + Visit Booking (M5) + Reminders (M6) + 7-Touch Drip (M7) + Shared Inbox (M8) + basic Dashboard/Report (M10) + Review Engine (M11) + Backup/Export (M19). Client ke apne server par (Hostinger KVM 2 — Chatwoot ~4GB + Krayin ≥3GB, isiliye KVM 2 minimum).

**Kitne ghante (honest estimate — FULL_LEAD_OS §5.2, pehla client calibrate karega):**

| Kaam | Muse ghante | Founder ghante | Client ghante |
|---|---|---|---|
| Server + domain + security setup | 2–3 | 0.5 | 0.5 |
| Krayin CRM + pipeline + fields | 4–6 | 1 | 1 |
| Purani list import + saaf-safai (≤2,000 leads) | 2–3 | 0.5 | 0.5 |
| Chatwoot + WhatsApp connect | 4–6 | 1 | 1–2 |
| Template messages (likhna + Meta approval) | 2–3 | 0.5 | 0.5 |
| Booking setup | 2–4 | 0.5 | 0.5 |
| Automation workflows (5–6 flows) | 4–6 | 0 | 0 |
| Testing + training + guide | 3–4 | 2 | 2 |
| **TOTAL pehla client** | **~23–35** | **~6** | **~6–7** |

Dusra client se template reuse → ~14–18 Muse ghante. **Pehla client seekhne ka kharcha hai, paisa dusre se banta hai** (₹39,999 ÷ 29 ghante ≈ ₹1,380/hr pehle par; dusre par ₹2,200–2,850/hr).

**Pilot (pehle ek dost-brokerage par saabit karna — FULL_LEAD_OS §9):** Hafta 1: server + CRM + import + 1 form live. Hafta 2: WhatsApp + 60-sec reply + templates + booking + reminders; ek test lead khud daal ke poora flow chalao — customer ban ke dekho.
**Safalta ke numbers (2 hafte baad naapna):** pehla reply 60 sec (100% leads) · 1 ghante me call ≥70% (pehle ~15% ka data hai) · visit show-up pehle se +15% behtar · source-tag 100% · agent roz ≥1 baar pipeline khole.
**Pilot shartein:** setup ₹29,999 (₹39,999 ki jagah) + pehla mahina care free — badle me (a) 2 hafte ka data report me dikha sakenge (naam chhupa ke), (b) ek testimonial agar numbers achhe aaye. Pilot fail ho to client data lekar ja sakta hai — pehle din bolna hai.

**Phase 1 GATE (aage badhne se pehle pass hona chahiye):** 30 din me system se **booked site-visits aaye** + Meta send live proven + 2-client isolation test pass + independent checker (Guardian) pass. Bina iske Phase 2 ka vaada nahi.
**Kill criteria (pehle se likha):** 30 din me system se booked visits na aaye → band/soch badlo (founder ka dentist kill rule jaisa hi RE version). Numbers fail → wajah alag karo (agent use nahi kar raha? template approve nahi hua? server slow?) — galti system ki hai ya aadat ki, fix karke phir becho.

### 5.2 Phase 2 — Toggles + Super Admin basic (2–3 clients ke baad)

**Kya banega:** Feature toggles package-wise (Entitlement layer) + Lead Leak Meter (M10) + Morning Guide (M12) + Behaviour/View Alert (M9) + Voice-Note→Note pilot test (M13) + onboarding checklist/playbook + Super Admin **basic** (clients list + paisa board + connect status) + Supabase sync pattern se website form → server → CRM live (Shivaaye-proven).
**Ghante:** **UNVERIFIED estimate** — Phase 1 ke asal ghante calibrate karenge; andaaza 40–70 Muse ghante (toggle engine + Leak Meter report + Super Admin basic + sync). Verify-step: Phase 1 pilot ke baad dobara ginna.
**Gate:** Leak Meter ke numbers se proof (phansa paisa ghata ya nahi) + response-time SLA napna shuru + isolation test har release par pass.
**Kill criteria:** dusra client 60 din me na aaye to platform ka kaam rok kar sales par dhyaan (platform pehle, client baad me = sabse bada risk).

### 5.3 Phase 3 — Poora platform (5–10 clients ke baad)

**Kya banega:** Multi-tenant ek server (Raasta 1, founder pick ke baad) + self-serve signup ("Connect karo → OTP → Ho gaya", Meta Embedded Signup) + social/reels calendar andar (M18) + Inventory Matching scale (M14) + CP Module (M15) + Portal Parser (M16) + anonymous benchmarking ("aapka no-show 30%, Jaipur average 25%" — bina naam, 10+ clients ke baad hi matlab hai) + Dubai remote service lane (reel editing + WhatsApp automation + CRM setup — GLOBAL_RE_MONEY_MODELS §4.4).
**Ghante:** **UNVERIFIED** — Phase 2 ke baad hi ginna sahi hoga. Verify-step: Phase 2 gate ke baad architecture review.
**Gate:** Meta Advanced Access approval (time UNVERIFIED) + pricing proof (2+ clients ne renew kiya) + support system (L0→L3) chalta hua.
**Kill criteria:** Meta approval na mile to self-serve WhatsApp nahi — Muse-assisted hi chalega, platform ka vaada usi hisaab se ghatao. Ek bhi data-leak incident = platform rok kar pehle fix (Andon Cord).

---

## 6. QUALITY SYSTEM — Galti humse pehle pakdi jaye, client se nahi

### 6.1 Standing systems (AGENTS.md — har bade kaam par, bina bole lagu)

- **Guardian Angel:** independent oversight — har "done" daave ko evidence se verify (tests dobara, screenshots khud dekhkar); bina proof NO-SHIP veto. Builder ≠ checker hamesha.
- **Devil's Advocate:** kaam par hamla — todne ki koshish, post-launch error possibilities, edge cases.
- **3-Pause Gate (WHO checklist):** Sign In (build se pehle: intent+domain, coverage map, mistake list, benchmark, pilot) → Time Out (deploy se pehle: Guardian + Bar Raiser veto, Chaos test, rollback ready) → Sign Out (handover se pehle: Fresh-Eyes, User Advocate, delivered copy khud kholo, near-miss ek line).
- **Bar Raiser Veto:** checker sirf "sahi hai" nahi — "pichli best se behtar hai?" NO-SHIP veto coordinator override nahi kar sakta, sirf founder (wajah padhkar).
- **Andon Cord:** har subagent + founder ke paas STOP — defect dikha to deploy halt, behes nahi, har pull log.
- **Jidoka Gates (automated jaanch):** tests, parity, banned-words, naam-grep, numbers triple-match (words+digits+math), link check — delivery se pehle khud roke, yaad par nirbhar nahi.
- **Defect Budget:** budget khatam = naye features freeze, pehle quality fix.
- **Blameless Postmortem + 5 Whys:** founder-caught har galti par — action item hamesha SYSTEM fix (checklist/test/gate), kabhi "dhyaan se karna" nahi.
- **Near-Miss Log (ASRS style):** blame-free; same failure 3 baar = system fix mandatory.
- **Sterile Deploy:** launch window me naye feature requests park, inject nahi. **Single-deployer rule:** deploy sirf ek hi karega.
- **Pre-Mortem, Chaos Testing, Fresh-Eyes Review, Mutation Spot-Check, Kill Criteria/Tripwires, Killer Checklists, Rollback Plan har deploy ke saath, Synthetic Health Checks** — jo system lagu ho, bina kahe lagao, ek line me batao kya lagaya.

### 6.2 User-test personas (har release par — "done" bina user-test nahi)

Full deconstruction — har role ki nazar se test: **Buyer** (phone par enquiry→visit), **Agent** (≤3 tap me stage badalna), **Owner/Admin** (report, export, toggle), **Frontend developer** (logic/errors/edge cases), **UI/UX designer** (spacing, hierarchy, premium feel, 360px–1920px har size), **Backend developer** (API/webhook fail ho to?), **QA tester**, **Security** (isolation test §4.2), **Support** (guide se khud solve hota hai?), **Super Admin (hum)** (support-enter audit ke saath). Visual audit: har page ke screenshots khud dekhna mandatory — builder apni galtiyan chhod kar "done" nahi bolega.

### 6.3 Mistake Registry — seed list (RE-specific, pehle se likhi)

| # | Galti (ho sakti hai) | Rok (guard) | Pakad (test) |
|---|---|---|---|
| R1 | **Ek client ka data dusre ko dikha** (data leak) | `client_id` + RLS har table par; Super Admin me lead detail nahi | Isolation test §4.2 har release par |
| R2 | **Fake price / galat RERA number** creative par gaya | Price sirf written list se; RERA slot har template me; bina confirm "Price on Request" | Pre-claim checklist: asal page kholkar dekha? number live dekha ya UNVERIFIED likha? |
| R3 | **WhatsApp number ban** (jugaad tool / spam) | Sirf Meta official Cloud API; template pehle approve; sirf enquiry walo ko message | Template approval record; quality rating check |
| R4 | **Lead kho gayi** (form aaya, CRM me nahi) | Form→CRM webhook + roz ka lead-count match (form count vs CRM count) | Synthetic test lead roz (health check) |
| R5 | **Double-booking of visits** (ek time, do customer) | Booking tool slot lock; past-time reject; IST date handling | `service_booking_audit` — past slot, galat status, paisa math |
| R6 | **Galat number par drip gaya / STOP ke baad bhi message** | Consent tick lazmi; STOP = turant band (DPDP) | STOP test har drip change par |
| R7 | **Duplicate lead** (ek banda do baar) | Phone = pehchan; purani lead me naya note, nayi lead nahi | Duplicate test (same number dobara) |
| R8 | **Toggle galat ON** (client ko wo feature dikha jiska paisa nahi diya / data tod diya) | 4-layer order (§4.3); OFF par write mana, export khula | Toggle test matrix: ON test + OFF test + data-safe test har feature par |
| R9 | **Agent system use hi nahi karta** (sabse bada asal risk) | ≤3-tap rule; Morning Guide; owner-summary; training + pehla hafta roz poochna | Pilot metric: roz pipeline khule; call-hua % |
| R10 | **Server down / backup jhootha** (copy bani hi nahi) | Client ke naam ka paid VPS; uptime monitor; mahine me restore test | Restore-from-backup test (sirf backup banana kaafi nahi) |
| R11 | **Scope creep** ("ek chhota sa change" × 40) | Fixed-scope list; care me 3 ghante/mo cap; extra ₹1,000/hr pehle quote | Care ghante ka log |
| R12 | **Licence jaal** (AGPL badal ke bech diya / Chatwoot enterprise use ho gaya) | MIT stack standard; AGPL sirf unmodified single-client; n8n internal only | Licence checklist har naye tool par (real page verify) |
| R13 | **Price daava bina proof** (margin bol diya, editor cost UNVERIFIED) | Numbers triple-match; UNVERIFIED = daava nahi, verify-step bolo | Banned-words/claim grep delivery se pehle |
| R14 | **Cal.diy toot gaya** (community security, production warning) | Pilot-only + client ko bata kar; backup rasta ready (Cal.com paid $12/user/mo ya webform+WhatsApp) | Booking health check; backup flow test |
| R15 | **Portal parser toota** (99acres email format badla) | Best-effort label; parser fail = agent haath se daale | Parser fail alert (lead count mismatch) |

### 6.4 Per-feature "ready" checklist (har feature par tick, tabhi ready)

Flow test pass · Toggle ON/OFF/data-safe test pass · Isolation test pass (nayi table ho to) · Phone (390px) + desktop (1440px) screenshot khud dekha · 0 JS errors, 0 overflow, 0 broken links · Hindi/English parity · Spelling client se padhwa ke haan (templates) · Guardian veto clear · Rollback ready.

---

## 7. PAISA — Kharcha, daam, margin (imaandari se)

### 7.1 Kharcha (kaun kitna dega — sab sourced)

| Kharcha | Rate (source) | Kaun dega |
|---|---|---|
| Client ka server (Phase 1 single-client) | Hostinger KVM 2 **₹779–799/mo intro, ₹1,199 renewal + 18% GST** (verified 28 Nov 2026, FULL_LEAD_OS §10.5). KVM 4: ₹1,099 intro / ₹2,399 renewal | **Client seedha** — hum beech me markup nahi |
| Supabase (Raasta 1, ek project sab clients) | Free: 500 MB DB, 1 GB storage, **7 din idle par pause**; Pro **$25/mo (~₹2,100)** ek project (4 Dec 2026 verify: pricing page reads — Pro from $25/mo, 8 GB disk, daily backups 7 din) | Hum (platform cost) — saare clients milkar ~$25/mo |
| Website hosting (static) | Cloudflare Pages free (commercial allowed, verified). **Vercel Hobby par client site NAHI** (commercial banned — verified) | ₹0 |
| WhatsApp BSP (client ka account) | AiSensy ₹1,500/mo se; WATI Growth ₹2,999/mo; Interakt Growth ₹2,799/mo (checked 20 Nov 2026) | **Client seedha** |
| Meta messages | Marketing ₹0.8631, Utility ₹0.115 (Meta base, 1 Oct 2026 se) + BSP markup (marketing ~₹0.95–1.09, utility ~₹0.14–0.16); 1,000 service msgs/mo free | **Client seedha** (pass-through) |
| Platform floor (pehla paying client, Phase 2/3) | ~$45/mo (Vercel Pro $20 + Supabase Pro $25) + domain (Dental company-setup research) | Hum — price me pehle se socha hua |
| WhatsApp bot brain (LLM, agar lage) | ~₹859–1,352/mo all-in at 300 chats/mo (Dental cost-sheet model) | Phase 2+; pehle rules-based bot (AI chatbot NEVER-abhi, §8) |

**Client ka mahine ka kul kharcha (hamari care ke alawa):** VPS ~₹800–1,200 + BSP ₹1,500 + messages ₹500–1,500 ≈ **₹2,800–4,200/mo**. Ye pitch me pehle din saaf bolna hai — chhupana nahi.

### 7.2 Daam vs duniya (benchmark — GLOBAL_RE_MONEY_MODELS §3)

| Hamara package | Duniya ka benchmark | Matlab |
|---|---|---|
| Listings Website ₹24,999 + ₹1,999/mo | Dubai Azkal website from AED 1,500 (~₹35k) + care AED 199/mo (~₹4,600/mo); US Real Geeks $399/mo (~₹35k/mo) | Setup sahi band me; care duniya se sasta — proof ke baad badhane ki jagah |
| Full Lead OS ₹39,999 + ₹5,999/mo | US Follow Up Boss 5-user ~$499/mo (~₹44k/mo) **sirf CRM** (official page, 3 Dec 2026); Dubai PropSpace 5-agent AED 13,860/yr (~₹3.2L/yr) sirf CRM | Hum CRM+website+automation bundle ₹5,999/mo me — duniya me sirf CRM isse mehenga. **Price kam nahi hai, proof kam hai** |
| Reel ₹9,999/reel | US listing video $250–500 basic (~₹22k–44k); Dubai reels AED 3,600–5,500/mo packs (12–20 reels, Azkal public pricing) | Jaipur ke liye sahi; Dubai remote editing me 3–5× margin ki jagah |
| Monthly ₹25,000–35,000 | US retainer $1,000–3,000/mo; Dubai retainer AED 5,000–10,000 chhoti brokerage | Jaipur band theek; yahi kaam Dubai client ko 3–5× par bik sakta hai (remote) |

India band (verified): RE website ₹5,999–₹35,000 (Createxo ₹3k–30k/yr, GR8Creates ₹5,999+, Bot Media ₹35,000 — REEL_RESEARCH_DfuPIKHITDQ). CRM: LeadSquared Pro ₹2,500/user/mo (5-agent = ₹1.5L/yr licence + implementation), Sell.do ~₹2,599/user/mo, WAFI ₹24,990/yr flat ≤10 users (caps 20k leads/200 properties, **zero independent reviews**), PropertyCRM ₹450/user/mo (zero reviews), ClosingFox ₹499–1,499/user. **Hamari jeet saal-2 se hai:** saal-1 all-in (~₹1.45–1.55L) LeadSquared ke barabar; saal-2 hum ~₹1.10L vs unka ₹1.5L+ har saal, aur hamara price agent badhne par **nahi badhta**. Chhote dealer (1–2 agent) ke liye WAFI sasta hai — ye bolkar bhi bech sakte hain (bharosa banta hai).

### 7.3 Margin honesty (jo pitch me bhi bolni chahiye)

1. **Saal-1 me hum LeadSquared se saste NAHI hain all-in ginne par** — takreeban barabar. Jeet saal-2 se (per-seat rent zero + data client ka).
2. **Pehla client seekhne ka kharcha hai** — setup 23–35 ghante par ₹1,380/hr (Jaipur freelancer band ₹800–1,800/hr ke andar); dusre se template reuse par ₹2,200–2,850/hr. Paisa dusre client se banta hai.
3. **Care ₹5,999/mo me 3 ghante/mo cap likhit me lazmi** — warna "chhota sa change" ghante phata dega. Extra kaam ₹1,000/hr, pehle quote karke.
4. **Payment terms:** 50% advance → 40% demo → 10% go-live; care mahina pehle; overdue = kaam pause (likhit). Koi "exit fee" nahi — 30 din notice, data CSV free.
5. **Editor/cameraman ki asal cost UNVERIFIED** — ek paid test edit karke verify karo, tabhi reels par margin bolo (SELL_READY §2c). Verify-step: test edit ka founder approval.
6. **Jaipur me ₹24,999/₹39,999 par client ki haan abhi tak kisi ne nahi bola** — band research se hai, proof pilot se aayega. **UNVERIFIED: willingness-to-pay** (verify-step: pehla pilot client).

---

## 8. RISKS + ULTA CASE — Kyun fail ho sakta hai, kya nahi banega

### 8.1 Top risks (har ek ka guard §6.3 me hai)

1. **Sabse bada risk: platform pehle, client baad me.** Ek software banane me mahine nikal jayenge aur paisa zero. **Guard:** Phase 1 single-client pehle bikega; platform Phase 3 me hi. Kill criteria §5 me likhe hain.
2. **Ek server par sab clients = ek galti, sab band.** Data leak sabse bada khatra. **Guard:** `client_id` + RLS + isolation test har release par (§4.2).
3. **Agent system use hi na kare** — system khaali pada rahega (sabse bada asal risk, FULL_LEAD_OS §10.7). **Guard:** ≤3-tap rule, Morning Guide, owner-summary, training, pilot me hi pakad lenge.
4. **Meta/WhatsApp approval ka time UNVERIFIED** — self-serve WhatsApp connect usi par atka hai. **Guard:** Phase 1–2 me Muse-assisted setup (client sirf OTP de); self-serve Phase 3 me.
5. **Cal.diy ka production risk** — README khud "personal, non-production" kehta hai; security community ke bharose; last tagged release v6.2.0 (1 Mar 2026, pre-split — 4 Dec 2026 verify). **Guard:** pilot-only, client ko bata kar; backup: Cal.com paid ($12/user/mo, client-paid) ya Krayin webform + WhatsApp time confirm (Krayin maintainers khud yahi salah dete hain — verified).
6. **WhatsApp ban** — jugaad tool = number ban = client ka business band. **Guard:** sirf Meta official Cloud API; naya alag number API ke liye; template pehle approve.
7. **DPDP kanoon** — 13 May 2027 se sakht niyam; chhote business ko chhoot nahi; jurmana ₹250 crore tak (DEV_SERVICES_MAP §6, sourced). Client = Data Fiduciary, hum = Processor. **Guard:** consent tick + maksad likha; sirf zaroori jaankari; "data hata do" par hatana; agreement me processor clause; ek client ki lead dusre ko kabhi nahi.
8. **RERA** — project ad/reel/broadcast par RERA number + Rajasthan RERA website zaroori. **Guard:** har template/creative me RERA slot; bina confirm price/location ka vaada nahi.
9. **Do products (RE + Dental) ek saath combine karne ki jaldi** = dono aadhe. **Guard:** pehle RE platform prove karo (3+ paying clients), phir Dental module jodo.
10. **"Ek software" ka matlab "sab kuch ek me ghusado" nahi** — jo client ko nahi chahiye wo toggle OFF rahega, warna software bhaari aur confusing hoga.
11. **Competitor counter-risk:** saste CRM (WAFI/PropertyCRM) licence me humse saste hain par zero independent reviews — hum price par nahi, ownership + no-caps + bundle par jeetenge. LeadSquared/Sell.do ke hidden costs + lock-in (G2 reviews: "closed eco system… can't get out of") hamara pitch hai. BSP traps (WATI real cost ~5× headline; Interakt cancelled-but-debited; Gallabox auto-renew non-refundable) — counter: client BSP/Meta ko seedha pay kare, ek-line total cost, free-app-first. (COMPETITOR_TEARDOWN_DEV.)

### 8.2 Kya NAHI banega (saaf-saaf — vaada kabhi nahi)

| Cheez | Kyun nahi | Alternative |
|---|---|---|
| AI voice calling / AI se lead qualify | Hamari capability nahi; galat jawab = galat vaada + RERA dikkat | Rules-based auto-reply (rule kabhi hallucinate nahi karta); calling client ki team |
| Mobile app (Android/iOS) | Alag business (₹40K–4L market) | Phone browser + PWA soch — dealer ke liye kaafi |
| Portal (99acres/Magicbricks) auto-lead guarantee | Portals chhoti agencies ko public API nahi dete (koi public API mila nahi — **UNVERIFIED** ki dete hi nahi; verify-step: portal partner program se poochna) | Email-parser best-effort (M16) — guarantee nahi |
| Guaranteed leads / guaranteed return | Duniya me fail hua (Zillow per-lead G2 2.3/5); RERA/ASCI risk | Result-linked system (booked visits naapna), daava nahi |
| Builder ERP (Farvision jaisa) | 50+ agent + CP + construction ops = alag business | Basic CP module (M15); bade builder ko sahi salah |
| Payment/token money hum lena | RBI payment aggregator licence | Client ka apna Razorpay link — paisa hum kabhi nahi chhooyenge |
| AI chatbot (khud jawab dene wala) | Galat price/vaada ka risk | NEVER-abhi; baad me bhi sirf "jaankari do, vaada mat karo" seema ke saath |
| Dubai brokerage | RERA broker card ke liye UAE residency + training + exam; bina card illegal (AED 50,000 fine) | Sirf software/service remote (GLOBAL §4.4) |
| US daam copy / quote-only / 12-mo lock-in | Jaipur me nahi chalega (GLOBAL §6) | Saaf pricing, mahine-mahine, pehla result phir daam |

### 8.3 Ulta case — "kyun NAHI banana chahiye" (imaandaar jawab)

Agar pehla pilot client 30 din me booked visits na de, ya dusra client 60 din me na aaye, to platform banana band karke sirf service (reels + setup) bechna sahi hoga — software ka kharcha (platform floor ~$45/mo + support bojh) bina clients ke nuksaan hai. Isiliye har phase par kill criteria pehle se likhe hain (§5). **Blueprint ka matlab "banana hi hai" nahi — matlab "banana hai to aise, aur rukna hai to yahan."**

---

## 9. FOUNDER DECISIONS — Jo faisle tumhe lene hain (ek-ek simple sawal)

Har sawal ka jawab ek line me chalega. Salah (meri recommendation) saath likhi hai — final pick tumhari.

1. **Super Admin ka raasta kaunsa?** Raasta 1 (ek system, har client ka data RLS se alag — salah) ya Raasta 2 (har client ka apna database/server — pilot wala pattern)? *Salah: Phase 1 me Raasta 2 (client ka apna server), Phase 2/3 me Raasta 1. Ek haan/na me bolo.*
2. **Pehla pilot client kaun?** Pinkwall (demo ready hai, client inputs baaki) ya villa sample wala running client (pehli paid reel ke baad)? *Salah: Pinkwall ko demo dikhao pehle — script ready hai (SELL_READY §2a). Din fix karo.*
3. **Pilot price chalega?** Setup ₹29,999 (₹39,999 ki jagah) + pehla mahina care free, badle me data-report + testimonial ki haan. *Salah: haan — proof pehle, daam baad me.*
4. **Final packages pakke?** Lead System ₹14,999+₹2,999/mo · Listings Website ₹24,999+₹1,999/mo · Full Lead OS ₹39,999+₹5,999/mo. *Salah: yahi rakho; dusre client se ₹44,999 test kar sakte hain.*
5. **Editor test edit karna hai?** Ek paid test edit se asal cost verify hogi — tabhi reels ka margin pakka hoga. *Salah: haan, ek test — bina iske reels par margin ka daava nahi karenge.*
6. **Cal.diy risk chalega?** Booking ke liye Cal.diy (MIT par "personal, non-production" warning) pilot me, client ko bata kar — ya seedha Cal.com paid ($12/user/mo client-paid)? *Salah: pilot me Cal.diy + backup ready; client ko saaf bata kar.*
7. **Care ki 3-ghante/mo cap likhit me?** Extra kaam ₹1,000/hr pehle quote karke. *Salah: haan — bina cap ke ghante phat jayenge.*
8. **Dubai lane kab?** Remote reel-editing + WhatsApp automation Dubai agents ko — Phase 3 me, ya pehle ek test client? *Salah: Phase 3; pehle Jaipur proof. (Dubai bechne se pehle VAT/TRN + FEMA/GST CA se confirm — UNVERIFIED abhi.)*
9. **Blueprint approve?** Ye file approve ho to agla step: Product Lock (kiske liye, dard, price, pehle 10 client kahan se, kill rule, time-box) — phir Design (visuals pehle, tum pick karoge), phir Phase 1 build. *Build isse pehle shuru nahi hoga.*

---

## 10. UNVERIFIED REGISTER (is file ke — har ek ka verify-step)

| # | Cheez | Verify-step |
|---|---|---|
| U1 | Meta template approval ka exact time (24–48 ghante suna hai, official number nahi) | Pehle template submit karke time naapna |
| U2 | Meta Advanced Access (Embedded Signup) approval time | Meta App Review submit karke naapna |
| U3 | Portal (99acres/Magicbricks) API uplabdhata | Portal partner program se likhit poochna |
| U4 | Setup ke ghante (23–35 pehla client) — estimates hain | Pehla pilot client calibrate karega |
| U5 | Jaipur dealers ki ₹24,999/₹39,999 dene ki ichha (WTP) | Pehla pilot client ki haan/na |
| U6 | Editor/cameraman ki asal cost | Ek paid test edit (Founder Decision 5) |
| U7 | Phase 2/3 ke ghante | Phase 1 ke asal ghante ke baad dobara ginna |
| U8 | Krayin paid multi-tenant module (~$1,799) ki asal detail | Vendor pricing page khud check karna |
| U9 | India→UAE tax/FEMA/GST detail (Dubai lane) | CA se confirm karna |
| U10 | Dubai portal asli fees (Property Finder/Bayut — quote-only) | Written quote lena |
| U11 | Reminder se no-show 40–50% kam (AGENCY CLAIM — Realatic) | Pilot me apna number naapna |
| U12 | Exotel/telephone provider ke daam (missed-call feature) | Provider quote lena |
| U13 | Pinkwall ke stats/RERA numbers ki sachchai | RERA certificates client se (production gate) |

---

**Blueprint khatam.** Agla step founder ke 9 sawalo ke jawab → Product Lock → Design visuals → Phase 1 build. Bina founder approval ke koi build shuru nahi hoga.

*Files jo is blueprint ki neev hain (isi folder me): FULL_LEAD_OS_DECONSTRUCTION.md · EARNING_MAP.md · GLOBAL_RE_MONEY_MODELS.md (+ global-research/) · OUT_OF_BOX_FEATURES.md · DEV_SERVICES_MAP.md · COMPETITOR_TEARDOWN_DEV.md · pinkwall/SELL_READY.md · pinkwall/ECOSYSTEM_PLAN.md · REEL_RESEARCH_DfuPIKHITDQ.md*


---

## 11. PLACEMENT + LOGIC MAP — Kaunsa product kahan dikhega, kaise use hoga, peeche ka logic kya hai

**Date:** 4 Dec 2026 · **Founder order:** "kaunsa product kahan kaise dikhega, kaise use hoga, placements wagera, aur algorithm unka logic wagera har cheez ka."
**Matlab (simple me):** §2 me modules ki list thi (kya-kya banega). Ye section usi ko khol-khol ke dikhata hai — har screen par kya kahan hoga (placement = cheez ki jagah), kaun use kaise karega (flow = kadam-dar-kadam raasta), aur peeche machine kaun se niyam (logic/algorithm = machine ke faisle ke niyam) se kaam karegi.
**Design ke number:** Saare rang/size/jagah ke number `~/workspace/design-asset-library/DESIGN_TOKENS.md` se hain — card 16px gol, button pill (999px gol), spacing 4·8·12·16·24·32·48·64, body text kam-se-kam 14px, tap target (unagli se dabane ki jagah) kam-se-kam 44px. Client badlega to sirf 3 rang badlenge (primary/dark/soft), baaki sab same.
**Reference (asal demo screens jo pehle se bani hain):** Pinkwall demo (`pinkwall/website/`) aur generic demo (`demo-system/website/`) — home, projects, project page, EMI calculator, book-visit, CRM board, about/FAQ/privacy/terms/404. Is section ke placements unhi screens par khade hain — jo demo me hai wo "DEMO-ME-HAI" likha hai, jo aage banega wo "BANEGA".

---

### 11.1 SCREEN MAP — Har screen ki poori list

**Ginti: 26 screens** — Customer side 9 · Agent side 7 · Owner/Admin side 6 · Super Admin side 4. Har screen ke liye: kiske liye, phone (390px) par kaisa, desktop (1440px) par kaisa, upar-se-neeche kya-kya hoga (placement order), kaun sa button kahan.

#### CUSTOMER SIDE (buyer jo dekhta hai — bina login, sabse zyada phone par)

**C1. Home (pehla page)** — DEMO-ME-HAI
- *Kiske liye:* Naya visitor (reel/Google se aaya banda).
- *Upar se neeche:* (1) Upar patli patti: logo baayein, phone number + "Call" button daayein (phone par sirf logo + call icon). (2) Badi photo wala hissa (hero): ek line headline (Playfair serif, 32–40px), neeche ek chhoti line, do button — primary "Projects Dekho" (brand rang pill), secondary "WhatsApp Par Poochho" (hara). (3) Trust band: 3–4 number wale card (saal, projects, families — sirf proof wale number, warna "company ke daave" label). (4) Featured projects: 3 card (photo upar, naam, location, price/"Price on Request", RERA chhota grey neeche). (5) "Kaise kaam karta hai" 3 kadam (Dekho → Visit → Ghar). (6) EMI calculator ka chhota banner. (7) Testimonials (sirf asli, client se confirm). (8) Neeche footer: address, phone, RERA, Privacy/Terms link.
- *Phone:* Ek ke neeche ek (single column), hero headline 24px, dono button poori chaudai (full-width) ek ke neeche ek.
- *Desktop:* Max chaudai 1200px beech me, projects 3 card ek line me.

**C2. Projects List (saari properties ek jagah)** — DEMO-ME-HAI
- *Kiske liye:* Buyer jo compare karna chahta hai.
- *Upar se neeche:* (1) Heading "Hamare Projects". (2) Filter chips ki line (gol chhote button): Sab / Flat / Villa / Plot / Farm — dabate hi list badal jaati hai. (3) Card grid: har card = photo (12px gol), naam (bold 18px), location (grey 14px pin icon ke saath), 2–3 chhoti jaankari (size, BHK), price (brand rang, bold 20px) ya "Price on Request", neeche RERA number (12px grey). (4) Card ke neeche do button: "Detail Dekho" + WhatsApp icon-button.
- *Phone:* 1 card per line, filter chips side-scroll (ungli se sarkaane wali line).
- *Desktop:* 3 card per line.

**C3. Project Detail (ek property ka poora page)** — DEMO-ME-HAI
- *Kiske liye:* Serious buyer.
- *Upar se neeche:* (1) Badi photo gallery (side-scroll, neeche chhote thumbnail). Photo par "Artist's Impression" label agar render hai (render = computer se bani tasveer; asli photo kabhi jhootha nahi bolenge). (2) Naam (serif bada), location + map pin, price bada bold. (3) Chhote fact-chips: size (sq yd), BHK, possession, RERA no. (4) Amenities (suvidhaein) icon-grid. (5) Location points ("School 500m, Metro 2km" — sirf confirm kiye hue). (6) Floor plan / brochure download button. (7) EMI calculator ka chhota hissa isi page par. (8) Enquiry form (naam, phone, budget, "mujhe sampark karein" consent tick). (9) Neeche similar projects (2–3 card).
- *Phone (khaas):* Neeche chipka hua (sticky) bar hamesha dikhta hai — do button: "WhatsApp" (hara) + "Visit Book Karo" (brand rang). Ye bar phone ki sabse zaroori placement hai — buyer ko scroll karke button dhoondhna nahi padta.
- *Desktop:* Daayein taraf chipka hua enquiry card (sticky sidebar), baayein content.

**C4. Enquiry Form (jaankari bharna)** — DEMO-ME-HAI (project page ke andar + alag page)
- *Upar se neeche:* Naam → Phone (10-digit, 6–9 se shuru — galat par laal error line neeche) → Budget (dropdown) → BHK/property type → Consent tick ("Mujhe is property ke baare me sampark karein" — DPDP kanoon ki shart) → Bada button "Jaankari Bhejo".
- *Bharte hi:* Dhanyavaad screen ("60 second me WhatsApp par jaankari aa jayegi") + WhatsApp button.
- *Niyam:* Form chhota (5 khane se zyada nahi) — lamba form = banda chhod deta hai. Aadha form bhar ke chhoda to message NAHI jayega (consent risk — OUT_OF_BOX Rank 28 SKIP).

**C5. Visit Booking (time chunna)** — DEMO-ME-HAI (book-visit page)
- *Upar se neeche:* (1) Calendar (aaj se aage ki dates, beeti date band). (2) Time ke button (10:00, 11:00, 12:00... — jo time bhar gaya wo grey/band). (3) Naam + phone. (4) "Visit Pakki Karo" button. (5) Confirmation screen: date-time + map pin + "WhatsApp par reminder aayega".
- *Phone:* Calendar poori chaudai, time button 3 per line.

**C6. EMI Calculator** — DEMO-ME-HAI
- *Upar se neeche:* Teen slider (sarkane wale): Property price → Down payment (%) → Saal (5–30). Neeche bada navy card: "Mahine ki kist: ₹X" (32px bold safed) + kul byaaj + kul rakam. Khali/galat input par kabhi "₹NaN" nahi — pehle se bhara example chalega (Pinkwall fix round me ye bug pakda gaya tha).
- *Logic:* §11.4 L11 me.

**C7. Stamp Duty / Registration Calculator** — BANEGA (M0 ke saath)
- EMI ke neeche doosra card: property price + area type → "Registry ka andaaz kharcha: ₹X" (stamp duty + registration + fees alag-alag line me). **Rate pehle Rajasthan govt official source se verify** — bina verify ke page live nahi (galat rate = galat vaada).

**C8. About / FAQ / Privacy / Terms / 404** — DEMO-ME-HAI
- About: company ki kahani, team (sirf confirm kiye naam/photo), office address + map.
- FAQ: 6–8 sawaal band-khulne wale (accordion).
- Privacy/Terms: DPDP-aware saade shabd me — data kyun lete hain, kitne din, "hata do" kaise.
- 404: branded "ye page nahi mila" + home button (kabhi khaali error nahi).

**C9. WhatsApp Chat (customer ke phone par)** — BANEGA (M2/M6/M7 ka chehra)
- Ye hamari screen nahi, WhatsApp app hai — par placement yahin samjho: pehla message (60 sec) = namaste + jaankari + brochure link + "visit ka time chunein?" button-link. Reminder = date-time + map pin. Har message ke aakhir me RERA number (project wala message ho to).

#### AGENT SIDE (dealer ka agent — din bhar phone par, login ke baad)

**A1. Agent Home / Aaj Ka Kaam (Morning Guide screen)** — BANEGA (M12)
- *Upar se neeche:* (1) "Namaste, [Naam]" + aaj ki date. (2) Bada card: "Aaj pehle inko call karo" — 3–5 lead ki list, har ek par naam, budget, garam/thanda rang-batti (HOT=laal, WARM=amber, COLD=grey), "Call" button daayein. (3) "Aaj ki visits" card — time ke order me. (4) "Call nahi hui" laal patti — 24 ghante se bina call wali leads.
- *Phone:* Sab kuch ek column, Call button bada (44px+). *Desktop:* 2 column (list baayein, visits daayein).

**A2. Lead Inbox (nayi enquiry ki list)** — DEMO-ME-HAI (CRM board ka hissa)
- *Upar:* Search dabba + filter chips (Sab / Nayi / Garam / Bina Call).
- *Har lead ki line:* Naam (bold), phone, budget chip, source chip (kahan se aayi), umar ("2 ghante pehle"), garam-batti. Dabate hi Lead Detail (A4) khulta hai.
- *Phone:* Line poori chaudai, "Call" icon daayein chipka.

**A3. CRM Board (pipeline — stage-wise khaane)** — DEMO-ME-HAI
- *Desktop:* 7 khaane side-by-side: New → Contacted → Qualified → Visit Booked → Visit Done → Booked → Lost. Har khaane ke upar naam + ginti. Lead card: naam ke pehle akshar wala gol ghaira (avatar), naam, budget chip, source chip, umar. Card ko kheench kar (drag) ya button se agle khaane me daalna.
- *Phone:* Khaane upar-neeche (ek khaana = ek hissa), ya side-scroll; stage badalne ka button har card par ("Aage Badhao ▸") — drag phone par mushkil hota hai, isiliye button lazmi (≤3 tap rule).

**A4. Lead Detail (ek lead ki poori file)** — DEMO-ME-HAI (basic) → BANEGA (poora)
- *Upar se neeche:* (1) Naam + garam-batti + score number (jaise "82 — HOT"). (2) Do bade button: "Call Karo" + "WhatsApp". (3) Jaankari card: phone, budget, BHK, locality, source, kab aayi. (4) Stage badalne ke button (7 chhote gol button, abhi wala bhara hua). (5) Note likhne ka dabba + voice-note button (mic icon — bol ke note, M13). (6) Poori history neeche: kab call hui, kab message gaya, kab visit book hui — time ke saath, purana neeche.
- *Phone:* Call/WhatsApp button neeche chipke hue (sticky) — angutha wahin hota hai.

**A5. Calendar / Visits (aane wali visits)** — DEMO-ME-HAI (Upcoming Visits panel)
- *Upar se neeche:* Aaj / Kal / Is hafte ke hisse. Har visit: time (bada), naam, property, map pin button, "Visit Ho Gayi" tick button. No-show par "Dobara Time Do" button.

**A6. Listings Manager (property badalna)** — BANEGA (M0 CMS — Payload)
- Agent/owner ke liye: property ki list, har ek par "Badlo" button → photo badlo, price badlo, "Sold" karo. Price badalte hi purani price history me jaati hai (price-drop alert L8 ke liye). **Galat price ka guard:** price khaana khaali = website par "Price on Request" dikhega, andaaz ki price kabhi nahi.

**A7. Chat Inbox (Shared WhatsApp — Chatwoot)** — BANEGA (M8)
- *Desktop:* 3 hisse — baayein chat list (naam, aakhri message, samay, garam-batti), beech me chat, daayein lead ki jaankari (budget, stage, note). *Phone:* pehle list, dabate hi chat poori screen.
- Har chat ke upar "kis agent ke paas hai" dikhta hai (assign). Agent chhod de to chat company ke paas rehti hai (P10 ka ilaaj).

#### OWNER / ADMIN SIDE (malik — phone + desktop dono)

**O1. Owner Dashboard (roz ki ek-nazar screen)** — DEMO-ME-HAI (KPI cards) → BANEGA (poora)
- *Upar se neeche:* (1) 4 bade number-card (KPI): Aaj ki Enquiry · Garam Leads · Aaj ki Visits · Is Mahine ki Bookings. (2) **Lead Leak Meter bada card:** "₹X phansa hai" (bina-call leads + no-show + bina-follow-up purani — L13). (3) "Call Nahi Hui" list (agent-wise). (4) Pipeline ka chhota graph (kaunsi stage par kitni leads atki). (5) Aane wali visits (3 din). (6) Source-wise chhoti table: kaunsi reel/ad se kitni enquiry/visit.
- *Phone:* KPI card 2×2 grid, Leak Meter poori chaudai sabse upar-neeche.
- *Desktop:* KPI 4 ek line me, neeche 2 column (graph baayein, visits daayein).

**O2. Reports (mahine ki report)** — BANEGA (M10)
- Ek page: Enquiries (source-wise) → Qualified → Visits (book/hui/miss) → Bookings → **Cost per Visit** (L12) → sabse achhi reel + kyun → agle mahine ka plan. "PDF Bhejo/Download" button. Vanity (likes) headline kabhi nahi.

**O3. Team / Agent Settings** — BANEGA
- Agent list: naam, phone, kitni leads, aakhri login. "Naya Agent Jodo" (mobile par invite link). "Login Band Karo" (naukri chhodne par — data company ke paas). Lead baantne ka niyam chunna (round-robin / locality-wise — L15).

**O4. Feature Toggles (switch-board screen)** — BANEGA (Phase 2)
- Har feature ek line: naam, chhoti samajh ("WhatsApp auto-reply — enquiry par 60 sec me jawab"), ON/OFF switch daayein. Jo package me nahi, wo "Locked — upgrade karein" dikhega (error kabhi nahi). Har badlav par "kisne kab badla" history neeche (audit log).

**O5. Connect Screen (WhatsApp/Website jodna)** — BANEGA (onboarding)
- Bade saaf kadam: "1. WhatsApp Connect Karo → 2. OTP Dalo → 3. Ho Gaya" — technical shabd bilkul nahi. Har kadam par tick lagta jaata hai. Secret key daale to screen khud mana karegi ("ye wali key nahi chalegi" — Shivaaye `backend.js:531` pattern).

**O6. Settings (company ki jaankari)** — BANEGA
- Company naam, logo, phone, address, RERA number, office time (visit slots isse bante hain), chhutti wale din. Ye jaankari website + messages me apne aap jaati hai — ek jagah badlo, sab jagah badla.

#### SUPER ADMIN SIDE (hum — agency; sirf Phase 2/3)

**S1. Clients List** — Naam, area, plan, status (trial/active/paused), join date, aakhri login. Har line par "Panel Kholo" (support-enter — audit log ke saath).
**S2. Paisa Board (MRR)** — Har client se kitna aana hai/aaya, renew kab; upar ek bada number: kul MRR. Overdue laal.
**S3. Connect Status** — Kis client ka WhatsApp/website/domain connected, kis ka pending (amber).
**S4. System Health** — Messages gaye/failed, server up/down, database kitna bhara, aakhri error. **Yahan kisi client ki lead ki personal detail NAHI dikhegi** (DPDP rule — Super Admin business chalata hai, leads nahi dekhta).

**Screen ginti ka hisaab:** Customer 9 (C1–C9) + Agent 7 (A1–A7) + Owner 6 (O1–O6) + Super Admin 4 (S1–S4) = **26 screens**. Inme se DEMO-ME-HAI: C1, C2, C3, C4, C5, C6, C8, A2, A3, A4(basic), A5, O1(basic) = 12. BANEGA: baaki 14 (Phase 1: C7, A6, A7, O2, O3, O5, O6 · Phase 2: A1, O4, S1–S4 basic · Phase 3: poora Super Admin).

### 11.2 PER-MODULE PLACEMENT (M0–M19) — Har module kahan dikhega, kaisa dikhega, kaun dekhega, kab dikhega

**Pehle 3 aam niyam (har module par laagu):**
1. **Role se dikhna:** Customer ko sirf customer wali cheez; Agent ko apni leads; Owner ko sab + report; Hum (Super Admin) ko sirf business number. Role switch ko ulta nahi kar sakta — agent ko paisa/report kabhi nahi dikhega, toggle ON ho tab bhi (§4.3).
2. **Toggle OFF = gayab, error nahi:** Section/tab bilkul nahi dikhega (khaali dabba nahi); purana link khule to dostana page ("ye seva abhi uplabdh nahi — sampark karein: [number]"); data padhna/export hamesha khula, naya likhna band (L14).
3. **Phone pehle:** Har cheez pehle 390px phone par sahi, phir desktop. Tap target ≥44px, body text ≥14px.

| # | Module | Kahan dikhega (screen + jagah) | Kaisa dikhega (layout) | Kaun dekhega | Kab dikhega (trigger) |
|---|---|---|---|---|---|
| M0 | Website + Listings | C1 Home (featured cards), C2 Projects List, C3 Project Detail, C6/C7 calculators | Card: photo upar (12px gol), naam bold, location grey pin ke saath, price brand-rang bold ya "Price on Request", RERA 12px grey neeche. Filter chips upar | Sab (bina login) | Hamesha (website live = dikhta hai) |
| M1 | Lead Capture | Customer ko dikhta hi nahi — peeche chalta hai. Owner ko O1 me "aaj ki enquiry" number me dikhta hai | Form (C4) + WhatsApp click + Meta form — sab ek jagah CRM me entry | System (auto) | Enquiry aate hi (0 second) |
| M2 | 60-Sec WhatsApp Reply | C9 — customer ke WhatsApp me pehla message. Agent ko A7 chat me wahi message dikhta hai | Template message: namaste + jaankari + brochure link + "Visit ka time chunein?" (button-link) | Customer + Agent | Enquiry ke 60 sec ke andar (L3) |
| M3 | CRM Pipeline | A3 Board (7 khaane), A2 Inbox (list roop) | Card: avatar-gol, naam, budget chip, source chip, umar, garam-batti. Stage badalna: drag (desktop) / "Aage Badhao" button (phone) | Agent (apni), Owner (sab) | Login ke baad hamesha |
| M4 | Call Task + Assignment | A1 Morning list me sabse upar, A4 me "Call Karo" button, agent ke WhatsApp par task message | Task card: "Rakesh ko call karo — ₹60L, Mansarovar" + Call button. Call hua = tick | Agent (apna task), Owner (kisne call kiya/na) | Nayi lead aate hi (L15 baantne ka niyam) |
| M5 | Visit Booking | C5 Booking page; agent ko A5 Calendar me; customer ko C9 confirmation | Calendar + time-button grid; bhara time grey. Confirmation: date-time + map pin | Customer (book kare), Agent/Owner (dekhe) | Customer link khole tab |
| M6 | Reminders + No-show Rescue | C9 WhatsApp messages; agent ko A5 me "reminder gaya" tick | T-24h: "Kal 11 baje visit hai, ye raha map pin". T-2h: "2 ghante me milte hain". No-show: "Aaj aana nahi hua? Kal ka time rakhein?" | Customer | Visit time se 24h/2h pehle; no-show par usi shaam (L4) |
| M7 | 7-Touch Drip + Revival | C9 WhatsApp (customer ko); agent ko A4 history me "Day 5 message gaya" | 7 template messages, har ek alag angle (L2). Revival: purani leads ko 30–60 din ki series | Customer (message), Agent (history) | Din gin ke (Day 0/2/5/10/15/21/30); STOP = turant band |
| M8 | Shared WhatsApp Inbox | A7 Chat Inbox (3-hissa desktop, list→chat phone) | Baayein chat list, beech chat, daayein lead jaankari. Upar "kis agent ke paas" | Agent team + Owner | Login ke baad hamesha |
| M9 | Behaviour + View Alert + Score | Agent ko A4 me score number + garam-batti; alert A1 ke upar laal patti + WhatsApp task | "82 — HOT" batti; alert card: "Rakesh ne villa 4 baar dekha — abhi call karo" | Agent/Owner | 3+ view/7 din par alert (L7); score har harkat par badalta hai (L1) |
| M10 | Dashboard + Leak Meter + Report | O1 Dashboard (KPI cards + Leak Meter bada card), O2 Reports page | KPI: 4 number-card. Leak Meter: ek bada number "₹X phansa hai" + 3 chhoti wajah line. Report: ek-page table + PDF button | Owner (sirf) | Login par; report mahine ke aakhir |
| M11 | Review Engine + GBP | Customer ko C9 message; owner ko O1 me "naya review" khabar | Deal ke 2–3 din baad: "Google par review dein" + link. Bura review = owner ko pehle WhatsApp khabar | Customer + Owner | "Booked" stage ke 2–3 din baad (L10) |
| M12 | Morning Guide | Agent ke WhatsApp par subah 9 baje message + A1 screen wahi list | "Aaj pehle Rakesh ko call karo (garam hai). 2 leads ko 24h se call nahi hua." — 3–5 naam, Call button-link | Agent (+ Owner ko summary) | Roz subah 9:00 (L8 ranking) |
| M13 | Voice-Note → Note | A4 Lead Detail me mic button; note history me text + audio dono | Bolne ke baad: "Note ban gaya ✓" + text dikhta hai, saath me chhota play-button (asal awaaz) | Agent | Agent voice note bheje tab (Phase 2 pilot-test) |
| M14 | Inventory Matching | Customer ko C9 message; agent ko A4 history me "nayi property ki khabar gayi" | "Aapke budget me nayi 2BHK aayi hai — dekhein?" + listing link | Customer + Agent | Nayi listing live / price gire tab (L8-matching) |
| M15 | CP Module (Phase 3) | Alag CP login screen: property list (sirf dikhana), "meri lead" form, commission hisaab | Builder ka CP dashboard: har CP ki leads + commission table | Builder + CP dealers | CP login kare tab |
| M16 | Portal Lead Parser (Phase 3) | Customer/agent ko dikhta nahi — portal lead A2 Inbox me "Portal-99acres" tag ke saath aa jaati hai | Aam lead line jaisi hi, source chip alag rang | System (auto) | Portal email aate hi (best-effort) |
| M17 | Super Admin | S1–S4 screens (sirf hum) | Clients table, MRR bada number, connect tick/amber, health card | Hum (agency) | Hum login karein tab |
| M18 | Social/Reels Calendar (Phase 3) | Owner screen: mahine ka calendar grid, har din par reel/post ka card | Card: thumbnail + caption + RERA tick. "Post Karo" button | Agency + Owner (dekhe) | Calendar khole tab |
| M19 | Backup + Export | O6 Settings me "Data Download Karo" button; roz ka backup peeche chalta hai (dikhta nahi) | Ek button → CSV file download. Backup ki haalat O6 me ek line: "Aakhri backup: kal raat 2:00 ✓" | Owner | Button dabane par; backup roz raat |

---

### 11.3 USER FLOWS — 5 main raaste, kadam-dar-kadam

Har flow me teen cheez saaf hai: **kaun kya karega · screen par kya hoga · system peeche kya karega.**

#### FLOW 1 — Customer: Enquiry → Visit → Deal (sabse bada flow)
| Kadam | Kaun | Screen par kya hoga | Peeche system kya karega |
|---|---|---|---|
| 1 | Customer | Reel se website (C1) → project card (C2) → detail (C3) | Umami ginata hai kaunsi property dekhi (M9 ka data) |
| 2 | Customer | Form bharta hai (C4) ya WhatsApp dabata hai | Lead banti hai (M1), source tag lagta hai (L6), duplicate check (L5), score banta hai (L1) |
| 3 | System | Customer ke WhatsApp me jaankari + brochure (C9) | 60-sec timer (L3); agent ko task (M4, L15) |
| 4 | Agent | Call karta hai (A4 se), stage "Qualified", note likhta hai | Score update (baat hui = +20); drip ka Day-2 roka jata hai jab tak baat chal rahi ho (proposed niyam) |
| 5 | Customer | Booking link se Sunday 11 baje chunta hai (C5) | Slot lock (L13-guard); CRM stage "Visit Booked"; reminders schedule (L4) |
| 6 | System | T-24h + T-2h reminder (C9) | Template message queue se jata hai |
| 7 | Agent | Visit ke baad "Visit Done" + note (A5/A4) | Follow-up drip Day 2/4/7 schedule (L2 ka visit-wala roop) |
| 8 | Agent+System | Deal pakki → "Booked" | Malik ko khabar; 2–3 din baad review message (L10); source-report me ye booking usi reel ke naam |
| 8b | (Agar no-show) | Customer ko shaam ko "Kal ka time rakhein?" (C9) | L4 no-show chain; doosri baar no-show = score gira (L1) |

#### FLOW 2 — Agent: Subah ki guide → Call → Visit
| Kadam | Kaun | Screen par kya hoga | Peeche system kya karega |
|---|---|---|---|
| 1 | System | Subah 9:00 agent ke WhatsApp par Morning Guide (C9/A1) | L8 ranking: garam pehle, bina-call upar, aaj ki visits |
| 2 | Agent | Pehli lead par "Call" dabata hai (A1/A4) | Call ka time likh jaata hai (response-time naapa jata hai — Scoreboard) |
| 3 | Agent | Baat karke stage badalta hai, ek line note (ya voice-note M13) | Score/stage update; agla follow-up date banta hai |
| 4 | Agent | Visit se pehle A5 me map pin dabakar raasta dekhta hai | T-2h reminder customer ko pehle hi gaya hota hai |
| 5 | Agent | Visit ke baad tick + note | System follow-up schedule karta hai; owner dashboard (O1) me number badal jaata hai |

#### FLOW 3 — Owner: Report dekhna (Monday subah, 2 minute)
| Kadam | Kaun | Screen par kya hoga | Peeche system kya karega |
|---|---|---|---|
| 1 | Owner | O1 kholta hai: 4 KPI number + Leak Meter "₹X phansa" | Raat bhar ka data gin ke taiyaar |
| 2 | Owner | "Call Nahi Hui" list dekhta hai — kis agent ki kitni | L16 escalation: 24h bina call wali pehle se laal |
| 3 | Owner | Source table: "Mansarovar reel se 14 enquiry, 5 visit" | L6 source tag + L12 cost-per-visit hisaab |
| 4 | Owner | Mahine ke aakhir O2 se PDF report download/share | Wahi numbers, ek page me band |

#### FLOW 4 — Naya client onboarding (pehli enquiry tak)
| Kadam | Kaun | Screen par kya hoga | Peeche system kya karega |
|---|---|---|---|
| 1 | Client (Owner) | Signup: naam, mobile, area (O5) | Account banta hai, pilot shuru |
| 2 | Client + Hum | Connect screen: "WhatsApp Connect Karo → OTP Dalo → Ho Gaya" (O5) | Meta account judta hai; 3 template approval ke liye jaate hain (time UNVERIFIED U1) |
| 3 | Hum | Website/listings lagti hain (C1–C3) ya client ki purani website par booking link/QR lagta hai | Form → CRM jod (M1) |
| 4 | Client | Agent invite: mobile par link → agent login (A1) | Agent role banta hai (sirf apni leads) |
| 5 | Hum + Client | **Pehli test enquiry** khud daalte hain — poora Flow 1 chal ke dikhta hai | Sab jod test hote hain (Guardian check §6.4) |
| 6 | Client | "Live" — asli enquiry aana shuru | Roz ka backup + health check chalu (M19) |

#### FLOW 5 — Dead lead revival (purani list jagana)
| Kadam | Kaun | Screen par kya hoga | Peeche system kya karega |
|---|---|---|---|
| 1 | Hum | Client ki purani Excel/WhatsApp list import (O6/admin) | Duplicate saaf (L5), source tag "Purani List", score purana wala |
| 2 | System | Leads ko baantna: garam-gayi-hui (kabhi visit ki thi) pehle, phir baat-hui, phir sirf number wali | L9 revival sequence: 30–60 din me 7–12 halke messages, har ek alag angle |
| 3 | Customer | Jawab deta hai ("abhi bhi dhoondh raha hoon") | Lead turant HOT ki taraf, agent ko task + Morning Guide me sabse upar |
| 4 | Agent | Call → Flow 1 ke kadam 4 se aage | Revival drip us lead ke liye band (baat chal padi) |
| 5 | Owner | O1 me dikhta hai: "Purani list se 18 wapas jaagi" | Revival ka number alag ginna (pilot proof) |

### 11.4 LOGIC / ALGORITHM REGISTER — Machine ke saare niyam ek jagah

**Algorithm (machine ke faisle ke niyam) matlab:** "agar ye ho, to wo karo" wali sochi-samjhi list. Neeche **16 logics (L1–L16)** hain — har ek ka naam, kaam, exact number/niyam, kab chalega, galat hone par kya hoga. Jahan number research se hai wahan source likha hai; jahan hamara banaya hua hai wahan **(proposed)** likha hai — proposed number pilot me naap ke pakka hoga.

| # | Logic ka naam | Kaam (kya karta hai) | Niyam / exact number | Kab chalega | Galat hone par kya hoga |
|---|---|---|---|---|---|
| L1 | **Hot/Warm/Cold Score** | Har lead ko 0–100 number: garam pehle call ho | Budget price se milta **25** + "1–3 mahine me lena hai" **20** + call par baat hui **20** + source achha (website/referral > portal) **20** + WhatsApp reply/brochure download **15** (Kisslead published weights — FULL_LEAD_OS §4.1). **70+ = HOT, 40–69 = WARM, <40 = COLD.** Visit book = seedha HOT (proposed). Do no-show = ek darja neeche (proposed) | Lead bante hi + har nayi harkat (reply/visit/note) par dobara ginna | Score galat nikle to agent khud stage/tag badal sakta hai — insaan ka faisla machine se upar. Score kabhi lead ko chhupata nahi, sirf order deta hai |
| L2 | **7-Touch Follow-up (Drip)** | Jo turant na kharide, use 30 din me 7 baar halka message | **Day 0** jaankari+brochure+visit sawaal · **Day 2** price sheet · **Day 5** locality ki achhai · **Day 10** testimonial · **Day 15** EMI jaankari · **Day 21** visit bulawa · **Day 30** "abhi bhi dhoondh rahe ho?" (FULL_LEAD_OS §4.2). Phir "Long-term": mahine me 1 halka message (proposed). **STOP/"mat bhejo" = turant band (DPDP)** | Lead "Qualified" ke baad deal na ho tab; visit ke baad Day 2/4/7 wala chhota roop | Message fail (number band) = lead par "number galat" tag, drip band, agent ko note. Template reject = message rukega, purana approved template chalega |
| L3 | **60-Second Auto-Reply Timer** | Enquiry aate hi turant pehla jawab | **60 second ke andar** WhatsApp template message (hamara vaada — pilot metric §5.1). 5-min rule ka data: 5 min me jawab = 30 min wale se **21× zyada qualify** (MIT/InsideSales, 1.25M leads — OUT_OF_BOX §0); 10 min me contact = ~22% visit rate, 1 ghante baad ~7% (FULL_LEAD_OS §0) | Har nayi enquiry par (form/Meta/GBP) | WhatsApp API down = message queue me ruka rahega, up hote hi jayega; agent ko task phir bhi turant milega (call wala raasta band nahi) |
| L4 | **No-show Reminder Chain** | Visit par banda aaye; na aaye to dobara pakdo | Reminder **T-24h** aur **T-2h** (FULL_LEAD_OS §2). Visit time ke **30 min baad** agent "Visit Done" na kare to auto message: "Kal ka time rakhein?" (FULL_LEAD_OS §4.3). **2 baar no-show = Warm se Cold** + agent note. Reminder se no-show 40–50% kam = **AGENCY CLAIM** (Realatic — pilot me apna number naapna hai, U11) | Visit book hote hi schedule; no-show check visit-time +30 min par | Customer "time badlo" bole to nayi date book hogi, purani cancel — dono ka record rahega. Galat time-zone ka jaal: saare time **IST** me (Pinkwall fix round me UTC bug pakda gaya tha — 00:00–05:29 IST wala) |
| L5 | **Duplicate Lead Detection** | Ek banda = ek hi lead file | **Phone number = pehchan.** Nayi enquiry ka number purani lead se mile to nayi lead NAHI banti — purani me naya note + naya source judta hai, agent ko khabar "ye banda pehle bhi aaya tha" (FULL_LEAD_OS §4.4). Number pehle saaf hota hai: +91 hatao, 10-digit banao, 6–9 se shuru hona chahiye (Pinkwall fix-round validation) | Har nayi enquiry + purani list import par | Ek hi parivar ka shared number ho to agent haath se alag lead bana sakta hai (note ke saath) — machine rokegi nahi, sirf chetayegi |
| L6 | **Source Tagging** | Har lead par "kahan se aayi" ka tag — bina tag lead andar nahi | Tag list: `Reel-<mahina>-<property>` / `Meta-Ad` / `Google-GBP` / `Website` / `Portal-99acres` / `Walk-in` / `Referral` / `Purani-List` (FULL_LEAD_OS §4.5). Form me source apne aap lagta hai (link me chhupa hota hai — UTM). Bina tag wali lead system me ghus hi nahi sakti | Lead bante hi (auto) | Tag na mile to "Unknown" tag lagega + owner report me alag line dikhegi — taaki pata chale kitni leads ka source pata nahi (chhupaya nahi jayega) |
| L7 | **Listing-View Alert** | "Rakesh ne villa 4 baar dekha — abhi call karo" | **Ek lead + ek property + 3 ya zyada view, 7 din ke andar** → agent ko alert (OUT_OF_BOX Rank 2 ka proposed threshold — pilot me naap ke pakka karna hai). View ginna: Umami page-view + lead ki pehchan form bharne ke baad hi (cookie-free — DPDP-safe, OUT_OF_BOX Rank 1) | Teesra view hote hi (Phase 2) | Galat alert (agent khud dekh raha ho) = agent "ignore" dabayega; 3 ignore ke baad us property ka threshold 5 ho jayega (proposed). Alert kabhi customer ko nahi jata |
| L8 | **Morning Guide Ranking** | Roz subah "pehle kisko call karo" ki list ka order | Order (upar se): **(1)** Kal garam hui leads (L7 alert wali) **(2)** HOT score wali bina-call **(3)** 24h+ se bina-call (purani pehle) **(4)** Aaj ki visits ki taiyaari **(5)** WARM jinka follow-up aaj hai. List me **3–5 naam** hi (zyada = agent padhega nahi — proposed). Subah **9:00** baje (FULL_LEAD_OS §10.18: raat 10 ke baad agent ko notification nahi) | Roz 9:00 (n8n schedule) | Koi lead na ho to message nahi jayega (khaali message = spam). Galat order lage to agent apni marzi se call kare — guide salah hai, hukm nahi |
| L9 | **Dead-Lead Revival Sequence** | Purani chup leads ko jagana | 90+ din purani lead → **30–60 din me 7–12 messages**, har ek alag angle (nayi price, nayi property, locality khabar) (OUT_OF_BOX Rank 4). Order: pehle wo jinhone kabhi visit ki thi, phir baat hui wali, phir sirf number wali (proposed). Data: purani lead **5–10× sasti, 3–4× zyada convert** (HousingWire); saaf sequence dormant list ka **5–15%** jagata hai (OUT_OF_BOX §2 Rank 4 — pilot me naapna hai) | Purani list import ke baad batch-wise (ek din me sabko nahi — proposed: roz 50–100) | Jawab aate hi revival band, lead HOT ki taraf + agent task. STOP = hamesha ke liye band. Number band = tag + band |
| L10 | **Review Engine Timing** | Khush customer se Google review maangna | Deal "Booked" ke **2–3 din baad** ek WhatsApp: review link ke saath (FULL_LEAD_OS §2 step 11). Ek hi baar maangna, doosri baar sirf agar pehli baar koi jawab na aaya ho to 7 din baad halka sa (proposed). Bura review aaye to **pehle owner ko khabar**, jawab owner dega. **Review kharidna/banana kabhi nahi** (NEVER list) | "Booked" stage ke 2–3 din baad | Customer mana kare to dobara kabhi nahi. Galat link = pehle se test kiya hua link hi chalega (QA checklist §6.4) |
| L11 | **EMI Calculation** | Mahine ki kist nikaalna | Formula: **EMI = P × r(1+r)^n ÷ ((1+r)^n − 1)** jahan P = loan rakam (price − down payment), r = saal ka byaaj ÷ 12 ÷ 100, n = saal × 12. Byaaj ka default number page par saaf likha hoga ("andaaz 8.5% — bank se confirm karein") — bina likhe number nahi chalega (proposed default, client ke bank rate se badlega). Check: ₹68L price, 20% down, 8.5%, 20 saal = **₹47,210** (demo me verified). Khali input = purana example chalega, "₹NaN" kabhi nahi | Slider badalte hi (live) | Galat input (0 saal, 0% se neeche) = purani sahi value par ruk jayega + chhoti laal line "sahi number daalein" |
| L12 | **Cost-per-Visit Report** | Asli number: ek site visit ki cost kitni padi | Formula: **(mahine ka ad kharcha + hamari fee) ÷ (us mahine hui visits)** (FULL_LEAD_OS §4.6). CPL (ek lead ki cost) headline NAHI hoga. Report ke number: enquiries → qualified → visits (book/hui/miss) → bookings → cost per visit → sabse achhi reel | Mahine ke aakhir (O2) + O1 me hafte ka chhota roop | Ad kharcha client na de to formula me sirf hamari fee lagegi + report me saaf likha hoga "ad kharcha shaamil nahi" — aadha number poora nahi dikhega |
| L13 | **Visit Slot Conflict / Double-Booking Guard** | Ek time par do customer kabhi nahi | Booking tool slot lock karta hai: ek slot book = doosre ko band (grey). **Beeta time book nahi hoga** (past-time reject — Pinkwall fix round). Ek agent ek time par ek hi visit (proposed). Saare time **IST** me ginne honge (UTC bug wala jaal yaad rakho). Do customer ek saath dabayein to pehle wala jeetega, doosre ko "ye time bhar gaya, dusra chunein" | Booking ke pal (real-time) | Tool down (Cal.diy risk §8.1-5) = backup raasta: WhatsApp par time confirm + CRM me haath se entry. Guard fail ho jaye to dono ko confirmation nahi jayega — agent ko alert jayega pehle |
| L14 | **Toggle OFF Behaviour (har module par)** | Switch band = feature gayab, data safe, error kabhi nahi | 4-layer order: **Kill → NEVER → Entitlement → Client setting → Branch setting → Release ring → Default** (§4.3). OFF par: tab/section gayab (khaali dabba nahi), purana link = dostana page, naya likhna band (`feature_off` jawab + audit), **padhna/export hamesha khula**, queue me naya message nahi, purani queue ruki rahegi (delete nahi). WhatsApp OFF = bot/reminder queue me rukenge (PENDING_META), ON hote hi wahi se chalenge | Toggle badalte hi (seconds me, bina naya code) | Galti se OFF ho jaye to audit log se pata chalega kisne kab kiya; ON karte hi sab waisa ka waisa (data kabhi delete nahi hua tha). NEVER list wali cheez ON ho hi nahi sakti |
| L15 | **Lead Assignment (baantne ka niyam)** | Nayi lead kis agent ko jaye | Owner setup par chunta hai: **(a)** ek agent = use hi, **(b)** round-robin (baar-baari), **(c)** locality-wise (jo agent us area ka) (FULL_LEAD_OS §4.7). **Purani lead dobara aaye to usi agent ko** jisne pehle baat ki thi (L5 ke saath). Agent chhutti par ho to owner use "pause" karega — lead agle ko jayegi (proposed) | Lead bante hi | Agent jawab na de to L16 escalation chalega. Galat agent ko gayi to owner ek tap me badal sakta hai (history me likh jayega) |
| L16 | **Lead Age / Escalation (agent ne reply nahi kiya to owner ko kab khabar)** | Koi lead bina call ke mare nahi | Nayi lead: agent ko turant task (L15). **20 min** me call ka rule (FULL_LEAD_OS §2 step 4 — proposed SLA, pilot metric: 1 ghante me call ≥70%). **1 ghanta** bina call = agent ko dobara yaad (proposed). **24 ghante** bina call = owner ke dashboard (O1) me laal + Morning Guide me upar (L8). Raat 10 ke baad agent ko notification nahi — subah ki list me aayegi (FULL_LEAD_OS §10.18). HOT lead par 1 ghanta bina call = owner ko seedha WhatsApp khabar (proposed) | Ghadi ke hisaab se (har ghante check — proposed) | Agent call karke note likhe to ghadi band. Galat alarm (call ho gayi par note nahi) = agent ek tap me "call ho gayi" dabayega — system insaan ki baat manega, record me likh jayega |

**Logics ginti:** L1–L16 = **16 logics**. Inme se research-sourced number wale: L1 (Kisslead weights), L2 (7-touch din), L3 (21× study), L5/L6/L12/L15 (FULL_LEAD_OS rules), L9 (HousingWire numbers), L11 (EMI formula + verified example), L14 (§4.3 architecture). Proposed (pilot me pakke honge): L7 threshold (3 view/7 din), L8 list size (3–5), L9 batch (50–100/roz), L10 doosri baar ka niyam, L13 ek-agent-ek-visit, L16 ke 1-ghanta/24-ghante wale kadam.

---

### 11.5 DATA FLOW — Har module ka data kahan se aata hai, kahan jaata hai

**Ek niyam sabse upar:** Phase 1 me data **client ke apne server** par rehta hai (uske naam ka VPS). Phase 2/3 (Raasta 1) me har table par `client_id` (kis client ka) + `branch_id` (kis branch/office ka) + RLS taala (§4.1). Hamare VM par client ka data kabhi nahi rehta.

**Mukhya tables (daftar ke khaane) aur unka flow:**

| Table | Isme kya hai | Data aata kahan se | Data jaata kahan |
|---|---|---|---|
| `leads` | Naam, phone, budget, BHK, locality, source, stage, score, agent, `client_id`, `branch_id` | Form (C4) / Meta form / GBP / portal parser (M16) / purani list import | CRM board (A3), Morning Guide (L8), report (L12), export (M19) |
| `lead_activities` | Har harkat: call hui, note, stage badla, message gaya — kisne, kab | Agent ke tap (A4), system ke auto-kaam | Lead Detail history (A4), audit (jhagde me saboot) |
| `properties` (listings) | Naam, price (ya khaali = "Price on Request"), size, RERA, photos, purani price history | Owner/CMS (A6) | Website (C1–C3), matching alert (L8/M14), price-drop alert |
| `visits` | Lead, property, date-time, status (book/hui/miss), agent | Booking page (C5) / agent haath se | Calendar (A5), reminders (L4), report (visits ginna) |
| `messages` (queue + history) | Kaunsa template, kisko, kab gaya, haalat (gaya/ruka/failed) | Drip (L2), reminder (L4), revival (L9), review (L10) | Chatwoot inbox (A7), lead history (A4) |
| `listing_views` | Kaunsi property, kitni baar, kab (lead pehchana ho to lead-id) | Website (Umami events) | View alert (L7), score (L1 ka behaviour hissa — Phase 2) |
| `feature_flags` + `flag_overrides` | Kaunsa switch, kiske liye ON/OFF, kisne kab kyun | Owner (O4) / Super Admin (kill switch) | Har screen ka `featureOn()` sawaal (L14) |
| `audit_log` | Toggle badlav, support-enter, lead delete — kisne, kab, purana→naya, wajah | Har badlav par auto | Owner/Super Admin ki jaanch (S1 support-enter) |
| `clients` + `branches` | Client ka naam, plan, status; branch = office/site | Signup (O5) / Super Admin | Har table ke `client_id`/`branch_id` se jod |
| `agents` (users) | Naam, phone, role (owner/agent/staff), branch | Invite link (O3) | Assignment (L15), Morning Guide (L8), role-wise dikhna |

**Flow ek line me (lead ki yatra data ke hisaab se):**
Form/WhatsApp → `leads` me entry (source tag L6, duplicate check L5, score L1) → `messages` me 60-sec reply (L3) + agent task (L15) → `lead_activities` me call/note → `visits` me booking (L13 guard) → `messages` me reminders (L4) → drip (L2) → `listing_views` se alert (L7) → report (L12) `leads`+`visits` gin ke. Har kadam par `client_id`+`branch_id` saath chalega — ek client ka data dusre ko kabhi nahi (isolation test §4.2 har release par).

**Backup flow:** Roz raat `leads`+`visits`+`messages`+`properties` ki copy → server par + hafte me ek copy client ke Google Drive par. Restore test mahine me ek baar (sirf backup banana kaafi nahi — R10).

---

### 11.6 HAR MODULE — "Galat kya ho sakta hai" (mistakes-first, 1–2 line har ek)

| # | Module | Galat kya ho sakta hai | Rok (guard) |
|---|---|---|---|
| M0 | Website + Listings | Galat/andaaz ki price ya RERA number live ho gaya; render ko asli photo samjha gaya | Price sirf written list se, khaali = "Price on Request"; render par "Artist's Impression" label lazmi (R2) |
| M1 | Lead Capture | Form aaya par CRM me entry nahi bani (lead kho gayi) | Roz lead-count match (form count vs CRM count) + synthetic test lead (R4) |
| M2 | 60-Sec Reply | Galat property ki jaankari chali gayi; template reject ho gaya | Template pehle Meta se approve + client se padhwa ke haan; property-id lead ke saath bandha |
| M3 | CRM Pipeline | Agent stage badalna bhool gaya — board jhootha dikhta hai | Morning Guide + owner ki "call nahi hui" list; stage bina badle lead umar ke saath laal |
| M4 | Call Task | Task galat agent ko gaya; call hui par record nahi | L15 niyam owner chunta hai; "call ho gayi" ek-tap; L16 escalation |
| M5 | Visit Booking | Double-booking; beeta time book; Cal.diy toot gaya | L13 slot lock + past-time reject + IST; backup raasta WhatsApp confirm (R5/R14) |
| M6 | Reminders | Reminder galat time par (UTC bug); zyada reminder = customer pareshan | Saare time IST; sirf 2 reminder (T-24h/T-2h) — isse zyada kabhi nahi |
| M7 | Drip + Revival | STOP ke baad bhi message gaya (DPDP todna); spam lagne se number ki quality giri | STOP = turant band (L2); sirf enquiry walo ko; batch chhota (L9) |
| M8 | Shared Inbox | Agent ne galat chat me galat jawab diya; chat galat bande ko assign | Assign dikhta hai upar; owner sab dekh sakta hai; template jawab pehle se taiyaar |
| M9 | Behaviour + Alerts | Galat garam alert (agent khud dekh raha tha); score par andha bharosa | Agent "ignore" dabaye to threshold badhe (L7); score salah hai, agent ka faisla upar |
| M10 | Dashboard + Leak Meter | Galat number = owner ka bharosa gaya; "₹ phansa" ka hisaab jhootha laga | Number ke peeche wajah line dikhegi (kitni bina-call × andaaz value — value ka andaaz owner ke saath tay, proposed); numbers triple-match (§6.1) |
| M11 | Review Engine | Galat bande ko review maanga (naraz customer); bura review pehle public ho gaya | Sirf "Booked" walo ko; bura review pehle owner ko khabar; review kharidna NEVER |
| M12 | Morning Guide | List galat order me; roz ek jaisa message = agent padhna band | L8 ranking data se; 3–5 naam hi; khaali din = message nahi |
| M13 | Voice-Note → Note | Hindi ASR ne shabd galat suna ("55 lakh" ka "15 lakh" ban gaya) | Note ke saath asal audio hamesha; agent ek nazar dekh ke confirm kare (OUT_OF_BOX Rank 5 seema) |
| M14 | Inventory Matching | Galat budget wale ko mehenga option gaya = spam laga | Match sirf budget+locality+BHK teeno mile tab; hafte me 1 se zyada matching message nahi (proposed) |
| M15 | CP Module | CP ne lead chhupa li / commission ka jhagda | Har CP lead par CP ka naam bandha; commission hisaab screen par saaf; lead delete sirf owner |
| M16 | Portal Parser | Portal ne email format badla — parser toota, lead chup-chaap kho gayi | Fail alert (lead-count mismatch R15); best-effort label pitch me saaf; tab tak haath se entry |
| M17 | Super Admin | Humne client ka data bina wajah dekha = bharosa + DPDP risk | Support-enter sirf audit log ke saath; lead personal detail Super Admin me hai hi nahi |
| M18 | Social Calendar | Bina RERA number ke creative post ho gaya | Har creative par RERA slot lazmi (template me bandha); post se pehle checklist tick |
| M19 | Backup + Export | Backup bana hi nahi par sabko lagta hai bana hai; export me dusre client ka data ghus gaya | Restore test mahine me (R10); export par bhi isolation test (L14/§4.2) |

---

**Section 11 khatam.** Iske baad ka order wahi hai jo §9 me hai: founder ke 9 sawalo ke jawab → Product Lock → Design visuals (is section ki screens ke asal design — founder pick karega) → Phase 1 build. Bina founder approval ke koi build shuru nahi hoga.



---

## 12. IMPROVEMENTS + ADDITIONS — Fresh-Eyes Audit (4 Dec 2026)

**Founder order:** "jo jo features jitni bhi cheezein hain, sab dekho — improvements ho sakte hain kya, kuch add aur ho sakte hain kya?" Ye section wahi jaanch hai: har module (M0–M19) ko dobara khola gaya, duniya ke bade players se benchmark kiya gaya, aur jo kami/mauqa mila wo likha gaya. **Pilot client lock hai: Pink Wall Group.** Pinkwall demo ko chheda nahi gaya — ye audit blueprint par hai, demo par nahi.

### 12.1 Benchmark — bade players kya karte hain (Dec 2026, sources ke saath)

| Player | Daam (verified) | Wo khaas cheezein jo humare blueprint me kamzor/missing hain |
|---|---|---|
| **Follow Up Boss** (US, Zillow-owned) | $69/user/mo ($58 annual); Pro $499/10 users; Platform $1,000/30 users — theclose.com review 2026 + vendor pricing (Dec 1, 2026 check) | **Smart Lists** (auto-update hone wali roz ki call list), **Action Plans jo reply aate hi apne aap ruk jaate hain**, FUB Pixel (website par kaun kya dekha — anonymous ko known se jodna), AI Smart Messages/Summaries (agent approve kare tabhi jaaye — assistive, autonomous nahi), **first-to-claim routing** (lead sabko, pehla claim kare), Nov 2026 pilot: home screen par "pehle kisko call karo" list, built-in calling + AI call notes. Source: theclose.com/follow-up-boss-review; realestatetoolkit.ai/tools/follow-up-boss-ai |
| **BoldTrail / kvCORE** (US, Inside Real Estate) | Quote-only (public price nahi); third-party: solo ~$499–750/mo, setup $500–2,000, 12-mo contract — robinflow.com pricing guide (Aug 2026 reports) | All-in-one (IDX website + Smart CRM + marketing + BackOffice commission/accounting), behaviour-triggered Smart Campaigns, **Concierge AI** (khud text karke lead qualify karta hai — Plus/Pro; hamare NEVER list se takraata hai, §12.3 N6 me seema ke saath), **Shilo AI** (recorded call ko 1–5 star grade + role-play), Streams AI mobile app (Mar 2026), HomeSearch AI (bol/ya type karke property search). Source: outnurture.com/blog/boldtrail-vs-out-nurture; aiforrealestateprofessionals.com/guides/does-boldtrail-have-ai |
| **PropSpace** (Dubai/UAE, 2012 se) | AED 220/user/mo, AED 500 min invoice, 12-mo minimum term, no setup fee — propspace.com pricing (Oct 2026) | **Portal syndication**: ek screen se 80+ portals par listing, direct Property Finder API; **Lead repooling**: untouched lead apne aap dusre agent/pool me (rules se); **Contact 360** (ek bande ki poori history ek screen); commission splits + VAT hisaab; RERA Form A/B/F auto-generate; 1,000+ off-plan projects ki database included; **open Leads API + Website API** har customer ko. Source: propspace.com/blog/best-real-estate-crm-dubai; propspace.com/blog/real-estate-crm-pricing-dubai |
| **Zillow Premier/Preferred** (US) | $223/connection major metro, $139 non-major (Zillow stated average); Preferred: 15–40% success fee at closing, FUB lazmi — gtmfolio.com/software/zillow-premier-agent; realestateskills.com review Nov 2026 | **Live call transfer** (buyer ko live agent se jodna — Zillow daava 97% live), buyer ka timeline pehle jaanchna (0–3 / 3–6 / 6–12 mahine), buyer browsing insights agent ko dikhna, **responsiveness standard lazmi** (90 din me ≥25% calls uthani hongi warna lead band), pay-at-closing model (upfront risk zero). Premier band ho raha hai — mid-2027 tak sab Preferred par (Zillow earnings call 4 Nov 2026). |

**Benchmark ka saar:** Duniya ke bade players ki taakat teen cheezon me hai — (1) **behaviour dekhna** (kaun kya dekh raha hai), (2) **agent ki roz ki list khud banana** (Smart Lists / who-to-call-next), (3) **lead ko marne na dena** (repooling, auto-pause drip, responsiveness standard). Hamare blueprint me (1) M9 Phase 2 me hai, (2) Morning Guide (M12) me hai par Smart Lists ka dynamic roop missing hai, (3) repooling bilkul missing hai. Neeche ki list yahi teen khaali jagah bharti hai — bina hamare NEVER niyam tode (AI khud baat kare, guaranteed leads, unofficial WhatsApp — ye sab abhi bhi band).

### 12.2 Har module (M0–M19) — kya missing hai, kya improve hoga

| # | Module | Kami / improvement (fresh-eyes) | Fix kya hoga |
|---|---|---|---|
| M0 | Website + Listings | Filter sirf type (Flat/Villa/Plot) hai — budget/locality filter missing; listing share karne ka "WhatsApp par bhejo" card missing; photo gallery me floor-plan alag se nahi | Budget + locality filter chips; per-listing share-card (photo+price+RERA ek image); floor-plan tab. Effort LOW, Phase 1 |
| M1 | Lead Capture | Form me "kab lena hai" (timeline) sawaal nahi — score ki urgency (20 number) andaze par hai | Ek sawaal jodo: 0–3 / 3–6 / 6–12 mahine (Zillow pattern, §12.3 N12). Effort LOW, Phase 1 |
| M2 | 60-Sec Reply | Message ek hi template — property ke hisaab se brochure alag nahi jata; raat ko aayi lead par "subah call karenge" wali line nahi | Property-wise brochure link; office-hours ke bahar alag template ("subah 10 baje tak call aayegi"). Effort LOW, Phase 1 |
| M3 | CRM Pipeline | Stage badalne par wajah nahi likhti (Lost kyun hua — data nahi banta); bulk action (ek saath kai lead) nahi | Lost par wajah chunna lazmi (budget/time/dusra dealer); bulk tag/stage. Effort LOW, Phase 1 |
| M4 | Call Task | Lead ek agent ko bandhi rehti hai — agent busy/chhutti par lead marti hai (PropSpace repooling missing) | **Repooling rule**: X ghante bina call → lead pool me / dusre agent ko (§12.3 N1). Effort LOW, Phase 1 |
| M5 | Visit Booking | Ek visit = ek banda; parivar ke 2-3 log aane ki jaankari nahi; agent ki availability (chhutti) calendar se judi nahi | "Kitne log aayenge" khaana; agent pause = slot band. Effort LOW, Phase 1 |
| M6 | Reminders | Reminder gaya par customer ne padha ya nahi — pata nahi; "time badlo" ka button nahi, sirf text | Read-status tick (WhatsApp API deta hai); reminder me "Time Badlo" button-link. Effort LOW, Phase 1 |
| M7 | Drip + Revival | **Sabse badi kami:** customer jawab de de to drip rukna blueprint me sirf "proposed" hai — FUB Action Plans ye pakka karte hain. Jawab ke baad bhi Day-10 message gaya = spam | **Auto-pause pakka niyam**: koi bhi reply/call → us lead ka drip turant band, agent task bane (§12.3 N2). Effort LOW, Phase 1 — ye bug nahi, niyam banana hai |
| M8 | Shared Inbox | Chat assign hoti hai par "is chat ka jawab kitni der me gaya" naapa nahi jata; taiyaar jawab (quick replies) ki list nahi | Response-time har chat par; 10 taiyaar jawab (price, location, visit) ek tap me. Effort LOW, Phase 1 |
| M9 | Behaviour + Score | Score ke weights (25/20/20/20/15) Kisslead ke hain — Jaipur pilot ke asal data se kabhi calibrate nahi hue; view-alert threshold (3/7 din) proposed hai | Pilot ke 30 din baad: kaunsi lead deal bani, uske score se weights dobara ginna (calibration din fix). Effort LOW (process), Phase 2 |
| M10 | Dashboard + Leak Meter | Leak Meter ka ₹ hisaab (phansi lead × avg deal value) owner ke saath tay hona baaki hai — galat andaaz = bharosa gaya; "cost per closing" (ek deal ki asal cost) missing | Pehle din owner ke saath avg deal value likhit me tay; **Cost-per-Closing** report jodo (GLOBAL copy-list #7). Effort LOW, Phase 1–2 |
| M11 | Review Engine | Bura review watch changedetection par hai — Google ka apna alert nahi; review maangna sirf WhatsApp se hai | GBP manager access se review notification seedha; SMS/email fallback (listmonk). Effort LOW, Phase 2 |
| M12 | Morning Guide | List static niyam se banti hai — FUB Smart Lists jaise **khud badalne wale filter** nahi ("7 din se baat nahi + budget match + nayi listing aayi") | Smart Lists jodo (§12.3 N3): 5 taiyaar dynamic list, owner apni bana sake. Effort MED, Phase 2 |
| M13 | Voice-Note → Note | Hindi ASR ki galti par agent confirm karta hai — par confirm ka button/flow design nahi hai | Note ke neeche "Sahi hai ✓ / Badlo" do button; bina confirm note score me nahi gina jayega. Effort LOW, Phase 2 |
| M14 | Inventory Matching | Match sirf budget+locality+BHK — price-drop alert ke liye purani price history M0 me hai par alert ka niyam (kitna gira to khabar) tay nahi | Price-drop niyam: ≥2% gira ya ₹50k+ gira (proposed) → dekhi hui leads ko khabar. Effort LOW, Phase 2 |
| M15 | CP Module | CP ko sirf property dikhta hai — uski lead ki haalat (visit hui/deal hui) CP ko nahi dikhti = CP bharosa nahi karega | CP ko apni lead ka stage dikhe (naam chhupa ke nahi — CP ki apni lead hai); commission hisaab (§12.3 N9). Effort MED, Phase 3 |
| M16 | Portal Parser | Parser toote to lead chup-chaap kho jaati hai — sirf count-mismatch alert hai, jo der se pata chalta hai | Roz subah "kal portal se kitni lead aayi" ka auto-check + 0 aaye to turant alert. Effort LOW, Phase 3 |
| M17 | Super Admin | Client ki "health" sirf connect status hai — kaun client system use hi nahi kar raha (churn risk) nahi dikhta | **Client Health Score**: aakhri login + leads par kaam + report khula ya nahi → laal/amber/hara. Effort LOW, Phase 2 |
| M18 | Social Calendar | Calendar hai par reel se aayi lead ka jod (kaunsi reel → kitni lead) calendar par nahi dikhta | Har reel card ke neeche uski lead/visit ginti (source tag se auto). Effort LOW, Phase 3 |
| M19 | Backup + Export | Export CSV hai — par client dusre CRM me jaaye to wahi CSV wahan ghuse, ye kabhi test nahi hua | Ek baar test: apna CSV Krayin ke fresh instance me import karke dekho (exit-proof test). Effort LOW, Phase 1 |

### 12.3 Nayi features (blueprint me nahi thi) — poori list

| # | Nayi feature | Kya hai (simple me) | Kaunsi problem solve karegi | Effort | Value | Phase | Tool verified? |
|---|---|---|---|---|---|---|---|
| N1 | **Lead Repooling / Auto-Reassign** (PropSpace pattern) | Lead ko X ghante (proposed: 4 ghante office-time) call na ho to lead apne aap dusre agent ya shared pool me chali jaati hai; pehle agent ko khabar | P1 (58% leads par baat hi nahi) — agent busy ho to lead marti hai | LOW | HIGH | 1 | Haan — Krayin + n8n rule (dono verified §2.1) |
| N2 | **Drip Auto-Pause on Reply** (FUB Action Plans pattern) | Customer jawab de ya call ho jaaye to us lead ke saare scheduled messages turant ruk jaate hain | Spam ka khatra + agent ki chalti baat me machine ka message ghusna | LOW | HIGH | 1 | Haan — n8n/Krayin workflow (verified) |
| N3 | **Smart Lists** (FUB pattern) | Khud badalne wali list: "7 din se baat nahi", "budget match + nayi listing", "visit ki thi, deal nahi" — roz apne aap banti hai | Agent ko sochna padta hai kisko call kare; Morning Guide static hai | MED | HIGH | 2 | Haan — Krayin saved filters + hamari rule-logic |
| N4 | **First-to-Claim Routing** (FUB pattern) | Garam lead ek saath 2–3 agents ko dikhti hai; jo pehle "Meri hai" dabaye use milti hai (baaki ko band) | Ek agent slow ho to garam lead thandi padti hai | MED | MED | 2 | Haan — Krayin + n8n (race-condition guard lazmi: ek hi jeete) |
| N5 | **Contact 360** (PropSpace pattern) | Ek bande ki poori kundli ek screen: saari leads, visits, chats, notes, deals — parivar ka dusra number bhi joda | Agent ko purani baat yaad nahi rehti; ek hi banda 3 baar enquiry karke 3 lead ban jaata hai (L5 ke aage ka kadam) | MED | MED | 2 | Haan — Krayin contact view config |
| N6 | **AI-Drafted Reply (agent approve kare)** (FUB Smart Messages pattern) | AI jawab ka draft banata hai, agent ek tap me "bhejo" ya badal ke bheje — **AI khud kabhi nahi bhejega** (NEVER list ka AI-chatbot band hi rahega; ye sirf draft hai) | Agent type karne me time khota hai; galat jawab ka risk agent ke haan se rukta hai | MED | MED | 2–3 | Partial — LLM API cost ~₹859–1,352/mo at 300 chats (Dental cost-sheet model, §7.1); pehle rules-based taiyaar jawab (M8 improvement) kaafi hai |
| N7 | **Call Recording + AI Call Summary** (FUB/BoldTrail Shilo pattern) | Call record + text + 2-line summary lead me apne aap | "Baat kya hui thi" koi nahi jaanta; owner quality nahi dekh sakta | HIGH | MED | 3 | Partial — telephony provider (Exotel-type) chahiye, daam UNVERIFIED (U12); consent lazmi (DPDP) |
| N8 | **Portal One-Click Copy Pack** (PropSpace syndication ka India roop) | India me portal API nahi — isliye: ek button se listing ka poora data (photo, price, RERA, description) us format me mile jo 99acres/Magicbricks par paste ho jaaye | Agent har portal par haath se dobara bharta hai; galtiyaan hoti hain | MED | MED | 2–3 | Haan — Payload export (verified); portal API ka vaada NAHI (U3) |
| N9 | **Commission Split Tracker** (PropSpace pattern) | Deal pakki hote hi: kis agent ko kitna, CP ko kitna, GST ke saath — ek table | Commission ka hisaab diary/Excel me; jhagde hote hain | LOW–MED | MED | 2 | Haan — Krayin custom fields |
| N10 | **Document Pack Generator** (PropSpace RERA-forms ka India roop) | Booking form, payment schedule, kagaz ki checklist (registry/loan) — lead ke data se PDF apne aap | Kagaz ka kaam haath se; buyer ko pata nahi kya-kya lagega | MED | MED | 2–3 | Haan — HTML→PDF (hamara toolchain); legal kagaz CA/lawyer se verify (expert-mandatory) |
| N11 | **Open API / Webhook (client ke liye)** (PropSpace Leads API pattern) | Client apna koi tool (jaise apna Excel-sync ya dusra software) hamare system se jod sake | Bade client ki "hamara system jodna hai" wali maang | MED | LOW–MED | 3 | Haan — Krayin REST API (verified) |
| N12 | **Timeline Sawaal** (Zillow pattern) | Form me ek sawaal: "Kab tak lena hai — 0–3 / 3–6 / 6–12 mahine?" Jawab score ki urgency (20 number) ko pakka karta hai | Score andaze par hai; asal garam banda pehchanna mushkil | LOW | HIGH | 1 | Haan — form field (koi naya tool nahi) |
| N13 | **Success-Fee Pilot Option** (Zillow Preferred pattern — pricing model) | Chhote broker ke liye: setup kam, deal close hone par fee ka hissa — risk client ka zero | "Pehle paisa kyun dun, result dikhao" wala objection | MED (contract) | HIGH | 1 (pilot offer) | N/A — pricing faisla hai, founder decision (§9 me naya sawal jodna hoga); GLOBAL copy-list #3 |
| N14 | **Off-Plan Launch Kit** (Dubai pattern, GLOBAL copy-list #5) | Builder ke naye launch ke liye: payment-plan calculator (10:90, construction-linked) + CP commission tracker + launch-day lead capture | Jaipur builder ke launch par system nahi hota; Pinkwall jaise builder ke liye seedha kaam ka | MED | HIGH (builder ke liye) | 2 | Haan — calculator hamara code; commission tracker N9 se |
| N15 | **Festival / Birthday / Possession Touchpoints** (OUT_OF_BOX Rank 12) | Diwali/Janamdin/ghar-mila-saal par halka sa message — bechne wala nahi, yaad dilane wala | Deal ke baad rishta khatam; referral wahi se aata hai | LOW | MED | 1–2 | Haan — WhatsApp template + n8n date rule |
| N16 | **Document Checklist Tracker** (OUT_OF_BOX Rank 22) | Buyer ko dikhe: kaunsa kagaz ho gaya, kaunsa baaki (loan/registry) | Deal kagaz par atki rehti hai, kisi ko pata nahi kyun | LOW | MED | 2 | Haan — Krayin checklist field |
| N17 | **Open House / Expo QR Capture** (OUT_OF_BOX Rank 24) | Site par QR code — scan karke enquiry, seedha CRM me (add-on ₹9,999 — teardown) | Site par aaye log register me likhe jaate hain, phir kho jaate hain | LOW | MED | 2 | Haan — form + QR (verified stack) |
| N18 | **Junk/Fake Lead Filter** (OUT_OF_BOX Rank 29) | Galat number / test enquiry pehchanna (number pattern, dobara-dobara same) | Agent ka time fake leads par jaata hai | MED | LOW–MED | 2 | Partial — niyam hamare; number-verify API paid hai (UNVERIFIED daam) |
| N19 | **Hindi Voice Enquiry** (OUT_OF_BOX Rank 19) | Customer bol ke enquiry kare (type na karna pade) — awaaz text ban ke lead bane | Bahut buyer type nahi karte, khaas karke bade umar ke | MED | MED | 3 | Haan — faster-whisper (verified, hamare paas hai); Hindi ASR seema M13 wali |
| N20 | **Competitor Price Watch** (OUT_OF_BOX Rank 25) | Dusre builder/dealer ki listing price badle to owner ko khabar (hamari internal service) | Client ko market ka pata nahi chalta; price war me peeche reh jaata hai | LOW | LOW–MED | 2 | Haan — changedetection.io 36,109★ Apache-2.0 (verified §2.1) |

**NEVER me hi rahega (benchmark ke baad bhi):** BoldTrail ka Concierge AI (khud baat karne wala AI) aur AI voice calling — hamari seema wahi hai jo §2.2/§8.2 me hai: AI draft bana sakta hai (N6), bhejega insaan. Zillow ka per-lead bechna bhi nahi (GLOBAL §6.1) — hum system bechte hain, lead nahi. 12-month lock-in (BoldTrail/PropSpace dono me hai) bhi nahi — mahine-mahine hi hamara bharosa hai.

### 12.4 Devil's Advocate — har module "ye fail kaise hoga" (1 line)

| # | Module | Fail kaise hoga |
|---|---|---|
| M0 | Website | Price galat live ho gayi to RERA complaint + bharosa khatam — ek galat number poori website ko jhootha bana dega |
| M1 | Lead Capture | Webhook ek din chup-chaap toota raha to saari leads gayab — aur pata mahine baad chalega |
| M2 | 60-Sec Reply | Template Meta ne reject kar diya to "60 second" ka vaada pehle din hi tootega |
| M3 | CRM | Agent stage badalna bhool gaya to board khoobsurat jhooth dikhayega — owner galat faisla lega |
| M4 | Call Task | Task gaya par agent ne dekha hi nahi (notification band) — bina repooling ke lead mar gayi |
| M5 | Booking | Cal.diy ka koi security hole nikla to client ka data + hamari izzat dono gaye |
| M6 | Reminders | IST/UTC galti se reminder raat 2 baje gaya — customer gussa, number ki quality giri |
| M7 | Drip | Auto-pause na ho to baat karte customer ko Day-10 ka "abhi bhi dhoondh rahe ho?" gaya — spam pakka |
| M8 | Shared Inbox | Ek agent ne galat chat me dusre customer ki price bol di — screenshot viral |
| M9 | Score/Alert | Score galat garam dikhaye to agent asal garam ko chhod dega — machine par andha bharosa |
| M10 | Leak Meter | ₹ number ka hisaab owner ko jhootha laga to poora dashboard bekaar — number ke peeche wajah lazmi |
| M11 | Review Engine | Naraz customer ko review maang liya — 1-star public, ulta nuksaan |
| M12 | Morning Guide | Roz ek jaisa message — agent 3 din me padhna band, guide mar gayi |
| M13 | Voice-Note | ASR ne "55 lakh" ko "15 lakh" suna aur agent ne bina dekhe confirm kar diya — galat budget par kaam |
| M14 | Matching | Galat budget wale ko mehenga option gaya — "ye dealer spam hai" wali pehchan |
| M15 | CP Module | CP ne lead apne naam karke dusre builder ko bech di — bina stage-visibility ke pakad nahi sakte |
| M16 | Portal Parser | Portal ne format badla, parser 2 hafte toota raha — sabse mehengi leads kho gayin |
| M17 | Super Admin | Ek support-enter bina log ke ho gaya — DPDP + bharosa dono ka sawal |
| M18 | Social Calendar | Bina RERA number ke reel post — RERA notice seedha client ko |
| M19 | Backup | Backup banta raha par restore kabhi test nahi — asal din backup khaali nikla |

### 12.5 Top-10 summary — pehle kya jodein (effort/value ke hisaab se)

| Rank | Cheez | Effort | Value | Phase |
|---|---|---|---|---|
| 1 | N2 Drip Auto-Pause (spam rokna) | LOW | HIGH | 1 |
| 2 | N1 Lead Repooling (lead marna band) | LOW | HIGH | 1 |
| 3 | N12 Timeline Sawaal (score pakka) | LOW | HIGH | 1 |
| 4 | M7/M2 fixes: property-wise brochure + raat wala template | LOW | HIGH | 1 |
| 5 | N13 Success-Fee Pilot Option (founder faisla) | MED | HIGH | 1 |
| 6 | N3 Smart Lists (agent ki roz ki list khud bane) | MED | HIGH | 2 |
| 7 | N14 Off-Plan Launch Kit (Pinkwall jaise builder ke liye) | MED | HIGH | 2 |
| 8 | M17 Client Health Score (churn pehle pakdo) | LOW | MED | 2 |
| 9 | N15 Festival/Birthday Touchpoints (referral ki neev) | LOW | MED | 1–2 |
| 10 | N17 Expo QR Capture (add-on bikega) | LOW | MED | 2 |

**Ek saaf baat:** Upar ki 20 nayi cheezon me se 14 hamare maujuda verified tools (Krayin/n8n/Chatwoot/faster-whisper) se hi banti hain — naya tool khareedna nahi hai. Sirf N7 (call recording) ko bahari provider chahiye aur uska daam UNVERIFIED hai (U12). Phase 1 me sirf Rank 1–5 jodna hai — baaki Phase 2/3. Pilot ka scope bada karna hi sabse bada risk hai (§8.1-1).

*Sources (12.1 ke): theclose.com/follow-up-boss-review · realestatetoolkit.ai/tools/follow-up-boss-ai · outnurture.com/blog/boldtrail-vs-out-nurture · aiforrealestateprofessionals.com/guides/does-boldtrail-have-ai · robinflow.com/guides/boldtrail-pricing-guide · propspace.com/blog/best-real-estate-crm-dubai · propspace.com/blog/real-estate-crm-pricing-dubai · gtmfolio.com/software/zillow-premier-agent · realestateskills.com/blog/zillow-premier-agent-review — sab 4 Dec 2026 ko dekhe gaye. Jo number inme se kisi ka bhi official nahi (BoldTrail quote-only), wo UNVERIFIED hi rahega.*
