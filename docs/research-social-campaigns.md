# RE OS — Social, Campaigns & Integrations Research

**Date:** 6 December 2026 · **For:** RE OS Pilot (Pink Wall Group, Jaipur) · **Status:** Research only — no code changed, nothing connected yet
**Read first:** `WHATSAPP_ACTIVATION.md` (WhatsApp pricing/steps already researched 4 Dec 2026), `research-dashboard-v64-inspiration.md` + Addendum 2026-12-06 21:13 IST (Connect-Ready rule), `supabase/schema.sql` (current tables: clients, agents, leads, lead_events, visits, feature_flags, audit_log, project_prices — **no campaigns table yet**)

> **One-line summary:** Phase 1 can run today with zero Meta approval — a Campaign Planner + Budget Tracker + CPL Board built on our own CRM leads + manual spend entry. Live Meta/Instagram/LinkedIn automation needs Meta App Review + Business Verification (weeks, not days) and LinkedIn partner approval (hard for a small agency). Nothing below is fake-live.

---

## (a) Terms Glossary — simple words (founder ke liye)

| Term | Simple meaning (one line) |
|---|---|
| **Ad Account** | Meta par paisa kharch karne wala khata — isi se ads chalte hain, isi par bill aata hai. |
| **Business Portfolio (Business Manager)** | Company ka Meta khata jisme Page, Instagram, Ad Account, WhatsApp — sab ek jagah rehta hai. |
| **Page** | Facebook par business ka public page (Pink Wall Group ka page). |
| **Lead** | Ek enquiry — naam + phone number wala banda jo property me interested hai. |
| **Lead Ads / Instant Form** | Facebook/Instagram ad par tap karte hi khulne wala chhota form — banda bina website gaye naam-number de deta hai. |
| **Webhook** | "Naya lead aaya" ki turant ghanti — Meta hamare system ko khud bata deta hai, humein baar-baar check nahi karna padta. |
| **Spend** | Ads par kul kharcha (₹) — jo Meta ne kaata. |
| **Impressions / Views** | Ad/post kul kitni baar screen par dikha (ek banda 3 baar dekhe to 3 count). Meta ne `impressions` hata kar `views` kar diya hai (2025). |
| **Reach** | Kitne *alag-alag* logo tak ad/post pahuncha (ek banda = 1, chahe 3 baar dekha ho). |
| **Clicks** | Kitne logo ne ad par tap kiya. |
| **CTR (Click-Through Rate)** | 100 logo ko ad dikha, kitno ne tap kiya — CTR = Clicks ÷ Views × 100. Zyada CTR = ad zyada pasand aaya. |
| **Engagement** | Like + Comment + Share + Save — log sirf dekhe nahi, kuch kiya bhi. |
| **CPL (Cost Per Lead)** | Ek enquiry lane ka kharcha = Kul Spend ÷ Kul Leads. *Sabse important number for real estate.* |
| **Cost Per Visit** | Ek site visit karwane ka kharcha = Kul Spend ÷ Kul Visits (jo asal me hue). |
| **ROAS (Return on Ad Spend)** | ₹1 kharch par kitne ₹ ki booking/sale judi — ROAS = Revenue ÷ Spend. Real estate me booking months baad hoti hai, isliye ROAS der se pakka hota hai. |
| **CPC (Cost Per Click)** | Ek tap ka kharcha = Spend ÷ Clicks. |
| **CPM** | 1,000 logo ko ad dikhane ka kharcha. |
| **Template (WhatsApp)** | Pehle se Meta se manzoor message ka format — business pehla message sirf isi se bhej sakta hai. |
| **24-hour Window** | Customer ke message ke baad 24 ghante tak hum free-form jawab de sakte hain; uske baad sirf template. |
| **App Review** | Meta ki jaanch — hamari app ko doosro ke account ka data lene ki permission milti hai ya nahi. |
| **Business Verification** | Meta ko kagaz (GST etc.) dikha kar pakka karna ki business asal hai. |
| **Partner Access** | Client apna Ad Account apne paas rakhta hai, agency ko sirf kaam karne ki chabi deta hai — malik client hi rehta hai. |
| **Trending** | Abhi sabse zyada chalne wale topic/hashtag/audio — *Meta iska koi official API list nahi deta* (neeche Section 6). |

**Sources for definitions:** CPL/CPC/ROAS formulas verified against Google Ads Help + Meta Business Help Centre summaries, Sep 2026 (webhippo.in, accessed 6 Dec 2026); real-estate KPI set (CPL, Cost Per Site Visit, ROAS) — DigitalBuzz India + Insomniacs, accessed 6 Dec 2026. Views replacing impressions — Meta Graph API changelog via Socialift guide updated 2026-09-17, accessed 6 Dec 2026.

---

## (b) Information List — screen par kya-kya dikhna chahiye

### B1. Integrations screen (one point — founder ki maang)
Har platform ki ek card: **Status** (Connected / Setup Pending / Not Connected), **Account naam**, **Last sync time**, **Ek button: Connect / Test**. Fake "Connected" kabhi nahi.

| Card | Kya dikhega jab connect hoga | Abhi ki sthiti |
|---|---|---|
| **Database (Supabase)** | Leads sync ho rahe hain ya nahi, last sync, kul leads | Code-ready; founder Connect screen par URL + anon key dalenge (WHATSAPP_ACTIVATION.md §7) |
| **WhatsApp (Meta Cloud API)** | Number, display name, template status, aaj ke messages, kharcha | Simulator only — Meta approval baki |
| **Meta Ads (FB + IG Ads)** | Ad Account naam, aaj/mahine ka spend, live campaigns | Not connected — App Review baki |
| **Instagram (Organic)** | Reach, Views, Engagement, Followers | Not connected — Business/Creator account + App Review baki |
| **Facebook Page** | Page Views, Followers, Post performance | Not connected |
| **LinkedIn** | Lead Gen Form leads (agar approval mile) | Not connected — partner gate (Section 4) |

### B2. Campaigns board (Phase 1 — bina API ke bhi chalega)
Per campaign ek row:
- **Campaign naam** (e.g. "Vaishali Nagar 3BHK — Diwali Push"), **Platform** (Meta / WhatsApp / Offline / Portal), **Project/Area**
- **Budget** (plan kiya hua ₹) vs **Spend** (asal kharcha ₹) vs **Bacha hua** — progress bar
- **Start–End date**, **Status** (Draft / Live / Paused / Done)
- **Leads** (CRM se asal count, source = campaign), **Visits**, **Bookings**
- **CPL** = Spend ÷ Leads · **Cost Per Visit** = Spend ÷ Visits — auto-calculate
- **Budget alert:** 80% kharch par warning, 100% par red

### B3. Social analytics (connect ke baad)
- **Instagram:** Views, Reach, Accounts Engaged, Likes/Comments/Saves/Shares, Follower change, Profile taps (call/email), Top posts/reels (views ke hisaab se)
- **Facebook Page:** Page Views, Followers, Post views/interactions
- **Ads (Meta):** Spend, Views, Reach, Clicks, CTR, CPC, Leads, CPL — per campaign / per ad

### B4. Leads-per-source board (CRM se — abhi bhi ban sakta hai)
Source donut + table: Website / Instagram Ad / Facebook Ad / WhatsApp / Walk-in / Referral / Portal — har source ke leads, visits, bookings, conversion %. (Current `leads.source` field isi ke liye hai — schema.sql line: `source text default 'Website'`.)

### B5. Trending panel — HONEST version
- **Dikhaya jayega:** Hamare *apne* top posts/reels (kaunsa content sabse zyada chala), hamare tracked hashtags ke recent posts (limit ke andar), apne account ka best posting time (apne data se)
- **Nahi dikhaya jayega:** "Global Trending" ki fake list — Meta aisi list API se deta hi nahi (Section 6)

---

## (c) Connect Steps per Platform — founder/client ka ek step kya hoga

### C1. Meta Ads + Lead Ads (Facebook/Instagram ads ke leads CRM me)

**Pehle ye samjho — Ad Account kis ka hoga?**
Sahi tareeka (industry standard, verified Nov 2026 guides): **Ad Account, Page, Instagram, Pixel — sab CLIENT ke Business Portfolio me rahenge. Agency ko Partner Access milega.** Client ka card client ke account par lagega — ad spend client seedha Meta ko dega (pass-through), agency ke khate se paisa nahi ghumega. Agency apne portfolio me client ka account banaye to: client ki history/agency ke restriction ka risk agency par aata hai, aur rishta khatam hone par handover jhagda hota hai — isliye ye route **nahi** lena hai.
Sources: UpHex "How to Get Access to a Client's Facebook Ad Account" (Nov 2026), Klipio "How to Run Facebook Ads for Clients" — both accessed 6 Dec 2026.

**Steps:**
1. **Client (ek baar, ~30 min):** Apne Facebook se Business Portfolio banaye (business.facebook.com), usme apna Page + Instagram + Ad Account rakhe, payment method (apna card) jode. *Login/password client khud dalega — hum kabhi nahi lete.*
2. **Client (5 min):** Settings → Partners → agency ka Business Portfolio ID daal kar Partner Access de (Ad Account + Page + IG).
3. **Hum (developer kaam):** Meta App banana, permissions maangna: `leads_retrieval`, `pages_manage_ads`, `pages_show_list`, `pages_read_engagement`, `ads_management`, webhooks ke liye `pages_manage_metadata`. Webhook endpoint banana (`leadgen` field subscribe), Page par app install karna.
4. **Meta App Review + Business Verification** (Section d — weeks lagte hain).
5. **Connect ke baad automatic:** Naya lead form bhara → webhook ghanti → lead seedha CRM me (naam, phone, campaign, ad) → 60-sec WhatsApp reply trigger (WhatsApp connect hone par).

**Technical sach (verified):** Webhook sirf `leadgen_id` bhejta hai, jawab nahi — system ko Graph API se lead fetch karna padta hai. Lead data sirf **90 din** tak Meta par rehta hai — CRM me turant save karna zaroori. Development mode me asal leads nahi milte.
Sources: Automate AI "Meta Lead Ads API" (21 Nov 2026), LeadSync guide (2026), Wittelsbach CRM guide — accessed 6 Dec 2026.

### C2. Instagram/Facebook Insights (organic analytics)

**Shartein (pakki):**
- Instagram account **Business ya Creator** hona chahiye — Personal account par Insights API kaam nahi karta.
- Facebook Login route par IG account ek **Facebook Page se linked** hona chahiye, aur connect karne wale ke paas Page ka admin/ANALYZE access hona chahiye.
- Permissions: Facebook Login — `instagram_basic`, `instagram_manage_insights`, `pages_read_engagement`; Instagram Login — `instagram_business_basic`, `instagram_business_manage_insights`. Doosro ke account ke liye App Review lazmi.

**Client ka ek step:** Instagram app me account ko Professional (Business) kare, Page se link kare, phir hamari Connect screen par "Connect Instagram" dabaye → Meta login → permission Allow. Bas.

**Kya milega (verified metric list, Meta current reference via Socialift 2026-09-17):** `views`, `reach`, `accounts_engaged`, `total_interactions`, `likes/comments/saves/shares`, `follows_and_unfollows`, `profile_links_taps`, demographics (age/city/country/gender — sirf top 45 values, 100+ followers par). Per-post/reel: views, reach, interactions, avg watch time (reels).
**Limits:** Data 48 ghante tak late ho sakta hai; Story metrics sirf 24 ghante tak milte hain; media metrics 2 saal tak rehte hain; `impressions`/`plays` 2025 me band — ab `views` hai. Facebook Page Insights: per request max 90 din, history 2 saal, Page par 100+ likes chahiye, kai purane metrics Nov 2025 + Jun 2026 me deprecated (page_impressions → page_media_view, page_fans → page_follows; paid/organic reach split ab nahi milta).
Sources: Socialift Instagram Insights API guide (updated 2026-09-17), TryAdeli Facebook Page Insights API guide, Power My Analytics KB (2 Dec 2026), Whatagraph Help (Jun 2026 deprecation) — accessed 6 Dec 2026.

### C3. WhatsApp Cloud API (existing file ka extension)

Pura detail `WHATSAPP_ACTIVATION.md` me hai — yahan sirf recap + automation triggers:
- **Pricing (Meta INR rate card, effective 1 Oct 2026, +18% GST):** Marketing ₹0.8631/message, Utility ₹0.115, Authentication ₹0.115, Service — har number par mahine ke pehle 1,000 free, uske baad ₹0.115. Per-conversation model 1 July 2025 se band — ab per delivered message. Rates sirf 1 Jan/1 Apr/1 Jul/1 Oct ko badalte hain; agli sambhav tareekh **1 Jan 2027**. India accounts ko 31 Dec 2026 tak INR billing par aana hai.
- **Templates:** Business ka pehla message sirf approved template se (Marketing/Utility/Authentication). Approval 24 ghante tak (Meta ka kaha max), aksar minutes me.
- **Automation triggers jo RE OS me lagenge (connect ke baad automatic):** Naya lead → 60-sec reply · Lead jawab na de → drip Day 0/2/5/10/15/21/30 (jawab aate hi auto-pause) · Visit booked → T-24h + T-2h reminder · No-show → dobara bulane ki chain · Click-to-WhatsApp ad se aaya lead → 72-ghante free window.
- **Client ka ek step:** Business Verification ke kagaz (GST best) + naya dedicated number par aaya 6-digit code khud type karna + payment method jodna. **OTP/code hum kabhi nahi lete.**
Sources: WHATSAPP_ACTIVATION.md §4 (Meta pricing page updated 30 Sep 2026, cross-checked Nov 2026) + InstantDM/SmallBayDigital pricing guides (Oct–Nov 2026) — accessed 6 Dec 2026.

### C4. LinkedIn Lead Gen Forms — honest verdict

**Verdict: Small agency ke liye abhi practical NAHI hai. Phase 1/2 me mat ghusao.**
- LinkedIn ka Lead Sync API ek **alag partner program** hai — Advertising API ka access milne se ye auto nahi milta; alag se apply karna padta hai.
- Permission: `r_marketing_leadgen_automation` (leads padhne ke liye). Bina iske `leadFormResponses` se lead nahi milega — `rw_ads`/`r_ads` sirf form dekh sakte hain, lead nahi.
- Shartein: Registered legal organization (commercial use only), verified Company Page, verified business email + domain + website, application vetting. LinkedIn khud kehta hai restricted programs case-by-case evaluate hote hain, **koi fixed timeline nahi**.
- Real-world reports: approval me weeks lagte hain, programs established software vendors ke liye bane hain; chhoti team/script ke liye qualify karna mushkil.
- **Abhi ka jugaad (honest):** LinkedIn ads chalao to leads Campaign Manager se CSV download karke CRM me manual import — "LinkedIn" source tag ke saath. API wala auto-sync tabhi jab agency ke paas registered entity + verified page + patience ho.
Sources: LinkedIn official docs — "Lead Syncing" + "Accessing the Marketing Lead Sync APIs" + "Increasing Access" (Microsoft Learn, accessed 6 Dec 2026); Elfsight + Expandi API access guides (2026, accessed 6 Dec 2026).

---

## (d) Honest Limits — jo pehle se pata hona chahiye

| Limit | Sach |
|---|---|
| **Meta App Review time** | Meta ka Nov 2026 estimate: **ek round = up to 20 business days** (pehle 10 tha). Rejection = ek aur pura round. Full Instagram permission set: **weeks to 2 months**. Ads permissions (`ads_management`, `pages_manage_ads`, `leads_retrieval`) ek reported case me pehle round me approve hue (15 Oct 2026) — guarantee nahi. |
| **Business Verification time** | Meta: up to 14 business days; asal me kabhi 1–3 din, kabhi weeks (ek Oct 2026 report me 32 business days). App Review se *pehle* shuru karna chahiye. |
| **Review ki shartein** | Har permission ke liye: 30 din ke andar 1 successful API call, alag written use-case, alag screencast (login → permission → feature chalta hua), privacy policy + data deletion URL, reviewer ke liye testable app. Development mode me sirf app-role wale log kaam karenge — client connect nahi hoga. |
| **Ad account ownership** | Client ka account, client ka card, client ka paisa seedha Meta ko. Agency sirf Partner Access se chalati hai. Agency ke account se client ke ads chalana = risk + handover jhagda — nahi karna. |
| **Lead data expiry** | Meta Lead Ads ka data 90 din baad gayab — webhook se turant CRM me save karna hi ekmatra surakshit rasta. |
| **Insights delay/limits** | IG data 48h late ho sakta hai; Story 24h me gayab; demographics top-45 hi; <100 followers par kai metrics khali; FB Page ko 100+ likes chahiye; purane metrics (impressions, page_fans, paid/organic split) band ho chuke. |
| **LinkedIn gate** | Partner program, legal entity + verified page + vetting, koi fixed timeline nahi — small agency ke liye abhi NO. |
| **WhatsApp kharcha** | Har delivered template par paisa; bina payment method ke free limit ke baad message rukega; number API par gaya to purana WhatsApp Business app us number par band (naya number hi salah hai). |
| **Trending** | Koi official "trending list" API nahi hai — jo tool aisa dikhata hai wo ya apne data ka hisaab hai ya third-party paid data. Fake trending kabhi nahi dikhayenge. |

Sources: TryAdeli Meta App Review Time (checked 4 Nov 2026), Vorec Meta App Review guide (read on Meta docs 22 Nov + re-checked 3 Dec 2026), ApiWings guide (28 Nov 2026) — accessed 6 Dec 2026.

---

## (e) Build Recommendation

### Phase 1 — ABHI banao (koi Meta approval nahi chahiye) ✅
**Campaign Planner + Budget Tracker + CPL Board — apne CRM data se.**
- Nayi table (proposed, abhi schema me nahi hai): `campaigns` — id, client_id, name, platform, project/area, budget_inr, spend_inr (manual entry), start/end date, status, created_at. Aur `leads.campaign_id` link (abhi `leads.source` text hai — campaign naam wahi daal kar bhi shuru ho sakta hai).
- **Spend entry:** Owner/agent roz ya hafte me ek baar Ads Manager dekh kar spend number daale (30 second ka kaam). Jhootha auto-spend nahi dikhega.
- **Auto hisaab (asal CRM data se):** Leads per campaign, Visits, Bookings, **CPL**, **Cost Per Visit**, Budget bacha %, Source-wise conversion.
- **Jo Phase 1 me NAHI hoga (aur screen par saaf likha hoga):** Live impressions/clicks/CTR (ye Meta API ke bina asal nahi ho sakte), auto spend sync, auto lead import.
- Fayda: Founder ko pehle din se "kitna kharcha, kitni enquiry, ek enquiry kitne ki padi" dikhega — bina kisi approval ke intezaar ke.

### Phase 2 — Connect-Ready API path (code ready, connect ek step)
1. **Pehle Business Verification shuru karo** (client ke kagaz se) — ye sabse lamba gate hai, App Review se pehle.
2. Meta App banao (Development mode) — webhook endpoint + lead fetch + insights fetch code ready rakho, test accounts se screencast banao.
3. App Review submit: pehle Ads/Lead permissions (`leads_retrieval`, `pages_manage_ads`, `ads_management` + dependencies), phir Instagram Insights permissions.
4. Approval ke baad Connect screen par asal "Connect Meta" button live — client ek baar login + Allow karega, phir: leads auto-CRM, spend auto-sync, CPL auto (asal Meta spend ÷ asal CRM leads), IG/FB analytics auto.
5. WhatsApp activation parallel chalega (WHATSAPP_ACTIVATION.md steps) — lead aate hi 60-sec reply.
6. LinkedIn: sirf manual CSV import slot ready rakho; API application tabhi jab legal entity + verified Company Page taiyaar ho.

### Connect Table (har report me lazmi — Connect-Ready rule)

| Kya connect karna hai | Kaun karega (ek step) | Connect ke baad kya automatic hoga |
|---|---|---|
| Supabase Database | Founder: Connect screen par URL + anon key | Leads website se seedha CRM me sync |
| WhatsApp (Meta) | Client: kagaz + number code + payment method | 60-sec reply, drip, visit reminders auto |
| Meta Ads / Lead Ads | Client: Partner Access + ek baar login-Allow | Naye leads auto-CRM, spend auto, CPL auto |
| Instagram Insights | Client: account Business karo + Connect-Allow | Reach/Views/Engagement board auto-update |
| Facebook Page Insights | Client: Page Connect-Allow | Page views/followers/posts auto |
| LinkedIn | Abhi nahi (partner gate) | Sirf CSV import manual — auto kuch nahi |

---

## 6. Trending — honest jawab

- Meta/Instagram **koi global trending topics/hashtags/audio list API se nahi deta.** Graph API sirf *apne* Page/account ka data deta hai jo user ne authorize kiya ho. Koi `/trending` endpoint exist nahi karta.
- Jo asal me mil sakta hai: **Hashtag Search API** — apne Business/Creator account se max **30 unique hashtags / 7 din**, sirf public posts, `recent_media` sirf pichhle 24 ghante ke posts, aur iske liye bhi app ko "Instagram Public Content Access" approval chahiye. **Business Discovery** — doosre professional accounts ke basic numbers (followers, media count, per-post likes/comments/views).
- Third-party paid tools (scrapers/data APIs) trending-type data bechte hain — ye Meta ke ToS ke grey zone me hain, paid hain, aur RE OS ke free-route rule ke khilaf jayenge. **Salah: mat lo.**
- **RE OS ka honest trending panel:** Apne top-performing posts/reels + apne 10–15 tracked Jaipur real-estate hashtags ke recent posts (limit ke andar) + apna best-time data. Screen par saaf label: "Apne account ka data — global trending Meta API se nahi milta."
Sources: HeavenCoders trending API analysis, Virlo Instagram API docs (19 Nov 2026), Idukki hashtag guide (Meta docs read 21 Nov 2026), ScraperSocial (Nov 2026) — accessed 6 Dec 2026.

---

## UNVERIFIED list (jo pakka nahi hai)

| Baat | Kyun UNVERIFIED | Pakka karne ka step |
|---|---|---|
| Hamari app ka App Review kitne din me hoga | Meta ka estimate 20 business days/round hai, asal har app ka alag hota hai | Submit karke asal time note karein; client ko koi date promise na karein |
| Business Verification kitne din me hoga | 1 din se 32 business days tak reports hain | Client ke kagaz submit karke dekhein; GST certificate pehli pasand |
| LinkedIn Lead Sync approval milega ya nahi | Case-by-case vetting, koi timeline nahi | Legal entity + verified Page ke baad hi apply karke dekhein |
| Pink Wall ka IG account Business/Creator hai ya nahi, Page se linked hai ya nahi | Client se confirm nahi hua | Client se poochh kar Connect checklist me tick karein |
| Client ke paas Business Portfolio + Ad Account pehle se hai ya nahi | Confirm nahi hua | Client se poochhein; na ho to C1 Step 1 se shuru karein |
| Mahine ka asal ad spend / CPL Jaipur real estate ke liye | Ye client ke budget + market par nirbhar hai; koi benchmark number is report me daava nahi kiya gaya | Phase 1 board par pehle mahine asal number naap kar batayein |

---

## Sources (sab 6 December 2026 ko access kiye gaye)

**Meta Lead Ads / Marketing API:**
- Automate AI — Meta Lead Ads API: Leadgen Webhook and Graph API Guide (21 Nov 2026): https://theautomate.ai/blog/meta-lead-ads-api/
- LeadSync — Facebook Lead Ads API: Webhooks & Lead Retrieval Guide (2026): https://leadsync.me/blog/meta-lead-gen-api-guide/
- Wittelsbach — How to Get Meta Lead Ads Into Your CRM: https://www.wittelsbach.ai/blog/how-to-get-meta-lead-ads-into-your-crm/

**Meta App Review / Business Verification:**
- TryAdeli — Meta App Review Time: Up to 20 Days per Round (checked 4 Nov 2026): https://www.tryadeli.com/blog/meta-app-review-time
- Vorec — Meta App Review (2026): How to Pass, Step by Step (Meta docs read 22 Nov, re-checked 3 Dec 2026): https://vorec.ai/blog/meta-app-review
- ApiWings — Meta App Review for publishing apps (28 Nov 2026): https://apiwings.com/blog/meta-app-review

**Ad account ownership / Partner Access:**
- UpHex — How to Get Access to a Client's Facebook Ad Account (Nov 2026): https://www.uphex.com/blog/get-access-to-client-facebook-ad-account
- Klipio — How to Run Facebook Ads for Clients: https://www.klipio.io/blog/run-facebook-ads-for-clients

**Instagram / Facebook Insights:**
- Socialift — Instagram Insights API: Metrics, Views and Limits (updated 2026-09-17): https://socialift.uz/en/blog/instagram-insights-api
- TryAdeli — Facebook Page Insights API: Metrics and Limits: https://www.tryadeli.com/blog/facebook-page-insights-api
- Power My Analytics — Facebook Insights Data Connector User Guide (2 Dec 2026): https://knowledge.powermyanalytics.com/application/sources/facebook-insights-data-connector-user-guide/

**WhatsApp:**
- RE OS `WHATSAPP_ACTIVATION.md` (4 Dec 2026) — Meta pricing page updated 30 Sep 2026, INR rate card effective 1 Oct 2026
- InstantDM — WhatsApp Business API Pricing 2026 (3 Oct 2026): https://instantdm.com/blog/whatsapp-business-api-pricing-2026-india-october-update
- SmallBayDigital — WhatsApp automation pricing India (rates effective 1 Oct 2026): https://smallbaydigital.com/solutions/whatsapp-automation/pricing/

**LinkedIn:**
- LinkedIn official — Lead Syncing (Microsoft Learn): https://learn.microsoft.com/en-us/linkedin/marketing/lead-sync/leadsync
- LinkedIn official — Accessing the Marketing Lead Sync APIs (PDF): https://business.linkedin.com/content/dam/me/business/en-us/marketing-solutions/cx/2022/pdf/linkedin-lead-sync-api-access-guide.pdf
- Elfsight — LinkedIn API: access, pricing & what you can actually build: https://elfsight.com/blog/linkedin-api-access-and-pricing/

**Trending:**
- Virlo — Instagram API for Reels, Hashtags & Creator Data (19 Nov 2026): https://virlo.ai/instagram-api
- Idukki — Embed an Instagram Hashtag Feed (Meta docs read 21 Nov 2026): https://idukki.io/blog/embed-instagram-hashtag-feed-on-website
- HeavenCoders — How to get trending topics from Instagram/Facebook: https://heavencoders.com/news/1038529/how-to-get-trending-topics-audios-videos-etc-from-instagram-facebook

**Metrics definitions:**
- WebHippo — CPC, CPM, CTR, CPL, ROAS formulas (verified vs Google/Meta Help, Sep 2026): https://webhippo.in/blog/cpc-cpm-ctr-full-form-digital-marketing
- DigitalBuzz India — Real Estate KPIs: 7 Metrics: https://www.digitalbuzzindia.com/blog/real-estate-kpis-7-metrics-for-better-results/

*Meta/LinkedIn ke niyam aur rates badalte rehte hain. Connect shuru karne se pehle official developer pages par permissions, rates aur review time ek baar dobara check karein.*

---

## Addendum 2026-12-06 21:25 IST — Portals, Metrics, Reports

**Status:** Research only — no code changed, nothing connected. **Data checked first:** `website/src/scripts/store.ts` (Lead fields: `source` free-text, 7 stages, `agentId`, `createdAt`, `lastCallAt`, `callCount`, `visitAt`, `visitStatus` booked/done/noshow, `noShowCount`, `events[]` with timestamps, `settings.monthlySpend` single number) + `supabase/schema.sql` (leads / lead_events / visits / agents — **no campaigns table, no spend-by-source, no deal-value/revenue field**).

> **One-line summary:** Kisi bhi Indian property portal (99acres / Magicbricks / Housing / Square Yards / JustDial) ka **public self-serve API nahi hai** — lead push sirf paid advertiser account par, portal ke account manager ke enable karne se hota hai. Sirf **Google Ads Lead Form ka webhook self-serve hai** (official). Phase 1 ka honest rasta har portal ke liye: **CSV import + manual entry**. Metrics me se zyadaatar (funnel, response time, no-show, overdue, ageing, agent performance) **aaj ke store.ts data se hi calculate ho sakte hain** — sirf source-wise paisa-wale metrics (source CPL / ROI) ke liye per-source spend entry chahiye.

### (a) Portal Table — ads kahan, leads kaise, connect honest, client ka step

| Portal | Ads kahan chalte hain | Leads kaise aati hain | Connect method (HONEST) | Founder/client ka step |
|---|---|---|---|---|
| **99acres** | Paid listing packages (broker/builder) — 99acres.com + app par featured listings | Listing par enquiry form / call → Seller Dashboard + registered email par notification | **No public API** (verified: multiple Nov–Dec 2026 sources — "99acres has no open API; official integrations are lead feeds for advertisers only"). Lead **push/webhook exists only for paid advertiser accounts, enabled by the 99acres account manager** (CRM vendor guides: ClosingFox, HomeLead). Ek vendor guide dashboard me self-serve "Lead API/Webhook" setting ka daava karta hai — **UNVERIFIED**, account manager se confirm karein. Phase 1: dashboard se **CSV export** / email-parse / manual entry | Client apne 99acres seller account se login kare (password khud dalega); Phase 1 me hafte me CSV download karke de; Phase 2 me account manager ko hamara webhook URL dekar push ON karwaye |
| **Magicbricks** | Paid listings/packages — magicbricks.com + app | Enquiry → broker dashboard + email notification | **No public self-serve API.** **PUSH integration via account manager** (365CRM integration doc: request account manager ko jati hai, CET/non-CET type, endpoint + key Magicbricks team configure karti hai). Phase 1: **CSV export / manual entry** | Client apne Magicbricks account se login kare; Phase 1 CSV de; Phase 2 me account manager ko PUSH request bheje |
| **Housing.com** | Paid listings / project pages — housing.com + app | Enquiry → dashboard + email | Housing ka ek **builder-leads API document hai** (`leads.housing.com/api/v0/getbuilderleads`, HMAC-SHA256 key jo Housing registration par deta hai — Housing CRM Integration Document, vscrm.in par hosted copy). Ye **builder/developer-oriented hai; chhote broker ko milega ya nahi — UNVERIFIED**. CRM guides webhook push bhi batate hain (account manager se). Phase 1: **CSV / manual entry** | Client apne Housing account se login kare; Phase 1 CSV de; API/push ke liye Housing account manager se poochhe ki broker package me kya milta hai |
| **Square Yards** | Project listings — squareyards.com (ye khud ek bade aggregator/channel partner bhi hain) | Enquiry → partner dashboard / email | **Webhook PUSH — CRM URL deta hai, Square Yards ki team delivery set karti hai** (Brixi connector docs). Iske liye Square Yards ke saath advertiser/partner relationship chahiye. Chhote Jaipur broker package me push milega ya nahi — **UNVERIFIED**. Bina relationship ke: **manual entry hi** | Agar client Square Yards par advertise karta hai to apne account manager ko hamara webhook URL de; warna leads manual entry se aayengi |
| **JustDial** | Paid listing/ranking — justdial.com + app | **SMS alert** (naam, mobile, requirement) + **email** + JustDial business app/panel + listing number par **direct calls** | **Koi self-service webhook setting nahi hai.** Account manager ko webhook URL dena padta hai, unki team **GET request** se lead bhejti hai (LeadSquared/Kylas setup guides, ChatMitra summary; **koi public schema/documentation nahi**). Baseline: **email-parse ya manual entry** (SMS/app se). Calls ke liye call-tracking number Phase 2 | Client apne JustDial account manager ko webhook URL de (Phase 2); Phase 1 me SMS/email se manual entry — JustDial leads aksar kai businesses ko ek saath jati hain, isliye turant entry + turant call hi jeet hai |
| **Google Search Ads (Lead Forms)** | Google Ads — Search + Performance Max campaigns | Ad ke andar hi form (naam/email/phone) — banda website par gaye bina lead deta hai | **OFFICIAL self-serve webhook** (Google Ads Help "About lead form assets"): form settings me webhook URL + key paste karo, "Send test data" se check karo. Saath me: **email notification, CSV download (sirf pichhle 30 din; Google leads 60 din tak rakhta hai), Google Ads API, Zapier**. Ye is list ka **ekmatra fully self-serve webhook** hai | Client apne Google Ads account me lead form banaye; hum webhook URL + key denge, client paste karke test kare (5 min). Phase 1 bina webhook ke: email notification ON + hafte me CSV |
| **Google Business Profile (GBP)** | Free profile — Google Search + Maps (ads alag se) | **Phone calls** (call button), website clicks, direction requests. Koi lead form CRM ko nahi jata | Lead delivery **nahi hoti** — sirf **Performance counts** milte hain (views, searches, calls, website clicks, directions — Google Business Profile Help, official; sirf verified profile par). Performance API hai (`businessprofileperformance.googleapis.com`, OAuth `business.manage`) lekin wo bhi sirf counts deta hai, caller ka naam/number nahi. Lead CRM me aayegi: website form se (source tag) ya call ki **manual entry** se | Client apna GBP verify kare + phone number profile par rakhe (calls count ke liye zaroori); website link par hamari site ka URL; calls ki manual entry staff karega |
| **Website (hamari)** | Hamari apni site | Form → seedha CRM | **Already built** (source = "Website", store.ts L6) | Kuch nahi — live hai |
| **Walk-in** | Office/site par aaya banda | Staff manual entry | **Manual entry** (source = "Walk-in") | Staff entry kare — koi connect nahi |
| **Referral** | Purana customer / jaan-pehchan | Staff manual entry | **Manual entry** (source = "Referral") — kisne bheja, abhi `message` field me likhein (alag referred-by field abhi nahi hai) | Staff entry kare |

**Portal sach (sabke liye common, verified):** Har paid portal plan enquiry ko registered email + portal dashboard/app dono par bhejta hai. Push/webhook tabhi chalta hai jab portal ka account manager use ON kare — "nothing happens by default" (HomeLead guide). Email-parser best-effort hai: portal email format badle to parser chup-chaap toot sakta hai, isliye monitoring chahiye (Acemagick guide). Listings publish karne ka API bhi nahi hai — listings CSV upload se jati hain.

### (b) Metrics Glossary — simple matlab + formula + data kahan se + aaj calculate hota hai?

| Metric | Simple matlab (ek line) | Formula | Data chahiye | Aaj store.ts se? |
|---|---|---|---|---|
| **CPL (Cost Per Lead)** | Ek enquiry lane ka kharcha | Spend ÷ Leads | Spend entries + leads count | ⚠️ **Sirf overall** (`settings.monthlySpend` ÷ mahine ke leads) — source-wise NAHI, kyunki spend ek hi number hai |
| **Cost Per Site Visit** | Ek asal site visit karwane ka kharcha | Spend ÷ Visits **done** | Spend + visitStatus=done | ⚠️ Overall haan (`costPerVisit` function hai) — lekin abhi wo booked+done dono ginata hai; honest version sirf **done** ginna chahiye |
| **Cost Per Booking** | Ek booking lane ka kharcha | Spend ÷ Bookings | Spend + stage=Booked count | ⚠️ Overall haan (monthlySpend ÷ Booked) — kamzor hai, booking aksar purane lead se aati hai (cohort problem, neeche Devil's Advocate) |
| **Stage-wise Conversion %** | Har step par kitne % log aage badhe | Agle step ke leads ÷ pichhle step ke leads × 100 | Stage history (events) | ✅ Haan — `conversionFunnel` hai (current-stage snapshot). Behtar: stage events se "kabhi is step tak pahuncha" wala funnel |
| **Response Time (First Call)** | Enquiry ke kitni der baad pehli call gayi | Pehli call event ka time − lead createdAt (median + % within 1 hour) | `events[]` type=call timestamps | ✅ Haan — `speedStats` (% within 1h) hai; median/average bhi events se nikal sakta hai |
| **Source-wise ROI** | Kis source ne paisa vasool kiya | (Bookings se revenue − source spend) ÷ source spend | Per-source spend + **deal value/brokerage per booking** | ❌ **Nahi** — na per-source spend hai, na deal value field. Pehle dono data jodne honge |
| **Agent-wise Performance** | Kaun agent kitna kaam kar raha hai | Per agent: leads assigned, calls, visits done, bookings, response time, overdue | `agentId` + callCount/events + visitStatus + stage | ✅ Haan — sab fields maujood hain |
| **Follow-up Overdue Rate** | Kitne % leads par 24h se call nahi gayi | Overdue active leads ÷ kul active leads × 100 | `lastCallAt`/`createdAt` (isOverdue ≥24h) | ✅ Haan — `isOverdue` + `attentionCount` hai |
| **Visit No-Show Rate** | Book ki hui visit par kitne % log nahi aaye | No-shows ÷ (done + no-shows) × 100 | visitStatus + noShowCount + visit events | ✅ Haan — lekin sirf **due ho chuki** visits ginni chahiye (future booked nahi); rebook par purana status overwrite hota hai, isliye visit events/`noShowCount` se ginna sahi hai |
| **Lead Ageing** | Lead kitni purani hai, kitne din se atki hai | Aaj − createdAt, buckets: 0–1d / 2–7d / 8–14d / 15–30d / 30d+ | `createdAt` | ✅ Haan — `leadAgeHours` hai |
| **Leads Not Acted On** (FUB benchmark) | Kitne leads par abhi tak ek bhi call nahi gayi | callCount=0 wale active leads | `callCount` | ✅ Haan |
| **Top Projects** | Kis project par sabse zyada enquiry aayi | property-wise lead count | `property` field | ✅ Haan — `enquiriesByProject` hai |

**India benchmark ranges (agency estimates — official index exist nahi karta, GrowthSparx 2026):** CPL — 99acres ₹300–800, Magicbricks ₹350–900, Housing ₹250–700, Meta ₹150–500, Google Search ₹400–1,200 (Realatic 2026). Funnel — lead→site visit 8–15%, site visit→booking 20–35% (OwlClaw via Advora, Nov 2026). Ye sirf sanity ranges hain — Jaipur ke asal number pilot me naap kar hi pakke honge, inhe target/promise mat banao.

### (c) Weekly + Monthly Report Spec (RE OS Reports view — printable, asal data se)

**Benchmarks jo top CRMs report karte hain (official pages/docs, accessed 6 Dec 2026):**
- **Sell.do** (Real Estate CRM Dashboard: 8 Metrics, 2026): leads by source/campaign · CPL by source · funnel conversion by stage · first-response TAT + breaches · site visits scheduled/done/no-shows (alag-alag) · cost per site visit + cost per booking by source · team/channel-partner performance · inventory/booking velocity. Weekly review rhythm: funnel conversion, site-visit→booking ratio, **lost reasons**, campaigns pause/scale decisions.
- **Follow Up Boss** (official Help): Agent Activity report (new leads, calls/texts/emails/notes, tasks, appointments) · speed to first call/text/email · leads not acted on / not called · % leads responding · Lead Source report (volume + activity + closed deals by source) · date-range filter + CSV export · dashboard par unactioned leads + speed-to-action (today / 7 / 30 / 90 din).
- **LeadSquared** (official real-estate pages): sources fetching most leads · agent performance by site visits booked / properties sold / revenue · project/locality interest + revenue · campaign reports · daily/weekly/monthly/yearly trends.

**RE OS Weekly Report (Monday 00:00 – Sunday 23:59 IST; "Last 7 days" toggle bhi):**
1. **Headline strip:** New leads · Visits done · Bookings · Spend (entered) · CPL · Cost per visit — har number ke saath pichhle hafte se ↑/↓
2. **Leads by Source table:** Source | Leads | % share | Visits done | Bookings (+ pichhle hafte ke leads)
3. **Funnel:** Enquiries → Contacted → Qualified → Visit Booked → Visit Done → Booked, har step par count + step conversion %
4. **Speed:** % first call within 1 hour · median first-call time · abhi tak call nahi gayi leads (count + sabse purane 5 ki list)
5. **Agent table:** Agent | Leads assigned | Calls | Visits done | Bookings | Overdue count
6. **Overdue follow-ups:** kul count + sabse zyada wait kar rahe 5 leads (naam, waiting hours)
7. **Visit outcomes:** Booked / Done / No-show counts + no-show %
8. **Top 5 projects** by enquiries
9. **Ageing snapshot:** active leads age buckets me (0–1d / 2–7d / 8–14d / 15–30d / 30d+)
10. **Leak Meter summary** (existing function)

**Monthly Report = Weekly ke sab sections (mahine ke numbers) + ye extra:**
11. **Spend by Source + CPL / Cost-per-Visit / Cost-per-Booking by Source** (jab per-source spend entries aayengi; tab tak saaf label: "Source-wise spend abhi enter nahi hota — sirf overall CPL")
12. **3-month trend:** leads, visits, bookings, CPL — mahina-dar-mahina
13. **Lost leads:** count (+ lost reasons jab field aayega — abhi "reason not tracked" label)
14. **Source ROI table** (jab deal value field aayega; tab tak bookings-by-source + cost-per-booking, label: "Revenue abhi track nahi hota")
15. **Print/PDF button** — ek saaf printable page (owner ko WhatsApp par bhejne layak), report par period + "data as of" time + IST note chhapa ho

### (d) Devil's Advocate — report spec par hamla + fixes

| # | Hamla (kya galat/mislead ho sakta hai) | Fix |
|---|---|---|
| 1 | **Zero spend entered** → CPL ₹0 dikhega = "free leads" jhootha lagega; ya divide-by-zero crash | Spend na ho to CPL ki jagah **"Spend not entered"** dikhao, kabhi ₹0 nahi; report par spend-entry reminder |
| 2 | **Ek lead wala source** → CPL ₹25,000 aur conversion 100%/0% — number bekaar hai, owner galat faisla lega | Har % ke saath **count hamesha** dikhao; n<10 par "small numbers — abhi trend mat samjho" note; source ranking % se nahi, count+cost dono se |
| 3 | **Month boundary / cohort mix** — lead 31 Jan ko, visit 2 Feb, booking 15 Feb: Feb ka cost-per-booking Jan ke spend ko Feb ki booking se jod dega | Do views saaf label ke saath: **Activity view** (is mahine kya hua) + **Cohort view** (is mahine aaye leads aage kahan pahunche) |
| 4 | **Agent with no leads** → har % 0/0 = NaN ya jhootha 0% | "—" dikhao, 0% kabhi nahi |
| 5 | **Current-stage funnel jhooth bolta hai** — lead visit karke Lost ho gaya to `conversionFunnel` use "Site Visit" step se hata deta hai (Lost sirf Enquiries me rehta hai) | Stage **events** se "kabhi is step tak pahuncha" (ever-reached) funnel banao; current snapshot alag label se |
| 6 | **visitStatus overwrite** — rebook par purani no-show status mit jati hai; status se gina no-show rate kam dikhega | No-show **visit events / `noShowCount` / visits table rows** se gino, status se nahi |
| 7 | **`costPerVisit` booked (future) visits bhi ginata hai** — denominator bada, cost jhoothi kam | Denominator sirf **done** visits; booked alag column me |
| 8 | **Ek monthlySpend sab sources ke liye** — overall CPL free sources (referral/walk-in) ko paid ke saath mila kar sasta dikhata hai | **Per-source spend entries** (source + week/month + ₹); CPL sirf paid sources par; free sources par "No spend" |
| 9 | **Duplicate merge (L5)** — repeat enquiry nayi lead nahi banti, uska source structured me kho jata hai (sirf event text me rehta hai) | First-touch source rakho + alag metric: **repeat enquiries count** (event text se) — source counts ke neeche note |
| 10 | **Manual-entry discipline** — staff portal lead enter karna bhool gaya to report bolegi "portal se 0 leads" jabki portal par leads padi hain | Report me per-source **"last lead entered" date** + hafte me portal dashboard count se **reconciliation prompt** |
| 11 | **Booking date alag se stored nahi** — Booked stage ka mahina stage-event timestamp se niklega; har stage change par event push hota hai ya nahi — **UNVERIFIED** (store.ts me markVisit visit event push karta hai, lekin UI se stage change ka event code is research me verify nahi hua) | Build time par verify karo ki Booked/Lost stage change hamesha `stage` event likhta hai; nahi to `bookedAt`/`lostAt` fields jodo |
| 12 | **Response time manual leads par jhoothi fast** — clock CRM entry se shuru hota hai, asal enquiry se nahi (portal lead 3 ghante baad enter hui to bhi "fast" dikhegi) | Manual entry form me optional **"enquiry time"** field; tab tak metric ka label: "first call time (CRM entry se)" |
| 13 | **Chhote numbers par over-reaction** — ek hafte ke 3 leads par owner budget badal dega | Weekly numbers ke saath **4-week rolling average** line |
| 14 | **Future visits no-show denominator me** — kal ki booked visit aaj "not done" gin li to no-show rate jhootha badhega | Sirf **visitAt < now** wali visits outcomes me gino |
| 15 | **Lost reasons field hi nahi hai** — Sell.do ka weekly review lost reasons par chalta hai; bina iske "leads kyun mar rahe hain" pata nahi chalega | Lost karte waqt **reason picklist** (Budget / Location / Bought elsewhere / Not responding / Wrong number / Other) — ek tap, optional note |

### (e) Build Recommendation

**1. Source list extension (free-text ki jagah canonical dropdown — reports tabhi sach bolenge):**
`Website · Instagram Ad · Facebook Ad · WhatsApp · Google Search Ad · Google Business Profile · 99acres · Magicbricks · Housing.com · Square Yards · JustDial · Walk-in · Referral · Reel / Organic Social · Other (note ke saath)`
- `leads.source` abhi free text hai — dropdown + "Other" se spelling-variants ("99 Acres" vs "99acres") band honge, warna source report tukdo me bat jayegi.
- L1 scoring me portal sources abhi generic +10 lete hain — waisa hi rakho jab tak asal conversion data se calibrate na ho.

**2. CSV import path (Phase 1 ka portal rasta — sab portals dashboard se CSV dete hain):**
- Importer: portal CSV ke columns (Name, Phone, Email, Property/Project, Locality, Budget, Enquiry Date) ko `addLead` fields se map karo, source tag auto-lagao.
- **Preview-before-import lazmi:** kitni rows, kitni nayi, kitni duplicate (L5 phone-merge se judengi), kitni error — owner haan bole tabhi import. (Runvance bhi yahi pattern use karta hai.)
- Per-portal column mapping ek baar save ho jaye taaki har hafte dobara map na karna pade.
- Enquiry Date CSV se aaye to wahi `createdAt` bane (response-time honesty ke liye, Devil's Advocate #12).

**3. Metrics computable NOW (bina naye data ke — Reports view inhi par bane):**
Leads by source (count/share) · stage funnel (current + events se ever-reached) · response time (% ≤1h + median) · leads not acted on · overdue rate + list · visit outcomes + no-show % (due visits only) · lead ageing buckets · agent performance table · top projects · enquiries-vs-visits trend (7/30/90d) · overall CPL + cost-per-visit (done-only) + cost-per-booking (overall, cohort note ke saath) · leak meter.

**4. Data jo jodna padega (chhote, Phase 1 ke andar):**
- **Spend entries:** source + period (week/month) + amount — isse source-wise CPL / cost-per-visit / cost-per-booking khulenge. (`campaigns` table ka halka version; pura campaign planner purani recommendation me hai.)
- **Deal value (optional, Booked par):** booking amount / brokerage ₹ — isse source ROI khulega. Bina iske ROI ka daava kabhi nahi.
- **Lost reason picklist** + **enquiry-time field** (manual entry par) + stage-change events ki guarantee (verify at build).

**5. Webhook endpoint (Phase 2 — server chahiye, localStorage pilot me nahi ban sakta):**
Ek generic lead-ingest endpoint (per-source token ke saath) — isse Google Ads webhook (self-serve, turant), portal pushes (account-manager enabled), JustDial GET push — sab ek hi darwaze se aayenge. Supabase Edge Function ya chhota server lagega; tab tak CSV + manual hi honest rasta hai. Email-parse uske baad ki cheez hai (mailbox + parser + format-change monitoring).

### UNVERIFIED list (Addendum)

| Baat | Kyun UNVERIFIED | Pakka karne ka step |
|---|---|---|
| 99acres dashboard me self-serve webhook setting hai ya sirf account manager karta hai | Vendor guides alag-alag kehte hain (ClosingFox: dashboard setting; HomeLead: manager enables) | Client ke 99acres seller dashboard me khud dekh kar / account manager se poochh kar confirm karein |
| Housing builder-leads API chhote broker ko milti hai ya sirf builders ko | Doc builder-oriented hai; broker eligibility kahin saaf nahi | Housing account manager se broker package ki lead-delivery options poochhein |
| Square Yards push chhote broker package me milta hai ya nahi | Brixi docs partner setup batate hain, package eligibility nahi | Square Yards account manager se confirm karein (sirf agar client wahan advertise kare) |
| JustDial GET push ka exact format/fields | Koi public schema nahi (ChatMitra) | Pehli asal lead capture karke fields map karein — copied list par bharosa na karein |
| Har stage change (khaaskar Booked/Lost) par `stage` event hamesha likhta hai | store.ts me visit events verified hain, UI stage-change path is research me nahi dekha gaya | Build/check time par code me verify karein; na ho to `bookedAt`/`lostAt` jodein |
| India CPL/funnel benchmark ranges Jaipur par lagu hote hain | Agency estimates hain, official index nahi; city/segment se bahut badalte hain | Pilot ke pehle mahine asal number naap kar apna benchmark banayein |
| Client (Pink Wall) asal me kin portals par advertise karta hai | Confirm nahi hua | Client se poochh kar source list + CSV routine usi hisaab se set karein |

### Sources (Addendum — sab 6 December 2026 ko access kiye gaye)

**Portals — lead delivery / connect:**
- Acemagick — 99acres and MagicBricks Leads to CRM: A Broker's Setup Guide (updated ~Nov 2026): https://acemagick.com/blog/99acres-magicbricks-leads-to-crm/
- ClosingFox — 99acres CRM Integration (2026): https://closingfox.com/getting-started/99acres-crm-integration/
- HomeLead — 99acres & MagicBricks Lead Integration: CRM Setup Guide: https://www.homelead.com/blog/99acres-magicbricks-housing-lead-integration-crm
- 365 CRM — Magicbricks Integration (PUSH via account manager): https://www.365crm.io/magicbricks
- Housing.com CRM Integration Document (builder leads API, HMAC key): https://vscrm.in/images/ApiDoc/CRMAPIDocumentation(1).pdf
- Brixi — Pull Square Yards Leads (webhook PUSH via Square Yards team): https://docs.brixi.ai/integrations/lead-providers/square-yards
- Acemagick — JustDial Leads to CRM (SMS/email/app routes): https://acemagick.com/blog/justdial-leads-to-crm/
- ChatMitra — JustDial Lead Integration (no self-service setting, GET push, no public schema): https://chatmitra.com/workflowmitra/blog/justdial-lead-integration/
- Google Ads Help (OFFICIAL) — About lead form assets (webhook/email/CSV/API/Zapier; 60-day storage, 30-day CSV): https://support.google.com/google-ads/answer/9423234
- Google Business Profile Help (OFFICIAL) — Understand your Business Profile performance (views/searches/calls/website clicks/directions; verified profiles only): https://support.google.com/business/answer/9918094?hl=en-GB&ref_topic=15921341
- 99acres API status (no open API — Nov–Dec 2026 checks): https://scraperfinder.com/api/ · https://api.sh/99acres-api ("official integrations are lead feeds for advertisers, builders and brokers")

**Report benchmarks:**
- Sell.do — Real Estate CRM Dashboard: 8 Metrics to Track (2026): https://www.sell.do/blog/real-estate-crm-dashboard-analytics-advantage
- Sell.do — Real Estate Sales Reporting & Analytics: https://www.sell.do/real-estate-crm/reporting-and-analytics
- Follow Up Boss Help (OFFICIAL) — Agent activity report: https://help.followupboss.com/hc/en-us/articles/360014693073-Agent-activity-report
- Follow Up Boss Help (OFFICIAL) — Speed to lead & lead source report: https://help.followupboss.com/hc/en-us/articles/9229981219351-Speed-to-lead-lead-source-report
- LeadSquared (OFFICIAL) — Real Estate CRM (source/agent/project reports): https://pages.leadsquared.com/real-estate-crm-book-my-demo

**India CPL/funnel benchmarks (agency estimates, official index nahi):**
- Realatic — Real Estate Digital Marketing Benchmarks India 2026: https://realatic.com/blog/indian-real-estate-digital-marketing-benchmarks-2026/
- Advora — Real Estate Digital Marketing India 2026 (published 30 Nov 2026): https://www.advora.media/performance-marketing/real-estate-lead-generation-india-2026
- GrowthSparx — Real Estate Lead Generation Cost in India (2026): https://growthsparx.com/blog/real-estate-lead-generation-cost-india.html

*Portal ke niyam/packages badalte rehte hain. Kisi bhi portal par paisa lagane se pehle us portal ke account manager se lead-delivery options (email/CSV/push) likhit me confirm karein.*

---

## Addendum 2026-12-06 21:28 IST — Company Money-Control

**Status:** Research only — no code changed, nothing connected. **Data checked first:** `website/src/scripts/store.ts` (Lead fields: `source` free-text, 7 stages New→Booked/Lost, `agentId`, `createdAt`, `lastCallAt`, `callCount`, `visitAt`, `visitStatus` booked/done/noshow, `noShowCount`, `events[]` with timestamps, `settings.monthlySpend` single number (default ₹25,000), `settings.projectPrices` display strings) + 21:25 addendum above (portal table, metrics glossary, report spec, Devil's Advocate 1–15 — **not duplicated here**).

> **One-line summary:** Founder ki maang = **company ka paisa-control dashboard** — "kitna paisa kahan burn ho raha hai, usse kya aa raha hai." Aaj ke data se **overall CPL / cost-per-visit / cost-per-booking** nikal sakta hai; **source-wise / campaign-wise / project-wise paisa** ke liye per-source spend entry + campaign table + deal value chahiye. Market benchmarks sirf sanity ranges hain — **koi official Indian CPL index exist nahi karta** (GrowthSparx 2026, Realatic 2026) — isliye har benchmark ke saath source + quality note hai, aur **koi benchmark hamara number nahi hai**.

### (a) Benchmarks Table — market range (India real estate; Jaipur jahan available)

> **Rule (permanent):** Benchmark kabhi hamare number ki jagah nahi dikhega. Benchmark sirf "market me aam taur par aisa hota hai" bolne ke liye hai. Hamara number sirf hamare CRM + spend entry se aayega.

| Metric | Market range | Source + date | Quality note |
|---|---|---|---|
| **CPL — Meta (FB/IG lead ads), India** | **₹150–₹500** typical (broad range ₹150–₹2,000 by segment/city) | Realatic, Real Estate Digital Marketing Benchmarks India 2026 (accessed 6 Dec 2026): ₹150–₹500, contact rate 35–50%. GrowthSparx 2026 (citing Sell.do, Aug 2026): ₹150–₹2,000. | Agency estimates. Meta khud CPL publish nahi karta. Range city + ticket size se bahut badalta hai. |
| **CPL — Meta, Jaipur (Tier-2)** | **₹200–₹350** (mid-segment FB ads, city-tier table) · Jaipur agency-reported: affordable ₹120–₹200, mid ₹200–₹400, luxury ₹600–₹1,200 | Realatic 2026 city-tier table (Jaipur/Lucknow/Surat/Indore ₹200–₹350). Outprix Real Estate Jaipur FAQ (accessed 6 Dec 2026): ₹120–₹200 / ₹200–₹400 / ₹600–₹1,200. Lokaal India Jaipur: real estate ₹250–₹600. | Jaipur-specific sources hain lekin **single-agency claims** hain (Outprix/Lokaal/Lenoretech) — methodology publish nahi. Sanity range hi mano, promise nahi. |
| **CPL — Jaipur agency case (actual account claim)** | ₹91 Google Ads CPL (one project), ₹125 CPL at 65% qualified (own Jaipur developer campaigns), Meta best ad sets ₹182.83/lead | Lenoretech Jaipur page (updated 20 Nov 2026) + Lenoretech cost guide (June 2026) — accessed 6 Dec 2026. | **Vendor's own account claims** — dashboard screenshots ka daava hai, independent verification nahi. Best-case numbers hain, average nahi. Sirf "Jaipur me kam CPL mumkin hai" ka saboot, target nahi. |
| **CPL — Google Search, India** | **₹400–₹1,200** typical (broad ₹300–₹2,500) · Tier-2 (Jaipur/Lucknow/Indore) ₹350–₹900 | Realatic 2026: ₹400–₹1,200, contact 65–75%. GrowthSparx/Sell.do (Aug 2026): ₹300–₹2,500. AdsSarthi 2026 (accounts managed): Tier-2 ₹350–₹900. | Agency estimates. Google Search sabse mehenga CPL lekin highest intent — CPL akela judge mat karo, cost-per-booking dekho. |
| **CPL — 99acres** | **₹300–₹800** | Realatic 2026: ₹300–₹800, contact 55–65%. ClosingFox 2026 portal comparison: subscription model me effective ₹25–₹100/lead (package ÷ responses) — **ye alag hisaab hai** (package cost, per-lead auction nahi). | Do alag models hain: per-lead effective (₹300–800) vs package-subscription effective (₹25–100). **Dashboard me hamesha package cost ÷ asal leads = effective CPL likho**, dono number mix mat karo. |
| **CPL — Magicbricks** | **₹350–₹900** | Realatic 2026: ₹350–₹900, contact 50–60%. | Agency estimate. Premium listings mehenga lekin better perform. |
| **CPL — Housing.com** | **₹250–₹700** | Realatic 2026: ₹250–₹700, contact 45–55%. | Agency estimate. Sabse kam portal CPL, moderate intent. |
| **National median CPL (all channels)** | **₹450/lead** | Realatic 2026 ("national median CPL across all channels sits at ₹450"). | Single-source platform data (anonymised). Reference point hi hai. |
| **Enquiry → Site Visit %** (of all leads) | **8–15%** (well-run presales 10–12% of all leads; heavy-Meta launch campaigns 3–5%) | Advora (30 Nov 2026) citing OwlClaw: 8–15%. Propfocus calculator (accessed 6 Dec 2026): ~8% of all leads visit; 8–18% of contacted. CFOmatrix: benchmark 15–25% residential (below 10% = quality/contact problem). Realatic CRM ROI 2026: without CRM 12–15%, with CRM 18–22%. | **Sources aapas me disagree karte hain** (8–15% vs 15–25%) — kyunki denominator alag hai (all leads vs contacted vs qualified). Dashboard me hamesha label karo: "% of all leads" ya "% of contacted". Range ko target mat banao. |
| **Visit → Booking %** (of visits done) | **Do alag duniyayein:** Agency-benchmark **20–35%** (OwlClaw via Advora; Realatic: 20–30% national avg, top quartile 35–45%) vs Practitioner-rule **~10%** (1 booking per 8–10 visits; Propfocus 8–15%; CFOmatrix 5–15% new projects; ClosingFox: "10 done visits → 1 booking = bare minimum healthy") | Advora 30 Nov 2026; Realatic conversion benchmarks 2026; Propfocus (accessed 6 Dec 2026); CFOmatrix; ClosingFox funnel benchmark 2026; Makanify 2026 (1 in 10–15 held visits). | **Sabse bada disagreement yahi hai.** 20–35% wale numbers aksar "qualified/held visits with strong follow-up" par hain; 10% wala "har done visit" par. **Hamare dashboard ka rule: denominator = visits DONE (asal me hue), label saaf. Dono ranges dikha kar founder ko batao ki definition hi farak hai.** |
| **Enquiry → Booking % (overall)** | **1–3% average** (portal leads 2–5% national avg; Tier-2 Jaipur 3–6% / 3.5–6%; with CRM 3.5–6%) | Realatic "Lead Conversion Rate India: 1–3%" (accessed 6 Dec 2026): overall 1–2.5% no-CRM, 3.5–6% with CRM; Tier-2 (Jaipur) 3.5–6%. Realatic conversion benchmarks: portal 2–5%, Tier-2 Jaipur 3–6%. CFOmatrix: 3–8% cohort (platforms). Propfocus maths: ~0.8–1% (1 booking per 100–130 leads). Jaipur agency: 0.5–2% lead-to-booking (ITD GrowthLabs). | Range bahut chauda hai (0.5–8%) — segment, city, CRM discipline sab farak dalte hain. **Hamara apna % pehle 2–3 mahine ke asal data se hi pakka hoga.** Cohort basis par naapo (is mahine aaye leads aage kahan pahunche), activity basis par nahi. |
| **Response time — 5-minute rule** | **5 min vs 30 min: contact odds 100×, qualification odds 21×** (5→10 min me hi contact odds 5× girte hain) | InsideSales.com / MIT Lead Response Management Study — presented 16 Oct 2007 (Dave Elkington + Dr James Oldroyd, MIT faculty fellow); 3 years data, 6 companies, 15,000+ web leads, 100,000+ call attempts. Academic anchor: HBR March 2011 "The Short Life of Online Sales Leads" (Oldroyd, McElheran, Elkington). InsideSales 2021 follow-up (vendor data, 5.7M leads, 400+ companies): conversion 8× higher within 5 min. | **Proper citation:** Ye 2007 ka study hai, vendor platform data par, aur **close ratios measure nahi kiye gaye** (sirf contact + qualify). "21× zyada booking" bolna **galat** hai — sahi hai "21× zyada qualify hone ke odds". Direction pakki hai (jitni jaldi call, utna behtar), exact multiplier ko Jaipur 2026 ka law mat banao. Hamara system 60-sec auto-reply + fast human call isi direction par hai. |
| **Cost Per Site Visit** | **₹2,000–₹12,000 by segment** (affordable ₹2,000–₹4,500; mid ₹4,000–₹12,000; premium ₹10,000–₹30,000) · Realatic funnel model (Tier-1 mid-segment): Google ₹3,333, 99acres ₹3,667, MagicBricks ₹4,960, Housing ₹4,750, Meta ₹5,159 · Jaipur agency claim: ₹2,000–₹8,000 per qualified site visit | Codingclave India 2026 guide (segment table); Realatic 2026 funnel cost model; ITD GrowthLabs Jaipur page; DGTG 2026 (₹3,000–₹8,000 per site-visit lead); KPM affordable benchmarks (₹950–₹3,100 by micro-market, Mumbai/Pune suburbs). | Sab agency estimates / worked models hain. **Formula pakka hai: Spend ÷ Visits DONE** (booked nahi). Jaipur ke asal number pilot data se aayenge. |
| **Cost Per Booking** | **₹8,750–₹10,909** (Realatic Tier-1 mid-segment funnel model, sab channels) · Segment ranges: affordable ₹15K–₹40K, mid ₹40K–₹1.5L, premium ₹1.5L–₹6L (Codingclave) · Worked examples: ~₹50,000 (₹50L flat) to ₹7.5L (₹3Cr home) (GrowthSparx) · One real campaign: ₹5,581/booking (₹2.4L spend, 43 bookings, ₹62–88L project, 90 days — Realtica) | Realatic 2026; Codingclave 2026; GrowthSparx 2026; Realtica performance page (accessed 6 Dec 2026). | **Do duniyayein phir:** Realatic ka ₹9–11K model optimistic funnel rates par hai (30% visit rate Google par); Codingclave/GrowthSparx ke ₹50K+ numbers conservative rates par. Realtica ka ₹5,581 ek hi campaign hai (Bangalore, 90 din) — best-case. **Dashboard rule: cost-per-booking hamesha cohort note ke saath ("is mahine ki bookings aksar purane leads se aati hain").** |
| **WhatsApp message cost (per lead add-on)** | Marketing **₹0.8631/msg**, Utility/Auth/Service **₹0.115/msg** (Meta INR rate card, +18% GST, + provider margin) · Worked: ~₹4–5/lead, ₹17–22/qualified lead (platform fee + GST mila kar, illustrative) | Meta WhatsApp pricing (INR card effective 1 Oct 2026, per WHATSAPP_ACTIVATION.md §4 — already researched 4 Dec 2026). Rapchik Media 2026 cost-per-lead model; Vistrow 2026 worked example (2,000 leads: 2 marketing msgs each ≈ ₹3,452). | Rate Meta ka hai (pakka), per-lead hisaab hamare message count par nirbhar hai. **Drip = 7 touches × marketing rate ≈ ₹6/lead + GST** — CPL ke upar chhota lekin asal kharcha. Dashboard me alag line: "WhatsApp kharcha". |
| **Ad fatigue signal (Meta)** | Frequency **>3.0 in 7 days** + CTR **−25% week-over-week** + CPC rising = fatigue; creative har **2 hafte** rotate; retire ad jab CPA **1.3×** trailing 30-day average cross kare | TopGrowthMarketing Meta ad fatigue guide (Dec 2026); Bytown ad fatigue guide (Meta labels: "Creative limited" = cost/result <2× past, "Creative fatigue" = ≥2×); JetFuel Agency refresh cadence (winning ad fatigues in 3–4 weeks). | Practitioner rules, Meta ke official fatigue labels ke saath. Phase 1 me frequency/CTR data nahi hai (API nahi) — sirf CPL trend se andaaza lagega. |

**Benchmark sach ek line me:** India me koi official CPL/conversion index nahi hai (GrowthSparx 2026: "There is no official Indian CPL index"; Realatic 2026: "Indian real estate has no public benchmark for lead conversion"). Upar ke saare numbers agency estimates / platform data / worked models hain — **sanity check ke liye hain, target ya promise ke liye kabhi nahi.** Jaipur ke asal benchmark pilot ke pehle 2–3 mahine ke asal CRM data se banege.

### (b) Money-Control Portions Spec — Owner/Admin dashboard + Reports me kya-kya dikhega

**Design rule (benchmark display):**
- Hamara asal number hai → bada dikhao; benchmark uske **neeche chhoti line me**: "Market range: ₹150–₹500 (Realatic 2026) — ye market ka hai, hamara nahi."
- Hamara number nahi hai (0 leads / spend enter nahi) → **benchmark akela "Market range (source)" label ke saath** dikhao, hamara number "—" ya "Spend not entered" (kabhi ₹0 nahi — 21:25 Devil's Advocate #1).
- **Labelling rule (paisa vasool / band karo):** Koi bhi source/campaign par "Paisa vasool ✓" ya "Band karo ✗" label **tabhi** lagega jab: (1) us source par **kam se kam 30 leads** aa chuke hon, (2) **kam se kam 4 hafte** ka data ho, (3) spend entry asal ho (andaaza nahi). Usse pehle label = **"Abhi data kam hai — faisla mat lo"**. (Reason: 3 leads par 100%/0% conversion bekaar hai — 21:25 #2/#13.)

#### B1. Money portions (paisa kahan ja raha hai)

| # | Portion | Formula / matlab | Periods |
|---|---|---|---|
| M1 | **Total ad spend** | Sab sources ka kul kharcha (entered) | Aaj · Is hafte · Is mahine |
| M2 | **Burn rate** | Spend ÷ din (₹/day) — "roz kitna jal raha hai" | Is mahine (aur 7-day rolling) |
| M3 | **Budget bacha %** | (Monthly budget − spend so far) ÷ budget × 100 + "is speed par budget kab khatam hoga" (projected date) | Mahina |
| M4 | **Spend split by source** | Har source (Meta / 99acres / Magicbricks / Housing / Google / JustDial / Website / Other) ka ₹ + % share — donut + table | Hafta / Mahina |
| M5 | **Spend split by campaign** | Har campaign ka budget vs spend vs bacha (21:25 campaigns table) | Campaign life |
| M6 | **Spend split by project** | Project-wise spend (campaign ka project tag) — "kis project par kitna paisa laga" | Mahina |
| M7 | **Spend by agent (effort view)** | Agent ke assigned leads par laga spend ka hissa (source spend ÷ leads × agent leads) — **label: "andaaza hisaab"**, kyunki spend agent par nahi, source par hota hai | Mahina |
| M8 | **WhatsApp kharcha** | Messages sent × Meta rate (marketing ₹0.8631 / utility ₹0.115 + GST) — per-lead add-on cost | Mahina |
| M9 | **Portal package kharcha** | Portal package ki monthly cost (fixed) alag line — per-lead auction se alag (effective CPL = package ÷ leads) | Mahina |

#### B2. Return portions (usse kya aa raha hai)

| # | Portion | Formula / matlab | Periods |
|---|---|---|---|
| R1 | **Leads / Visits done / Bookings — per source** | Count (hamesha count ke saath, % akela kabhi nahi) | Hafta / Mahina / 3-month trend |
| R2 | **Leads / Visits / Bookings — per campaign** | Same, campaign tag se | Campaign life |
| R3 | **CPL (per source + overall)** | Source spend ÷ source leads. Free sources (Referral/Walk-in) par "No spend" label, CPL nahi | Hafta / Mahina |
| R4 | **Cost Per Visit (per source + overall)** | Spend ÷ visits **DONE** (booked alag column — 21:25 #7) | Mahina |
| R5 | **Cost Per Booking (per source + overall)** | Spend ÷ bookings — **cohort note lazmi**: "is mahine ki booking aksar purane lead se aati hai" (21:25 #3) | Mahina / 3-month rolling |
| R6 | **Conversion % per source** | Leads→Visits %, Visits→Bookings %, Leads→Bookings % — har % ke saath count; n<30 par "small numbers" note | Mahina |
| R7 | **Source ROI ranking** | (Bookings × avg brokerage − source spend) ÷ source spend — **sirf tab jab deal value data ho**; tab tak ranking = cost-per-booking (kam = behtar) + label rule (≥30 leads + ≥4 hafte) | Mahina |
| R8 | **Agent money view** | Per agent: leads handled · visits done · bookings · unke leads par laga spend (M7 andaaza) · cost per booking (andaaza label) | Mahina |
| R9 | **Project money view** | Per project: spend · leads · visits · bookings · CPL · cost per visit — "kis project par paisa vasool" | Mahina |
| R10 | **Benchmark comparison line** | Har money metric ke neeche market range + source (display rule upar) | — |
| R11 | **Leak money** | Leak Meter ka ₹ andaaza (existing `leakMeter` — 1 deal per 10 stuck leads × ₹50L × 1% — **label: "andaaza, asal booking nahi"**) | Live |

### (c) Computable-Now vs Needs-Input — aaj ke store.ts data se kya banta hai

| Portion | Aaj calculate hota hai? | Kya chahiye |
|---|---|---|
| Leads / visits / bookings per source (counts) | ✅ **Haan** — `source` + `visitStatus` + `stage` | Source dropdown (canonical list — 21:25 (e)1) taaki spelling-variants na banein |
| Leads / visits / bookings per project | ✅ **Haan** — `property` field (`enquiriesByProject` hai) | Project naam saaf rakho (slug/name ek hi) |
| Agent-wise: leads handled, calls, visits done, bookings, response time, overdue | ✅ **Haan** — `agentId` + `callCount`/`events` + `visitStatus` + `stage` | Kuch nahi |
| Overall CPL | ⚠️ **Sirf overall** — `settings.monthlySpend` ÷ mahine ke leads | Mahine ke leads = `createdAt` filter (activity view) |
| Overall Cost Per Visit | ⚠️ Haan lekin **fix chahiye** — `costPerVisit` abhi booked+done dono ginata hai; honest = sirf **done** | Ek-line code fix at build time (21:25 #7) |
| Overall Cost Per Booking | ⚠️ Haan (monthlySpend ÷ Booked) — cohort note ke saath | Stage-event timestamp verify (21:25 #11 — Booked kab hua) |
| Burn rate (₹/day), budget bacha % | ❌ **Nahi** — spend ka koi date-wise record nahi, sirf ek monthly number hai | **Spend entries table** (source + date/period + ₹) — isse burn rate + trend khulega |
| Spend split by source / source CPL / source cost-per-visit / source cost-per-booking | ❌ **Nahi** — spend ek hi number hai | **Per-source spend entries** (source + week/month + ₹) — 21:25 (e)4 |
| Spend by campaign / campaign CPL | ❌ **Nahi** — campaigns table hi nahi hai | **`campaigns` table** (name, platform, project, budget, spend, dates, status) + `leads.campaign_id` — main report (e) Phase 1 |
| Spend by project | ❌ **Nahi** — spend project se juda nahi | Campaign ka project tag (upar wali table se) |
| Source ROI (₹ return) | ❌ **Nahi** — deal value/brokerage field hi nahi | **Deal value field** (Booked par booking amount / brokerage ₹) — 21:25 (e)4 |
| WhatsApp kharcha per lead | ❌ **Nahi** — messages abhi queue/simulator me hain, asal send count nahi | WhatsApp activation ke baad: sent count × Meta rate (rate card WHATSAPP_ACTIVATION.md §4) |
| Portal package effective CPL | ❌ **Nahi** — package cost kahin enter nahi hota | Spend entry me "package" type (portal + monthly ₹ + renewal date) |
| Benchmark comparison display | ✅ **Haan** — static ranges is report se (source + date ke saath) | Ranges ko code me source+date ke saath rakho; har 6 mahine review |
| "Paisa vasool / Band karo" labels | ⚠️ Rule ban sakta hai, data nahi | Labelling rule (≥30 leads + ≥4 hafte + asal spend) code me; labels tabhi jab per-source spend aaye |

**Schema additions ka final hisaab (21:25 se tied):** (1) `spend_entries` (source/campaign + period/date + ₹ + type: ad/package/whatsapp) — burn rate + source CPL khulta hai. (2) `campaigns` table + `leads.campaign_id` — campaign/project money view khulta hai. (3) `leads.deal_value_inr` (optional, Booked par) — ROI khulta hai. (4) `leads.lost_reason` + enquiry-time field — leak ka "kyun" khulta hai. Teeno-chaaron chhote hain, Phase 1 ke andar hain.

### (d) Simple-Words Explanation — founder ke liye

#### Aap kya bana rahe ho (ek paragraph, bina jargon)

> Aap apni company ke liye ek **paisa-control screen** bana rahe ho — jaise ek dukaan ka hisaab-kitaab wala register, lekin phone par. Is screen par ek nazar me dikhega: **is mahine kul kitna paisa ads par laga, wo paisa kahan-kahan gaya (Facebook/Instagram, 99acres, Magicbricks, Google — har jagah ka alag hisaab), aur us paise se kya aaya — kitni enquiry aayi, kitne log site dekhne aaye, kitni booking hui.** Matlab har source ke liye ek saaf jawab: "yahan ₹10,000 lage, 40 enquiry aayi, 5 visit hue, 1 booking hui — ek enquiry ₹250 ki padi, ek booking ₹10,000 ki padi." Jo source paisa vasool karega wo upar dikhega, jo paisa kha raha hai aur kuch nahi de raha wo neeche — aur aap hafte me ek baar 10 minute dekh kar faisla loge: kahan paisa badhana hai, kahan band karna hai. **Ek baat pakki:** screen par jo number dikhega wo aapka asal number hoga; market ke number sirf neeche chhoti line me "market me aam taur par aisa hota hai" bolne ke liye honge — dono kabhi mix nahi honge.

#### Har portion kya dikhayega aur kyun (ek line har ek)

| Portion | Ek line me kyun |
|---|---|
| Total spend (aaj/hafte/mahine) | Paisa kitna gaya — sabse pehla sawaal. |
| Burn rate (₹/day) | Roz kitna jal raha hai — budget kab khatam hoga, pehle se pata chale. |
| Source-wise spend split | Paisa kahan-kahan gaya — Meta kitna, portal kitna, Google kitna. |
| Campaign-wise spend | Kis ad/project push par kitna laga — budget vs asal kharcha. |
| Project-wise spend | Kis project par paisa laga — kaunsa project paisa kha raha hai. |
| Leads/Visits/Bookings per source | Us paise se kya aaya — enquiry, visit, booking har source ki. |
| CPL (ek enquiry ka kharcha) | Ek enquiry kitne ki padi — sources ki tulna ka pehla number. |
| Cost per visit | Ek asal site visit kitne ki padi — **ye CPL se zyada sach bolta hai** (sasti enquiry jo visit na kare, bekaar hai). |
| Cost per booking | Ek booking kitne ki padi — **sabse sachha number**, paisa yahi se vasool hota hai. |
| Conversion % per source | 100 enquiry me se kitni visit/booking bani — source ki quality. |
| ROI ranking | Kaun source sabse zyada paisa vasool — **sirf tab jab data pakka ho** (30+ leads, 4+ hafte). |
| Agent money view | Kaun agent kitne leads sambhal raha hai aur kitni booking la raha hai. |
| WhatsApp kharcha | Message ka kharcha alag line — chhota hai lekin asal hai, chhupa nahi rahega. |
| Benchmark line | Market me aam range kya hai — apne number ko samajhne ke liye, apna number banane ke liye nahi. |
| Leak money (andaaza) | Atke hue leads me kitna paisa fansa hai — andaaza hai, label ke saath. |

#### Weekly check routine — hafte me ek baar, 10 minute (if-then rules)

**Har Monday (ya hafte ke pehle din), is order me dekho:**

1. **Pehle paisa dekho (2 min):** Is hafte kul spend kitna? Burn rate (₹/day) budget ke hisaab se theek hai?
   - **IF** mahine ka budget 80% se zyada kharch ho gaya aur mahina aadha baki hai → **THEN** sabse kamzor source ka spend kam karo (neeche wala rule).
2. **Phir return dekho (3 min):** Har source ke leads, visits done, bookings (count ke saath).
   - **IF** kisi source par **30+ leads** aa gaye, **4+ hafte** ho gaye, aur **0 visits** → **THEN** wo source band karo ya uska budget aadha karo — paisa jal raha hai.
   - **IF** kisi source ka **cost per visit** doosre sources se **2× zyada** hai (30+ leads ke baad) → **THEN** uska budget ghata kar behtar source par dalo.
   - **IF** kisi source se **booking aayi** aur cost per booking sabse kam hai → **THEN** uska budget **20–30% badhao** (ek saath double kabhi nahi — pehle chhota badhao, agle hafte phir dekho).
3. **Phir speed dekho (2 min):** Pehli call kitni der me gayi? (Benchmark: 5 minute me call = qualify hone ke odds 21× — MIT/InsideSales 2007 study.)
   - **IF** "1 ghante ke andar call" wale leads **50% se kam** hain → **THEN** problem ads me nahi, follow-up me hai — pehle call speed theek karo, budget mat badhao.
4. **Phir leak dekho (2 min):** Kitne leads par abhi tak call nahi gayi? Kitne overdue hain?
   - **IF** 24 ghante se bina call wale leads **10 se zyada** hain → **THEN** naye ads se pehle purane leads par call karwao — paisa pehle hi lag chuka hai un par.
5. **Phir fatigue dekho (1 min):** Kisi campaign ka CPL pichhle 2 hafto se lagataar badh raha hai?
   - **IF** CPL **30%+ badh gaya** bina kisi wajah ke → **THEN** ad ka photo/video badlo (creative fatigue — wahi ad baar-baar dekh kar log thak jate hain; market rule: har 2 hafte naya creative).

**Mahine ke aakhir me (30 min):** Source ROI ranking dekho (sirf 30+ leads wale sources par) → sabse behtar 2 sources ka budget badhao, sabse kamzor 1 ka band/ghato → portal package renewal se pehle us portal ka effective CPL (package ÷ leads) zaroor dekho → apna mahine ka asal CPL/cost-per-visit/cost-per-booking note karo — **3 mahine baad yahi aapka apna Jaipur benchmark banega**, market wale numbers ki zaroorat kam ho jayegi.

**Kabhi mat karo:** 3–5 leads dekh kar source band karna · ek hafte ke number par budget double karna · CPL akela dekh kar faisla lena (cost per visit/booking dekho) · benchmark number ko apna number samajhna.

### (e) Devil's Advocate — money-control spec par hamla (kya leak phir bhi chhupa rahega?)

| # | Chhupa leak (spec me kya missing hai) | Fix ya honest Phase-2 note |
|---|---|---|
| 1 | **Portal package renewal waste** — 99acres/Magicbricks package ₹3,149+/mahina (broker package, GrowthSparx 2026) auto-renew ho jata hai; agar leads nahi aayi to paisa chup-chaap jata rahega. Spec me package sirf ek spend line hai — renewal date par alert nahi. | **Fix (Phase 1):** Spend entry me package type + **renewal date** + "is package se kitne leads aaye" — renewal se 7 din pehle dashboard par warning: "Package renew hone wala hai — isse X leads aaye, effective CPL ₹Y. Renew karein ya nahi?" |
| 2 | **Agent salary cost per booking** — Ads ka kharcha dikhega, lekin agent ki salary + petrol + time ka kharcha booking par kitna pada, ye nahi dikhega. Ek booking asal me ad-cost + salary-cost dono se banti hai. | **Phase 2 (honest):** Agent monthly cost field (salary + fixed) → "full cost per booking = (ad spend + team cost) ÷ bookings". Phase 1 me label saaf: "Ye sirf ad kharcha hai — team kharcha isme nahi hai." |
| 3 | **Dead-lead reactivation cost** — Purane Lost/cold leads ko dobara jagane (WhatsApp blast, calls) ka kharcha aur usse aayi booking — spec me reactivation alag se nahi dikhta; wo naye leads ke numbers me ghul jayegi. | **Fix (Phase 1 halka):** Reactivation campaign ko alag campaign tag do ("Purane leads jagana — Dec") — uska spend + usse aayi visits/bookings alag dikhengi. Source = purana source hi rahega, campaign alag. |
| 4 | **WhatsApp cost per lead chhupa reh sakta hai** — Drip ke 7 touches × ₹0.8631 ≈ ₹6/lead + reminders + GST + provider fee. Chhota hai lekin 1,000 leads par ₹6,000+ — CPL me ghul kar "ads mehenga" lagega. | **Fix (Phase 1 spec me hai — M8):** WhatsApp kharcha alag line, per-lead add-on ke saath: "CPL ₹300 (ads) + ₹6 (WhatsApp) = ₹306 asal". Activation ke baad asal sent-count se. |
| 5 | **Creative fatigue ka paisa-leak** — Wahi ad 3–4 hafte chale to CPL chup-chaap 30%+ badh jata hai (frequency >3/7din, CTR −25% — practitioner rules). Phase 1 me frequency/CTR data nahi hai (Meta API nahi) — sirf CPL trend dikhega. | **Phase 1 partial:** Campaign CPL trend line (hafte-dar-hafte) + "CPL 30%+ badha — creative badlo" nudge. **Phase 2:** Meta API se frequency/CTR + fatigue labels ("Creative limited/fatigue" — Meta khud deta hai). |
| 6 | **GST + agency fee + tools ka kharcha** — Ad spend par 18% GST (₹1,00,000 ads = ₹1,18,000 pocket se — Marketlube via ArthaLeads, Nov 2026), agency management fee (₹15,000–₹75,000/mahina typical — Lenoretech 2026), CRM/tool fees. Spec sirf ad spend gin raha hai — asal pocket kharcha zyada hai. | **Fix (Phase 1):** Spend entry me "GST mila kar asal kata hua ₹" dalne ka rule (jo bill par kata, wahi) + alag fixed-cost lines (agency fee, tools) monthly view me. Label: "Ad spend (GST sahit)" vs "Fixed kharcha". |
| 7 | **Duplicate/shared portal leads ka double-count** — Ek hi banda 99acres + Magicbricks + Meta teeno par enquiry kare to teen sources ka CPL "sasta" lagega, lekin asal banda ek hai (L5 phone-merge sirf pehla source rakhta hai — 21:25 #9). Paisa teen jagah laga, booking ek. | **Fix (Phase 1):** "Repeat enquiries" count alag dikhao (event text se) + source table ke neeche note: "X leads ek se zyada source se aaye — pehla source gina gaya hai." Cost-per-booking overall hi sach hai, source-wise andaaza hai — label karo. |
| 8 | **Offline kharcha bilkul gayab** — Hoarding, pamphlet, site par chai-nashta, broker commission, exhibition stall (₹2L–₹15L per event — DGTG 2026) — ye paisa dashboard me kahin nahi. Owner sochega "sirf ads ka kharcha hai". | **Fix (Phase 1 halka):** Spend entry me "Offline/Other" source + note field. **Honest label:** "Dashboard sirf entered kharcha dikhata hai — jo enter nahi hua, wo nahi dikhega." |
| 9 | **Booking cancel/refund ka leak** — Booking ho gayi, phir cancel ho gayi to cost-per-booking jhootha behtar dikhega; stage wapas badalne par purani booking count mit jayegi (current-stage snapshot problem — 21:25 #5). | **Fix (Phase 1):** Bookings ever-reached (stage events se) gino + "Cancelled bookings" alag count jab stage Booked→Lost ho. **UNVERIFIED:** stage-change event hamesha likhta hai ya nahi — build time par verify (21:25 #11). |
| 10 | **Seasonality / launch spike ko "source kharab" samajhna** — Diwali/launch par CPL badh jata hai (auction mehenga), garmiyon me gir jata hai. Weekly if-then rule galat time par source band kar sakta hai. | **Fix (routine me hai):** Faisla 4-week rolling average par lo, ek hafte par nahi; month view me pichhle 3 mahine ka trend saath dikhao. **Phase 2:** Season note (festival/launch tag campaign par). |
| 11 | **Chhoti team ka data-entry bojh** — Har spend entry manual hai; staff bhool gaya to dashboard jhooth bolega ("spend ₹0, CPL free"). Ye sabse bada practical leak hai. | **Fix (Phase 1):** Hafte me ek fixed din (Monday routine me Step 0: "pehle spend entries check karo — Ads Manager/portal bill se milao") + report par "last spend entered" date har source ke liye (21:25 #10 pattern). **Phase 2:** Meta/Google API auto-spend (Connect-Ready path). |
| 12 | **Ek bada booking poora mahina "vasool" dikha dega** — Ek ₹1.5Cr booking ka brokerage baaki sab sources ke kharche ko dhak dega; ROI ranking ek outlier se bigad jayegi. | **Fix:** ROI ke saath hamesha count dikhao ("1 booking se") + 3-month rolling ROI hi ranking ka basis bane, ek mahina nahi. Labelling rule (≥30 leads) isiliye hai. |

### UNVERIFIED list (21:28 addendum)

| Baat | Kyun UNVERIFIED | Pakka karne ka step |
|---|---|---|
| Jaipur ke asal CPL/conversion numbers (hamare pilot ke liye) | Jaipur sources single-agency claims hain (Outprix, Lenoretech, Lokaal) — methodology publish nahi; koi official index nahi | Pilot ke pehle 2–3 mahine asal CRM + spend data naap kar apna benchmark banayein; tab tak market ranges sirf sanity check |
| Visit→booking asal healthy % (10% vs 20–35%) | Sources denominator alag rakhte hain (all done visits vs qualified/held) — dono "sach" ho sakte hain apni definition par | Hamare dashboard me definition fix karo (visits DONE) aur apna % naapo; benchmark line me dono ranges + definition note dikhao |
| Cost per booking ka sahi range (₹9K model vs ₹50K+ worked examples) | Funnel-rate assumptions alag hain (Realatic optimistic, Codingclave/GrowthSparx conservative) | Apna cost-per-booking cohort basis par 3 mahine naapo; tab tak koi range target mat banao |
| Pink Wall asal me kin sources par kitna kharch karta hai (portal packages, Meta, Google) | Client se confirm nahi hua (21:25 UNVERIFIED se carry-over) | Client se poochh kar spend-entry sources + package renewal dates usi hisaab se set karein |
| Booked stage-change par `stage` event hamesha likhta hai | store.ts me visit events verified hain; UI stage-change path is research me verify nahi hua (21:25 #11 carry-over) | Build/check time par code me verify karein; na ho to `bookedAt`/`lostAt` fields jodein |
| Meta ad fatigue thresholds hamare account par wahi honge | Practitioner rules (frequency >3, CTR −25%) general hain; chhote Jaipur audiences par jaldi fatigue ho sakta hai | Phase 2 me Meta API data se apne account ke thresholds naapein; Phase 1 me sirf CPL trend nudge |

### Sources (21:28 addendum — sab 6 December 2026 ko access kiye gaye)

**CPL / funnel benchmarks (India + Jaipur):**
- Realatic — Real Estate Digital Marketing Benchmarks India 2026 (channel CPL table, funnel cost model, city-tier table): https://realatic.com/blog/indian-real-estate-digital-marketing-benchmarks-2026/
- Realatic — Real Estate Lead Conversion Rates India 2026: Benchmarks (portal funnel, Tier-2 Jaipur 3–6%): https://realatic.com/blog/real-estate-lead-conversion-benchmarks-india-2026/
- Realatic — Real Estate Lead Conversion Rate in India: 1–3% (2026 Data) (stage table, city table): https://realatic.com/blog/real-estate-lead-conversion-india/
- Realatic — Real Estate CRM ROI India 2026 (with/without CRM conversion): https://realatic.com/blog/real-estate-crm-roi-benchmarks-india-2026/
- GrowthSparx — Real Estate Lead Generation Cost in India (2026): CPL, Portals & Site Visit ₹ (no official index; Sell.do ranges; worked cost-per-booking): https://growthsparx.com/blog/real-estate-lead-generation-cost-india.html
- Advora — Real Estate Digital Marketing India 2026 (published 30 Nov 2026; OwlClaw funnel 8–15% / 20–35%): https://www.advora.media/performance-marketing/real-estate-lead-generation-india-2026
- Propfocus — Real Estate Sales Funnel Calculator (stage ranges: contacted 55–75%, visit 8–18% of contacted, booking 8–15%): https://www.propfocus.in/tools/real-estate-sales-funnel-calculator
- CFOmatrix — Real Estate Startup Metrics: 13 KPIs (lead→visit 15–25%, visit→booking 5–15%, lead→booking 3–8% cohort): https://cfomatrix.in/insight/unit-economics/real-estate-startup-metrics
- ClosingFox — New Lead to Booking: Real Estate Funnel Benchmark 2026 (~10 done visits → 1 booking; Tier-2 Jaipur note): https://closingfox.com/real-estate-insights/real-estate-sales-funnel-benchmark/
- ClosingFox — Real Estate Lead Generation 2026: Portal vs Facebook vs Organic (channel CPL/conversion table): https://closingfox.com/for-business-owners/lead-generation-channels-real-estate/
- Codingclave — Digital Marketing for Real Estate India 2026 (segment CPL / cost-per-visit / cost-per-booking table): https://codingclave.com/guides/digital-marketing-for-real-estate-india-2026
- Realtica — Performance Marketing for Real Estate in India (₹5,581 cost per booking, 43 bookings, 90 days — single campaign): https://www.realtica.in/performance-marketing-real-estate
- DGTG — Real estate lead generation in India 2026: cost per site visit & booking (₹3,000–₹8,000/visit lead; ₹50,000–₹3L/booking): https://www.dgtg.in/grow/real-estate-lead-generation-india
- Makanify — Site Visit Conversion Benchmarks for Indian Builders (2026) (¼ qualified→scheduled, ⅔ scheduled→held, 1 in 10–15 held→booking): https://makanify.com/blog/site-visit-conversion-benchmarks-india
- ArthaLeads — Facebook Ads for Real Estate: Cost per Site Visit, India (agency CPL ranges ₹250–₹1,500; GST note; worked example): https://app.arthaleads.com/blog/facebook-ads-for-real-estate-india

**Jaipur-specific:**
- Outprix Real Estate (Jaipur) — FAQ: qualified CPL ₹120–₹200 affordable / ₹200–₹400 mid / ₹600–₹1,200 luxury: https://outprixrealestate.property/faq/
- Lenoretech — Real Estate Lead Cost in India 2026 (Jaipur developer campaigns: ~₹125 CPL at 65% qualified): https://www.lenoretech.in/guides/real-estate-lead-generation-cost-in-india.html
- Lenoretech — Real Estate Digital Marketing Agency in Jaipur (₹91 Google CPL, 19,000+ leads, 1,600+ visits — vendor account claims, updated 20 Nov 2026): https://www.lenoretech.in/real-estate-marketing/real-estate-marketing-jaipur.html
- AdsSarthi — Google Ads for Real Estate India 2026 (Tier-2 Jaipur/Lucknow/Indore ₹350–₹900/lead): https://www.adssarthi.com/blog/google-ads-real-estate-lead-gen-india.html
- Lokaal India — Meta Ads Jaipur (real estate CPL ₹250–₹600): https://digitalmarketing.lokaalindia.in/services/meta-ads
- ITD GrowthLabs — Lead Generation for Real Estate Developers in Jaipur (₹2,000–₹8,000 per qualified site visit; 0.5–2% lead-to-booking): https://itdgrowthlabs.com/services/industry-ads/lead-generation-for-real-estate-developers-in-jaipur.php

**Response time (5-minute rule — proper citation):**
- InsideSales.com / MIT Lead Response Management Study (presented 16 Oct 2007, MarketingSherpa B2B Demand Generation Summit; 6 companies, 15,000+ leads, 100,000+ call attempts; 5 vs 30 min: contact odds 100×, qualification odds 21×; close ratios NOT measured) — executive summary PDF: http://www.rhw.com/PREMIUM_FILES/MIT_Study__Conversion.pdf
- DigitalApplied — Speed-to-Lead Benchmarks 2026 (traces the 2007 study + HBR March 2011 "The Short Life of Online Sales Leads" anchor): https://www.digitalapplied.com/blog/speed-to-lead-response-time-benchmarks-2026-data-playbook
- TwinsAI — Speed to Lead research summary (2007 study + InsideSales 2021 vendor follow-up, 5.7M leads): https://www.twinsai.com/resources/speed-to-lead

**WhatsApp cost (rate card already in WHATSAPP_ACTIVATION.md §4):**
- Rapchik Media — WhatsApp Business API Pricing 2026: Cost per Lead in India (₹0.8631 marketing / ₹0.115 utility; ~₹4–5/lead illustrative): https://rapchikmedia.com/blog/whatsapp-business-api-pricing-2026
- Vistrow — WhatsApp Business API Pricing: What 2,000 Leads Cost (worked example): https://www.vistrow.com/blog/whatsapp-business-api-pricing-in-india-2026-what-2000-leads-a-month-actually-costs

**Ad fatigue:**
- TopGrowthMarketing — How to Spot Meta Ad Fatigue (frequency >3/7d, CTR −25%, retire at 1.3× CPA): https://topgrowthmarketing.com/how-to-spot-meta-ad-fatigue/
- Bytown — Ad Fatigue guide (Meta "Creative limited / Creative fatigue" labels): https://bytown.co/guide/ad-fatigue
- JetFuel Agency — How Fast Do Winning Ads Fatigue (3–4 week cadence): https://jetfuel.agency/how-fast-does-a-winning-ad-fatigue-the-refresh-cadence-we-use/

*Benchmark numbers agency estimates hain aur badalte rehte hain. Har 6 mahine in ranges ko dobara check karein — aur 3 mahine ke asal pilot data ke baad market ranges ki jagah apne Jaipur numbers ko primary benchmark banayein.*
