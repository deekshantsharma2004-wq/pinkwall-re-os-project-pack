# SELL-READY — Pink Wall Demo + Lead OS Demo (Founder Pack)

**Date:** 3 Dec 2026 · **Order:** Founder — "go ready to sell karo apne is product ko, errors dekho thode top notch"
**Live links:** Pinkwall https://pinkwall-demo.vercel.app · Generic (kisi bhi builder/broker ke liye) https://real-media-lead-os-demo-somil6.vercel.app
**Check ka tareeka:** Guardian Angel + Devil's Advocate — builder ≠ checker. Har page, har form, phone (390px) + desktop (1440px), screenshots apni aankh se, real-user personas (buyer phone par, agent, owner/admin, developer, UI/UX designer).

---

## 1. FRESH ERROR HUNT — RESULT

**Note pehle:** Is machine ka headless Chrome bahar ki sites nahi khol pata (ERR_TUNNEL_CONNECTION_FAILED — pehle se known). Isliye audit **local build** par hua, aur local build live ke **byte-identical** hai (Pinkwall home 22,680B = 22,680B; Generic home 61,088B = 61,088B — naap kar verify). Live par curl se har route 200 verify hua.

**28 pages check hue** (Pinkwall 16 + Generic 12), har page 2 size par = 56 screenshots (`qc-sell/` folder).

| Severity | Mila | Fix hua | Pending |
|---|---|---|---|
| Critical | 0 | — | — |
| High | 0 | — | — |
| Medium | 7 (asal) | 7 | 0 |
| Low | 0 | — | — |

**Asal finding (1 hi type ki, 7 jagah):** Generic demo me 3 WhatsApp buttons ka link pehle `href="#"` tha (listing enquiry, EMI, book-visit) — JS baad me asli link bharta tha, par agar koi pehle click kare to button **mrit (dead)** tha, page upar uchhal jata. **Fix:** teeno ko asli `wa.me` default link diya (demo number 910000000000, saaf text ke saath); JS ab bhi specific text se overwrite karta hai. **Rebuild + redeploy ho gaya** (deployment `dpl_Ei7Miv36h1RL65hLZs3pZJJonutz`), live par verify: `href="#"` count = **0**, saare routes **200**.

**Jo "error" nahi hai:** Audit me 56 Google-Fonts warnings aayi — ye sirf is machine ke band network ki wajah se hain; asli user ke phone par fonts load hote hain. Screenshots me isliye fallback font dikhta hai — design live par isse behtar dikhega.

**Persona tests (sab PASS):**
- **Buyer (phone):** Project page → enquiry form → success message → lead CRM board par dikhi. Bad phone (123) reject. Past date booking reject.
- **Agent:** CRM login gate → board par nayi lead → stage New → Contacted move hua. Lead age, search, KPI cards (4 Kul Leads, 2 Nayi, 1 Visit Booked) sahi.
- **Owner/Admin:** Board par sab ek nazar me; CSV export + Reset confirmation (purana fix) waisa hi.
- **Developer:** 0 JS page-errors, 0 broken images, 0 mobile overflow har page par, 404 branded, security headers live (purana fix round).
- **UI/UX designer (apni aankh):** Home, project page, CRM, generic home ke screenshots dekhe — saaf, premium, ek design language. Ek chhoti baat: Pinkwall home par WhatsApp float button neeche ke stats text ko halka dhakta hai (float hai, scroll par hat jata hai — acceptable).
- **Purane test suites dobara:** Flow **11/11 PASS** · Fix **32/32 PASS** (XSS, EMI ₹34,713 math, phone validation, duplicate merge, past-time reject).
- **Click-to-call live verify:** Pinkwall par `tel:+919251220418` (unki published number) har jagah. Shyam Vatika par imaandaar line: "RERA number abhi uplabdh nahi" — placeholder number kahin nahi chhapa.

**Verdict: Dono demos bechne ke liye ready hain** — demo ki seemaon ke saath (neeche §5).

---

## 2. SELL PACK (founder ke liye — phone par client ko dikhane ke liye)

### (a) 2-minute demo script — kis order me kya dikhana hai

Phone haath me lo, Pinkwall link kholo. Ye order rakho, har step par ek line bolo:

1. **(0:00) Home page** — "Sir, ye aapki nayi website hai — aapke logo, aapke rang me. Phone par khulti hai, kyunki buyer phone par hi dekhta hai."
2. **(0:20) Projects list** — "Saare 7 project ek jagah — photo, location, RERA number har card par. Buyer ko WhatsApp par 'bhai price kya hai' puchna hi nahi padega."
3. **(0:40) Ek project page kholo** — "Har project ka apna page — amenities, location, aur neeche teen button: Call, WhatsApp, Enquiry. Ek tap me baat shuru."
4. **(1:00) Enquiry form bharo (client ke saamne, usi ke naam se)** — "Ab dekho — form bharte hi kya hota hai."
5. **(1:15) CRM board kholo** — "Ye lead seedha aapke agent ke board par aa gayi. Agent card aage badhayega — New, Contacted, Visit Booked, Booked. Koi enquiry ghum nahi hogi. Aapko sab dikhega — kitni enquiry, kahan se, kisne call kiya."
6. **(1:35) EMI calculator** — "Buyer khud kist nikaal sakta hai — 'EMI kitni padegi' wala sawaal yahin khatam."
7. **(1:50) Band karo is line par** — "Ye abhi demo hai — aapki asli photos, price aur RERA number aate hi ye aapke domain par live ho jayega. Aur iske peeche poora lead system hai — WhatsApp par turant jawab, visit reminder, follow-up. Website sirf darwaza hai, system poora ghar hai."

**Dhyaan:** Demo me leads isi phone ke browser me rehti hain — client ko saaf bolo "demo me lead isi device par dikhti hai; asli system me ye aapke server par jayegi, har agent ko apni lead dikhegi." Jhootha vaada kabhi nahi.

### (b) Pitch lines (ready to speak — Hindi-English)

- "Sir, aapke paas project hai, naam hai — system nahi hai. Hum system banate hain."
- "India me 58% enquiry kabhi baat-cheet tak pahunchti hi nahi — form bhara, kisi ne call hi nahi kiya. Humara system ye leak band karta hai."
- "Website to sab bana dete hain ₹6,000 me bhi. Fark ye hai: humare paas website ke peeche CRM, agent panel aur follow-up system hai. Website darwaza hai, hum poora ghar dete hain."
- "Saara data, server aur accounts aapke naam par — hum kabhi bandhan (lock-in) nahi rakhte. Data kabhi bhi CSV me le sakte ho, likhit me."
- "Price hum chhupate nahi — rate card saaf hai. Server aur WhatsApp ka kharcha aap seedha company ko doge, hum beech me ek rupaya nahi lete."
- "Guaranteed leads ka vaada hum kabhi nahi karte — jo karta hai, wo jhooth bol raha hai. Hum system ka vaada karte hain: har enquiry pakdi jayegi, har lead par call hoga, sab aapko dikhega."

### (c) Price card — final check (verified band ke saath)

| Package | Price | Band check |
|---|---|---|
| **Listings Website** | ₹24,999 + ₹1,999/mo care | India me RE website ₹5,999–₹35,000 me bikti hai (Createxo ₹3k–30k/yr, GR8Creates ₹5,999+, Bot Media ₹35,000 — 3 Dec research). ₹24,999 band ke andar, upar-wala hissa — sahi hai kyunki hum sirf website nahi, CRM board + booking + EMI bhi dete hain. |
| **Full Lead OS** | ₹39,999 + ₹5,999/mo care | Compare: LeadSquared sirf CRM ka kiraya ~₹1.5L/year (5 agent); custom dev firm ₹2.4–6L. Year-1 total (dono package + CP module) ₹1,70,973. Jeet: per-seat kiraya zero — agent badhne par price nahi badhta. |
| **Reels** | ₹9,999/reel · 8 reels ₹25,000/mo · Full social ₹35,000/mo | India shoot+edit band ₹10,000–40,000/reel. ₹9,999 band ke neeche-kinare par hai — pehle client ke liye theek, baad me badhaya ja sakta hai. |

**⚠️ Ek imaandaar caveat (rate card se):** Editor/cameraman ki **asal cost abhi UNVERIFIED hai** — abhi tak koi paid test edit nahi hua, koi written quote nahi aaya (Rate Card Decision 3). Isliye reels wale package par **margin ka daava mat karo** jab tak ek test edit na ho jaye. Website/Lead OS wale price isse affected nahi hain (wo Muse + founder time hai, cash cost sirf server/WhatsApp jo client seedha deta hai).

### (d) Objection answers (5 common — ready jawab)

1. **"Website to hai hamari."** → "Sir, website hai — par enquiry kahan jaati hai? Form bharne ke baad lead kis ke paas, kitni der me call hota hai — ye system aapke paas nahi hai. Hum website nahi bech rahe, hum **lead pakadne wala system** bech rahe hain. Website uska ek hissa hai. Chaaho to purani website par hi booking link/QR laga denge — website badalna zaroori nahi."
2. **"Price zyada hai."** → "₹6,000 wali website bhi milti hai, sir — sirf page banta hai, lead ghumti rehti hai. Humare ₹24,999 me website + CRM board + booking + EMI + care hai. Aur Full Lead OS ₹39,999 ek baar ka hai — LeadSquared type CRM ka kiraya hi ₹1.5 lakh saal ka hai, har saal. Humara system aapka apna hai — agent badhao, price wahi."
3. **"Leads ka guarantee?"** → "Guarantee koi imaandaar aadmi nahi dega — jo de, samajh lo jhooth hai. Hum ye guarantee dete hain: **jo enquiry aayegi, wo ghumegi nahi** — 60 second me WhatsApp jawab, agent ko call ka kaam, visit reminder, sab aapko report me dikhega. Leads laana website + Google profile + reels + follow-up, chaaron ka kaam hai — hum chaaron sambhalte hain."
4. **"Kitne din me hoga?"** → "Website: aapki photos, price aur RERA number milte hi **~1 hafta**. Poora Lead OS: **~2 hafte** (aapke server par setup ke saath). Reels: **2 din per reel** — same-day ka vaada hum kabhi nahi karte, quality girti hai."
5. **"Data hamara rahega?"** → "100% aapka. Server aapke naam, accounts aapke naam, data aapka. Kabhi bhi poora data CSV me nikaal sakte ho — ye likhit me milega. Hum chhod bhi dein to system aapka chalta rahega. Koi bandhan nahi."

### (e) Client-input checklist (ek page — client ko de do)

**Production shuru karne ke liye client se sirf ye chahiye:**
- [ ] Ek **named approver** (jo haan/na bole) + ek **final WhatsApp number** leads ke liye
- [ ] Har project ka **sahi RERA number, certificate ke saath** (Shyam Vatika ka placeholder `RAJ/P/2023/OOOO` fix karna hai)
- [ ] **Price list likhit me** (har project ki keemat/size range) — bina iske "Price on Request" rahega
- [ ] **Logo ki original file** (SVG/AI/EPS — abhi traced copy hai)
- [ ] **Asli site photos** (abhi renders hain, "artist's impression" likha hai) — ya shoot ki permission + ek din
- [ ] **Asli testimonials** (naam + photo ke saath, unki marzi se)
- [ ] Accounts ki **permission** (password kabhi nahi): domain, Google Business Profile manager access, Meta Business verification (unke phone se OTP — hum OTP kabhi nahi lete), apne naam ka server (~₹800/mo)
- [ ] **Purani lead list** (Excel/WhatsApp wali) system me daalne ke liye
- [ ] 50% advance (likhit niyam) — kaam shuru

---

## 3. CROSS-CHAT IDEAS — doosre products se RE ke liye

Dental OS Master File + Shivaaye se jo seekha, RE product me kaise lagega. **Abhi build nahi — sirf list.**

| # | Idea (kahan se) | RE me kya banega | Mehnat | Value |
|---|---|---|---|---|
| 1 | **Lead Leak Meter** (Dental Leak Meter Rank 1) | Har Monday owner ko ek number: "Is hafte ₹X phansa hai" — bina-call hui leads, no-show visits, bina-follow-up purani leads, har leak ke saamne "kisne theek karna hai". Data CRM me pehle se hoga — sirf report banana hai. | **LOW** | **HIGH** — pilot ke 30 din me client ko "system kaam kar raha hai" dikhane wala sabse bada saboot; renewal ka reason |
| 2 | **Super Admin (multi-client)** (Dental §4) | Hum ek screen se saare builders/brokers sambhalein: clients list, paisa board (MRR), connect status, support-enter (audit log ke saath), plan pause (data delete kabhi nahi). Client ka lead-data Super Admin me nahi — sirf business numbers. | MEDIUM | HIGH — 3+ clients ke baad bina iske sambhalna mushkil |
| 3 | **Feature toggles per client** (Shivaaye `features.js` + Dental §3) | Har feature ek switch: client ne jo package liya, wahi ON. OFF = feature chhupa + data surakshit + link kabhi 404 nahi. Kill switch (master taala) sirf humare paas. | MEDIUM | HIGH — ek hi codebase, har client ka alag package; upsell asaan ("locked" dikhega, error nahi) |
| 4 | **Onboarding checklist / migration playbook** (Dental ka sabse bada missing department) | Naya builder aaye to: purani lead list (Excel/WhatsApp) import + phone dedupe, project data chadhana, agent ko 10-minute training, pehli enquiry test. Bina iske pehla client yahin atkega. | LOW–MEDIUM | HIGH — Dental audit ne ise launch-gate bola hai; RE me bhi wahi hoga |
| 5 | **Supabase sync pattern** (Shivaaye — public booking sync PROVEN live 3 Dec) | Website form → seedha server database → CRM board par live lead. Shivaaye me 4 fix rounds ke baad proven hai (probe table, upsert rule, settings-save bug, hung fetch — chaaro seekh likhi hui). RE Phase 2 backend yahi pattern use karega — dobara galti nahi hogi. | MEDIUM | HIGH — yahi Phase 2 ka dil hai |
| 6 | **5-Minute Jawab SLA** (Dental Rank 2) | Har nayi enquiry par response-time napo; owner ko dikhao kis agent ne kitni der me call kiya. 5-min jawab = 21x qualification (MIT study, Dental file me sourced). | MEDIUM | HIGH — "Speed-to-Lead Scoreboard" pehle se hamare out-of-box list me hai; Dental se SLA wala hissa jud jayega |
| 7 | **Free Leak Audit (sales hook)** (Dental Rank 5) | Naye builder ko bechne se pehle uski purani lead list gin kar dikhao: "Aapki X enquiry bina call ke padi hain." Client ko apna phansa paisa dikhta hai — humara daava nahi. Walk-in pitch ka pehla step. | LOW | HIGH — sales ka darwaza |
| 8 | **Kill criteria / phase gates** (Dental §4.4) | Har client pilot ka pehle se likha pass/fail: "30 din me system se booked visits aaye ya nahi — na aaye to band/soch badlo." Founder ke dentist kill rule jaisa hi RE version. | LOW | MEDIUM — imaandaari + client ka bharosa |
| 9 | **Morning Guide** (hamara apna, Dental A25 morning huddle se match) | Roz subah agent ko WhatsApp: "Aaj pehle in 3 ko call karo." Pehle se plan me hai — Dental ne confirm kiya ye pattern kaam karta hai. | LOW | MEDIUM-HIGH |
| 10 | **Anonymous benchmarking** (Dental Rank 13, Phase 3) | "Aapka visit-no-show 30%, Jaipur ke builders ka average 25%" — bina naam. 10+ clients ke baad hi matlab hai. | MEDIUM | MEDIUM (retention) |

**Top 3 pehle:** Lead Leak Meter (1) → Onboarding checklist (4) → Supabase sync pattern (5, Phase 2 ke saath).

---

## 4. EK SOFTWARE — COMBINED CONCEPT (founder idea)

**Founder ka idea:** Alag-alag chats/products me jo problems solve ho rahi hain (RE Lead OS, Dental OS Super Admin/toggles, Shivaaye Supabase sync, Mission Control dashboard) — un sab ko baad me **combine karke ek hi software/platform** banaya jaye. "Ek hi jagah baith ke, apne ek software me saara."

### (1) Combined platform ka concept map

Ek login, ek design language, saare modules jude hue:

```
                    ┌─────────────────────────────┐
                    │   SUPER ADMIN (hum)          │  ← saare clients, paisa board,
                    │   ek screen, sab control     │    connect status, kill switch
                    └──────────────┬──────────────┘
                                   │ har client ka alag data (multi-tenant)
        ┌──────────────────────────┼──────────────────────────┐
        ▼                          ▼                          ▼
  CLIENT A (Builder)        CLIENT B (Broker)          CLIENT C (Clinic — kal)
        │                          │                          │
  ┌─────┴──────────────────────────┴──────────────────────────┴─────┐
  │  EK LOGIN KE ANDAR SAARE MODULES:                                │
  │  🌐 Website + Listings    📋 CRM / Lead Board                     │
  │  👤 Agent Panel           👑 Admin/Owner Panel                    │
  │  💬 WhatsApp Inbox        📅 Visit Booking + Reminders            │
  │  🎬 Reels/Social Calendar 📊 Analytics + Leak Meter               │
  │  🧮 EMI/Tools             ⚙️ Feature Toggles (package ke hisaab)  │
  └──────────────────────────────────────────────────────────────────┘
```

**Modules kaise jude hain (ek lead ki journey):**
Website/Reel/GBP se enquiry → WhatsApp auto-reply (60 sec) → CRM board par lead → Agent panel me call ka kaam → Visit booking + reminder → Visit done → Booking → Owner panel me report + Leak Meter me number. **Har module wahi data padhta hai** — ek jagah badla, sab jagah dikha. Yahi "combined" ka matlab hai: alag-alag tools nahi, **ek hi data, ek hi login, ek hi design**.

### (2) Doosre products se kya-kya uthaya jayega

| Kahan se | Kya uthayenge | RE me roop |
|---|---|---|
| **Dental OS** | Super Admin (clients list, paisa board, support-enter + audit, pause-not-delete) | Multi-builder control room |
| **Dental OS** | Toggle system 3-layer (Kill Switch / Entitlement / Client Toggle) + NEVER list (jo switch board par hai hi nahi) | Package-wise features; "guaranteed leads" type cheezein NEVER list me |
| **Dental OS** | Leak Meter (Rank 1) | Lead Leak Meter — har hafte phansa paisa ek number me |
| **Dental OS** | Onboarding/Migration playbook (sabse bada missing department) | Builder onboarding checklist + purani lead import |
| **Dental OS** | Phase gates + kill criteria | Pilot pass/fail pehle se likha |
| **Shivaaye** | Supabase sync pattern (proven live, 4 fix rounds ki seekh) | Website form → server → CRM live |
| **Shivaaye** | `features.js` registry (feature ON/OFF, table band, hint text) | Toggle board ki neev — pehle se bana hai, bada karna hai |
| **Shivaaye** | Backend Connect panel pattern (client khud connect kare, technical shabd nahi dikhte) | "Connect karo → OTP dalo → Ho gaya" onboarding |
| **Mission Control** | Ek-screen dashboard soch (daily decisions front, system stats chhote) | Owner panel + Super Admin ka layout |
| **RE (apna)** | Lead OS, Morning Guide, Speed-to-Lead, Dead-Lead Revival, Listing View Alert | Platform ke RE modules |

### (3) Shuruaat kaise hogi — Phase 1/2/3 roadmap (simple)

**Niyam pehle:** Combined platform **baad** ki baat hai. Pehle jo **bik sakta hai** wo bane — ek client, ek system, paisa aaye. Platform tab bane jab 3+ clients ho jayein aur dard asal ho.

| Phase | Kya banega | Kyun pehle | Bikta hai? |
|---|---|---|---|
| **Phase 1 (abhi)** | Pinkwall jaisa single-client system: Website + CRM + WhatsApp + Agent/Admin panel (client ke apne server par, Supabase sync pattern se) | Yahi bik raha hai; demo ready hai; pehla paisa yahin se | ✅ Haan — ₹24,999 + ₹39,999 packages |
| **Phase 2 (2–3 clients ke baad)** | Feature toggles (package-wise ON/OFF) + Lead Leak Meter + onboarding checklist + ek Super Admin **basic** (clients list + paisa board + connect status) | Doosra-teesra client aate hi "sab ek jagah" ki zaroorat padegi; toggles se ek codebase sab clients ke liye | ✅ Care plans (₹1,999–5,999/mo) yahi se badhenge |
| **Phase 3 (5–10 clients ke baad)** | Poora combined platform: multi-tenant ek server, self-serve signup ("Connect karo → OTP → Ho gaya"), social/reels calendar andar, benchmarking, Dental module bhi isi platform par (clinic = ek aur client type) | Tab tak Meta approvals, pricing proof, support system ban chuka hoga | ✅ Subscription model — yahi asal "ek software" hai |

### (4) Risks / mistakes list (pehle se likhi — founder ka niyam)

1. **Sabse bada risk: platform pehle, client baad me.** Ek software banane me mahine nikal jayenge aur paisa zero. **Guard:** Phase 1 single-client pehle bikega; platform Phase 3 me hi. (Dental ka bhi yahi sabak: build NOT authorized jab tak Product Lock na ho.)
2. **Ek server par sab clients = ek galti, sab band.** Multi-tenant me data leak sabse bada khatra (ek builder doosre ki leads dekh le). **Guard:** Har row par client_id + database lock (RLS), 2-client isolation test har release par — Dental design me ye gate pehle se hai.
3. **Toggle galat ON = client ko wo feature dikha jiska paisa nahi diya / ya data tod diya.** **Guard:** Toggle test matrix (ON test + OFF test + data-safe test) har feature par — Dental §4.2 wala 8-test pattern.
4. **Super Admin se client ka data dekhna = bharosa khatam + DPDP risk.** **Guard:** Support-enter sirf audit log ke saath; Super Admin me lead ki personal detail nahi, sirf business numbers.
5. **Meta/WhatsApp approval ka time UNVERIFIED hai** — self-serve WhatsApp connect usi par atka hai. **Guard:** Phase 1–2 me Muse-assisted setup (client sirf OTP de); self-serve Phase 3 me.
6. **Do products (RE + Dental) ek saath combine karne ki jaldi** = dono aadhe. **Guard:** Pehle RE platform prove karo (3+ paying clients), phir Dental module jodo. Ek-ek karke.
7. **"Ek software" ka matlab "sab kuch ek me ghusado" nahi hai.** Jo cheez client ko nahi chahiye wo toggle OFF rahegi — warna software bhaari aur confusing hoga, agent use hi nahi karega.
8. **Pricing abhi proven nahi hai** (koi client ne abhi haan nahi bola). Platform ki subscription price pilot ke baad hi decide hogi — pehle se number mat bandho.

### (5) Implementation architecture — concrete (Dental Master File ke asal design se, guess nahi)

Ye design Dental OS Master File (`~/workspace/dental-os-product/MASTER_FILE_DENTAL_OS_2026-12-03.md`) ke §3 (Phase+Toggle+Validation) aur §4 (Super Admin) se seedha uthaya gaya hai, Shivaaye ke chalte hue code ke saath. RE me sirf naam badlenge: `clinic_id` → `client_id`, Clinic Admin → Builder/Broker Admin, Doctor/Reception → Agent/Telecaller, Patient → Buyer.

**A. Tenant model — har client ka data alag (Master §4.2)**
- **Raasta 1 (RECOMMENDED): ek hi Supabase project, har table par `client_id` column, Row Level Security (RLS) se database khud rokta hai** — Client A ka login Client B ki row dekh hi nahi sakta, app galti kare tab bhi leak nahi. Naya client = ek row, turant live. (Master §4.2, Raasta 1.)
- **Raasta 2 (Shivaaye wala): har client ka apna Supabase project + Backend Connect panel** — data sach me client ke paas, par 50 clients = 50 projects sambhalna mushkil, self-serve mar jata hai. Pilot ke liye sahi, platform ke liye default nahi; baad me "apna database" premium option ban sakta hai. (Master §4.2, Raasta 2.)
- **Raasta 3 (schema-per-client): SKIP** — chhoti team ke liye kaam bahut badh jata hai. (Master §4.2, Raasta 3.)
- **Multi-branch:** `client_id` (group) ke andar `branch_id` (jagah) — ek builder ke kai offices/sites; agent ek login se branch switch kare; lead group me shared, report branch-wise + combined. Structure abhi, UI baad me. (Master §4.2 multi-branch.)
- **⚠️ FOUNDER DECISION PENDING:** Master File §4 ka header khud kehta hai "Option 1/2/3 — FOUNDER PICK PENDING, yahan decide NAHI kiya". Salah Raasta 1 ki hai, par final pick founder ki hai — platform build se pehle ye ek decision lena hoga.

**B. Per-tenant isolation test — har release par mandatory (Master §4.2 + §4.4)**
- 2 test clients banao (Test Builder A, Test Builder B), dono me lead daalo, phir A ke login se B ki lead nikaalne ki koshish karo (list, search, CSV export, direct ID guess — chaaro raaste). **A ko B ka data dikha = FAIL, release rukega.**
- Har nayi table par yahi test — "kisi table par RLS bhool gaye = sab clients ka data khul sakta hai" (Master §4.2, Raasta 1 nuksan). Phase 1 gate me ye test pehle se likha hai: "2-clinic isolation test pass" bina Phase 2 ka vaada nahi (Master §4.4).

**C. Toggle system — RE application (Master §3.2, Shivaaye `features.js` par khada)**
- **4 tarah ke switch, kabhi ek mat samjho** (Master §3.2.1): (1) **Kill Switch** — sirf hum (Super Admin), risky integration par hamesha, seconds me bina naya code; (2) **Entitlement** — billing se aata hai (Listings ₹24,999 vs Full Lead OS ₹39,999 package), flag ON par plan me na ho to feature "locked" dikhega (upsell), error nahi; (3) **Client Toggle** — Builder Admin apne haq ke andar ON/OFF kare (Shivaaye ka `features.js` registry yahi hai — `site/src/lib/features.js`, founder order 2026-12-02, pehle se bana hai: har feature ka id, group, defaultOn, entity, needs); (4) **Release Flag** — naya feature pehle 1 pilot client par, phir dheere-dheere (owner + remove-by date lazmi).
- **Switch kahan rahega:** Raasta 1 me do tables — `feature_flags` (key, kind, default, owner, remove_by) + `flag_overrides` (kis client ke liye kya, kisne, kab, kyun), har row par `client_id` + RLS. Code sirf ek sawaal puchega: `featureOn('whatsappBot', {clientId, branchId, role})`. (Master §3.2.2.)
- **Faisla ka order (takraav ho to):** Kill → NEVER → Entitlement → Client setting → Branch setting → Release ring (hash, random kabhi nahi) → Default (purane features ON, naye integrations OFF). **Role switch ko ulta nahi karega** — role sirf kam kar sakta hai (agent ko paisa/report tab nahi dikhega chahe toggle ON ho). (Master §3.2.3.)
- **OFF ka vyavhaar har jagah ek jaisa:** Admin tab gayab (khali page nahi — Shivaaye hard rule: "OFF renders nothing — no empty div, no dead link, no orphan CTA", `features.js` header); website par section gayab, purana link khule to dostana page ("ye seva abhi uplabdh nahi, sampark karein: number"), 404 kabhi nahi; data layer naya likhna mana karega saaf jawab ke saath (`feature_off` + audit — Shivaaye `refuseFeature` pattern), **padhna/export hamesha khula**; automation queue me naya message nahi jayega, purani queue ruki rahegi delete nahi. (Master §3.2.5–3.2.6.)
- **Dependency rules:** WhatsApp integration OFF → bot/reminder/broadcast queue me rukenge (PENDING_META pattern, ON hote hi wahi se chalenge); Booking OFF → nayi enquiry band, purani leads dikhengi; Billing OFF → purane bills + export chalega, paisa data kabhi delete nahi. (Master §3.2.5 table, RE naam ke saath wahi.)
- **Audit:** har toggle badlav `audit_log` me — kisne, kab, purana → naya, wajah. Super Admin ka support-enter bhi isi me. Bina log ke switch badalna = kabhi nahi. (Master §3.2.8.)
- **RE NEVER list (switch board par hoga hi nahi):** guaranteed leads ka daava, fake reviews, per-lead fee wala model, AI photo ko asli batana, unofficial WhatsApp. Jo list me nahi, use koi ON kar hi nahi sakta — yahi sabse mazboot taala hai. (Master §3 NEVER rule ka RE roop.)

**D. Super Admin — hum kya dekhenge (Master §4.3)**
1. **Clients list** — naam, area, plan, status (trial/active/paused/band), join date, last login.
2. **Paisa board** — har client se kitna aana hai/aaya, renew kab; total MRR ek number me.
3. **Support-enter** — client bole "ye nahi chal raha" to hum uske panel me jaakar dekhein; **har enter audit log me** (kisne, kab, kyun). Bina log ke enter = kabhi nahi.
4. **Plan badalna/pause** — payment nahi aaya → login band, **data delete kabhi nahi**, export hamesha khula ("aapka data aapka" wala vaada yahin se banta hai).
5. **Connect status** — kis client ka WhatsApp/website/domain connected hai, kis ka pending.
6. **System health** — kitne messages gaye, kahan error aaya, database kitna bhara.
**Jo Super Admin me NAHI hoga:** client ki leads ki personal detail ki list — wo client ka data hai, humara nahi. Super Admin sirf business chalata hai, leads nahi dekhta. (Master §4.3 ka DPDP rule, RE par waisa hi.)

**E. Self-serve onboarding — RE flow (Master §4.4 ka pattern)**
- **Phase 1 — Muse-assisted (pilot clients, abhi wala tareeka):** Client signup (naam, mobile, area) → account + pilot shuru → Admin panel me **Connect panels** (Shivaaye Backend Connect pattern: secret key panel khud reject karta hai — `backend.js` line 531: `sb_secret_`/`service_role` keys rejected; sirf publishable key chalti hai) → Website Connect ("meri website hai" → booking link/QR, website edit zero; nahi hai → hum banakar denge) → WhatsApp Connect (Muse setup kare, client sirf OTP/permission de — hum OTP kabhi nahi lete) → Agent invite (mobile/email link) → **pehli enquiry test → live**.
- **Phase 2 — asli self-serve (Meta approval ke baad):** WhatsApp Embedded Signup (Facebook popup → number chuna → ho gaya, token server par automatic). Shart: humare Meta App ko Advanced Access approval — kitne din lagega **UNVERIFIED**, isliye Phase 1 pehle chalega. (Master §4.4.)
- **Har step ka rule:** client ko technical shabd nahi dikhenge — "Supabase/RLS/JWT" andar ki baatein hain; client ko dikhega: "Connect karo → OTP dalo → Ho gaya." (Master §4.4.)
- **Shivaaye sync seekh (RE Phase 2 backend me seedha lagegi):** public form se server push 4 fix rounds ke baad proven hai (`shivaaye-dental/07_STATUS_DECISIONS/STATUS.md`, 3 Dec): anon = plain INSERT (upsert ko UPDATE privilege chahiye jo anon ke paas nahi — 42501), SERVER_COLUMNS allowlist (ek galat column = poora insert fail), PGRST204 self-heal (lagging column strip karke retry + drift note), keys per-device wala jaal (public sync ke liye publishable key build-time par bake karni hogi — launch blocker, pehle se likha hai). RE me ye chaaro galtiyaan dobara nahi hongi.

**F. Per-client cost — platform economics (Master cost sheet + ECOSYSTEM_PLAN)**
| Kharcha | Rate (source) | Matlab |
|---|---|---|
| Supabase (Raasta 1, ek project sab clients ke liye) | Free: 500 MB DB, 1 GB storage; Pro **$25/mo (~₹2,100)** ek project (Master §4.2 + cost sheet) | Shuru me ₹0; bade hone par **saare clients milkar ~$25/mo** — per-client kharcha lagbhag zero |
| Supabase (Raasta 2, har client ka apna) | Free per project, par sambhalna mushkil | Pilot-only pattern |
| Client ka apna server (single-client Phase 1 model) | Hostinger KVM 2 **₹779–799/mo intro, ₹1,199 renewal + GST** (ECOSYSTEM_PLAN) | Client seedha pay karega — hum beech me markup nahi |
| Meta WhatsApp messages | Utility ₹0.115, Marketing ₹0.8631 + GST; 1,000 service free (Master cost sheet) | Client ke naam, pass-through — humara kharcha nahi |
| WhatsApp bot brain (LLM, agar lage) | ~₹859–1,352/mo all-in at 300 chats/mo (Master cost sheet model) | Phase 2+; pehle rules-based bot |
| **Platform floor (pehla paying client)** | ~$45/mo (Vercel Pro $20 + Supabase Pro $25) + domain (Master company-setup research) | Build+pilot ₹0; pehla paying client aate hi ye floor lagega — price me pehle se socha hua |

**G. Phase gates — agla phase kab khulega (Master §4.4 ka RE roop)**
- **Phase 1 gate (pilot pass):** 30 din me system se **booked site-visits aaye** (na aaye to band/soch badlo — kill rule) + Meta send live proven + Supabase connect proven + **2-client isolation test pass** + independent checker pass. Bina iske Phase 2 ka vaada nahi.
- **Phase 2 gate:** Leak Meter ke numbers se proof (phansa paisa ghata ya nahi) + response-time SLA napna shuru.
- **Har phase par:** bina verification "complete" nahi (founder CONFIRMATION RULE).

---

## 5. HONEST PENDING LIST

**Client se (Pinkwall):** RERA certificates (khaas Shyam Vatika), written price list, asli photos ya shoot permission, logo original file, asli testimonials, ek final WhatsApp number, named approver, accounts ki permission (domain/GBP/Meta/server), purani lead list, 50% advance.

**Phase 2 backend (code ka kaam, client ki haan ke baad):** Leads abhi browser (localStorage) me hain — demo me saaf likha hai, fake backend nahi banaya. Asal ilaaj: Supabase sync pattern (Shivaaye-proven) + Krayin/Chatwoot client ke server par (Hostinger KVM 2, ~₹779–799/mo + GST client seedha dega). CMS bhi Phase 2 me.

**Sell se pehle founder ke 2 faisle:** (1) Reels package ka editor test — ek paid test edit karke asal cost verify karo, tabhi margin bolo. (2) Pinkwall ko demo dikhane ka din — script ready hai (§2a).

## 6. UNVERIFIED (saaf-saaf)

- Pinkwall ke stats (10+ saal, 5 lakh sq yd, 1000+ families) aur RERA numbers — unki website ke daave, certificate se verify production gate hai.
- Editor/cameraman ki asal cost — koi test edit/quote nahi (Rate Card Decision 3).
- Jaipur me ₹24,999/₹39,999 par client ki haan — abhi tak kisi client ne price par haan nahi bola; band research se hai, proof pilot se aayega.
- Live site par asli phone (iPhone/Android) ka render — headless test + curl verify hai; founder ka phone check baaki hai.
- Lighthouse/Core Web Vitals score — run nahi kiya.
- Google indexing status, WhatsApp/Facebook share preview ka asal render.
- Meta template approval ka exact time; Supabase Free ke limits Phase 2 me dobara check honge.

---

**Files:** Screenshots `qc-sell/` (56 + persona flows) · Test script `tools/test-sell.mjs` · Findings `qc-sell/findings.json` · Purane reports: `FIX_REPORT.md`, `FLAWS_AUDIT.md`, `ECOSYSTEM_PLAN.md`, `REEL_RESEARCH_DfuPIKHITDQ.md`
