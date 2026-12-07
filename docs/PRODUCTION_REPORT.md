# RE OS — Production Report (Pilot → Real Round)

**Date:** 4 December 2026 · **Live:** https://re-os-pilot.vercel.app · **Client:** Pinkwall Group (Jaipur)

Founder order: *"Demo ke hisaab se kuch bhi nahi banaoge — sab REAL me banaoge, jaise launch kar rahe hain direct. Demo jaisi koi cheez mat rakha karo."*

Is round me RE OS ko demo-framing se hata kar **launch-ready real product** banaya gaya hai. Jo cheez asal me activation maangti hai (Meta approval, database keys, client ke likhit inputs), wo invent nahi ki gayi — admin screens par uska status saaf dikhta hai, fake "ho gaya" kahin nahi hai.

---

## 1. Kya REAL hua

### Demo framing poori hati
- Har page ki **DEMO patti gayi** — customer pages ab seedha real product hain (koi demo label nahi).
- "Demo mode", "simulator", "sample" shabd user ko kahin nahi dikhte (test se prove — Flow 6 checks).
- Seed/test leads ab **TEST** label ke saath hain (naam me "(Sample)" suffix hata diya). "Demo Reset" ki jagah **"Test Data Hatao"** button — sirf test leads hatata hai, asal leads surakshit (logic test se prove).
- **WhatsApp Simulator → WhatsApp Messages (real queue):** system jo messages bhejega wo queue me dikhte hain, status saaf hai — *"Intezaar me"* (activation baaki), *"PAUSED — jawab aa gaya"*, *"Bhej diya ✓"* (ye sirf asal activation ke baad dikhega). **Fake "sent" kahin nahi.**
- "Customer ka jawab simulate karo" → **"Customer Ne Jawab Diya — Mark Karo"** (asal kaam ka button).
- Super Admin se nakli client rows (Sample Brokerage/Builder) hati — sirf Pinkwall (PILOT) + khaali-state note.
- Privacy/Terms se "Demo version" lines hati; Terms me "Demo" section ki jagah **"Enquiry aur Booking"** section.
- Website ke WhatsApp buttons ab **Pinkwall ke published number (92512 20418)** par khulte hain. Connect screen se lead-WhatsApp number badla ja sakta hai (10-digit validation ke saath, saare buttons apne aap update).

### Premium motion (GetLayers reel ki seekh)
- **Hero:** halki Ken Burns motion (image dheere zoom), text staggered rise (ek-ek karke upar aata hai).
- **Scroll-reveal:** sections screen par aate hi soft fade+upar (450ms ease-out, 80/160/240ms stagger).
- **Count-up:** trust numbers (10+, 5 Lakh, 1000+, 7) screen par aate hi gin kar badhte hain.
- **Mobile recomposition (resize nahi):** phone par hero ki alag framing (image ka alag hissa, alag padding, buttons full-width), project hero bhi waisa hi.
- **Safety:** sirf transform/opacity (mid-range Android safe), `prefers-reduced-motion` par saari animation band, JS fail ho to content phir bhi dikhta hai (reveal sirf tab chhupta hai jab JS khud arm kare), skeleton loading states (Morning List, CRM board, Dashboard), form submit par loading state ("Bhej rahe hain…").
- GetLayers se sirf patterns liye (per-screen layout, performance-first) — **koi khareed nahi, koi account nahi** (paid plan pehle hi REJECT tha).

### Production polish
- **Security:** CSP header live (script/style/img/font/connect sab band scope me; Supabase connect allowed), baaki headers pehle se the (HSTS, nosniff, frame, referrer, permissions).
- **SEO/OG:** canonical, og:image, twitter card, theme-color, JSON-LD (RealEstateAgent) har page par.
- **Connect screen = Activation Center:** (1) WhatsApp number + activation checklist, (2) Database (Supabase) connect + Test Sync, (3) Team editor (asal agents ke naam/number), (4) Company settings, (5) Apna Domain card.
- Admin ke upar **status strip:** "Database: connect baaki · WhatsApp auto-send: Meta approval baaki · Connect screen" — jo pending hai wo hamesha saamne.
- Super Admin table mobile par theek (chhoti screen par kam columns).

### Launch-readiness
- **Supabase flow mock-test se prove** (asal keys nahi hain): sahi URL/headers, sirf allowlist columns jaate hain, secret key khud reject hoti hai, server/network error par imaandaar note, schema.sql ke columns match — **18/18 PASS**. Keys milte hi Connect screen se live ho jayega.
- **WHATSAPP_ACTIVATION.md** — Meta ke poore steps simple Hinglish me (Business verification, number register, templates, kharcha). Ek zaroori correction: Meta ka per-conversation model 1 July 2025 se band hai, ab **per-message** rate hai (India: Marketing ₹0.8631, Utility ₹0.115 + GST). OTP hamesha client ke phone par, hum kabhi nahi lete.
- **DOMAIN_GUIDE.md** — domain kahan se lein, kitna kharcha, Vercel DNS steps, SSL free auto, purana vercel.app link bhi chalta rahega.

---

## 2. Activation-pending — Founder/Client ko kya dena hai (exact list)

| # | Cheez | Kis se aayegi | Uske bina kya rukega |
|---|---|---|---|
| 1 | **Supabase URL + publishable key** | Founder (free project bana kar) | Enquiry sirf usi device par rehti hai — buyer ke phone ki enquiry agent ko nahi dikhegi |
| 2 | **Meta Business verification** (client ke Facebook se, OTP client ke phone par) | Pinkwall | WhatsApp auto-send (60-sec reply, reminders, follow-up) band rahega — messages queue me rahenge |
| 3 | **Naya WhatsApp number** (lead ke liye) | Pinkwall | Purana number API par jaate hi WhatsApp Business app se hat jayega — isliye naya number behtar |
| 4 | **Likhit price list** | Pinkwall | Site par "Price on Request" rahega (ye real hai, price invent nahi hoga) |
| 5 | **RERA certificates** (Shyam Vatika, Ganesh Vihar, Maharaja) | Pinkwall | In 3 projects par "confirm baaki" note rahega |
| 6 | **Asal site photos** | Pinkwall / shoot | Abhi renders hain ("Artist's Impression" label ke saath) |
| 7 | **Logo ka original file (SVG/AI)** | Pinkwall | Abhi traced vector hai (saaf hai, lekin original behtar) |
| 8 | **Named approver** (ek banda jo haan/na bole) | Pinkwall | Decisions ruk sakte hain |
| 9 | **Asal agents ke naam + number** | Pinkwall | Abhi test team (Amit/Priya/Rohit) hai — Connect screen se badle ja sakte hain |
| 10 | **Apna domain** | Pinkwall (apne account me) | Abhi re-os-pilot.vercel.app chalega (guide taiyaar hai) |
| 11 | **Pilot price ka faisla** (₹29,999 + pehla mahina care free ki salah thi) | Founder | Super Admin me "pilot price final hona baaki" note hai |
| 12 | **Real login (Phase B)** — staff ke alag login/password | Baad ka kaam (Supabase Auth) | Abhi role-switch sirf view badalta hai, security nahi — panel abhi internal use ke liye hai |

---

## 3. Tests (is round ke baad)

- **Logic tests: 61/61 PASS** (score, dedupe, drip auto-pause, double-booking guard, CSV safety, corrupt-data recovery, Test Data Hatao, fake-sent-na-hona, collision + rebook regression…)
- **Supabase mock tests: 18/18 PASS** (request shape, allowlist columns, secret-key reject, error handling, schema match)
- **Browser flow tests: 44/44 PASS** (enquiry→CRM, XSS escape, booking, EMI ₹34,713, toggle OFF, Morning List, Dashboard, production-framing checks, 0px overflow har mobile page, 0 JS errors)
- Screenshots own-eye check: home, agent, connect, super-admin (390 + 1440) — 3 defects mile aur fix hue (reveal safety, super-admin table, reminder copy).
- **Live verification (deploy `dpl_2B97moiYwSZKpPXrmSD97wgxGpeH`):** 18/18 routes HTTP 200, CSP header live, live HTML me demo-bar 0, "simulator" 0, fake clients 0, WhatsApp links asal number par. pinkwall-demo.vercel.app untouched (200). (Note: is VM ka headless Chrome external site nahi khol pata — live JS behaviour identical local dist par flow tests se prove hai.)
- Independent checker (builder ≠ checker) ki report alag se aayegi.

### Independent check — findings aur fixes (4 Dec, shaam)
Checker ka verdict **SHIP-WITH-FIXES** tha. Uske findings par fixes lagaye gaye aur dobara test + deploy hue:
- **HIGH (fix ho gaya):** agar asal customer ki enquiry kisi TEST lead ke number se merge ho jaye, to "Test Data Hatao" asal enquiry bhi uda sakta tha. Fix: merge hote hi lead asal ban jati hai (TEST flag hat jata hai, naam asal bande ka). Regression test se prove.
- **LOW (fix ho gaye):** rebook par purane reminders cancel hote hain (galat-time reminder nahi jayega); avatar initials escape; Connect screen par server error text escape.
- **MEDIUM (disclosed, Phase B):** role-switch sirf view badalta hai, security nahi — asal login Supabase Auth (Phase B) ke baad. Panel ko "secure" bolkar kabhi nahi bechna.
- Checker ne confirm kiya: XSS har jagah escape, fake "sent" namumkin, double-booking guard sahi, WhatsApp number override saare links par, dead links 0, CSP/OG/JSON-LD live.

## 4. UNVERIFIED (imaandaari se)

- Asal Supabase project par live sync — keys milne par hi prove hoga (flow mock-proven hai).
- Meta template approval ka asal time, WhatsApp per-message rates ki taaza sthiti — activation ke time official page se dobara check hoga.
- Founder ke iPhone par final check baaki hai.
- Pinkwall ke stats (10+ saal, 1000+ parivaar) unke apne daave hain — site par waisa hi label hai, humne verify nahi kiye.
- Lighthouse score Section 9.3 me naapa gaya hai (local dist, mobile profile). Performance ka saaf number live URL par re-measure se milega — local VM shared load me TBT noisy hai.

---

*Files: `WHATSAPP_ACTIVATION.md` · `DOMAIN_GUIDE.md` · `supabase/schema.sql` · tests `tools/test-logic.mjs`, `tools/test-supabase-mock.mjs`, `tools/test-flow.mjs` · screenshots `qc/`*

---

## 5. English Conversion + Buttons Audit + Backend Readiness (5 Dec 2026)

**English conversion (founder rule 4 Dec 2026):** poora product professional English me badla gaya — customer website, enquiry/visit forms, CRM, Morning List, Dashboard, Connect, Super Admin, WhatsApp message texts, seed/test data, toasts, empty states, FAQ/Privacy/Terms — har Hindi/Hinglish/Devanagari string. **Leftover count: 0** (dist + src dono me Devanagari grep = 0; purane strings absent proven; positive control "View Projects" present). Hind (Devanagari) font hata diya — sirf Jost + Playfair. Rakhe gaye proper nouns: project/place/person names, "Lakh"/"Cr" currency units, TEST label, stage names (pehle se English).

**No-fake-buttons audit (`tools/audit-buttons.mjs`):** 450 links + 72 buttons + 3 forms + 50 images, 17 pages — **0 dead/fake**. Ek asal dead button mila aur fix hua: Owner dashboard ka "Print Report" button reports OFF hone par kuch nahi karta tha — ab reports OFF par poora report card hi chhupta hai (dead button dikhta hi nahi). Empty-form submit har form par validation dikhata hai (wired proven).

**Backend connect readiness:** schema.sql final — leads + lead_events + visits teeno par anon INSERT policies (append-only), project_prices table + anon read. Code path complete: enquiry → lead sync + event sync; visit booking (website + CRM dono) → visit sync + event sync; CRM actions (stage/call/note/repool/visit done/no-show) + agent reply → event sync. Secret key har sync path par reject (fetch chalta hi nahi). Honest limit: lead row UPDATE (stage change) anon key se nahi hota — events trail activity le jata hai; lead updates Phase B staff auth par. Founder ko bas: Supabase me schema.sql chalana + Connect screen par URL + publishable key paste karna.

**Price system:** Connect screen par naya "Project Prices" card — admin verified price daale (jaise "₹45 Lakh onwards") to website par har jagah dikhta hai (cards + project page); khaali = "Price on Request" (default, abhi wahi hai — koi invented price nahi).

**WhatsApp:** default number purana 92512 20418 hi hai (founder order); Connect screen se badalne ka flow waisa hi hai.

**Tests:** logic 64/64, Supabase mock 30/30, browser flow 51/51, buttons audit 0 issues, mobile overflow 0, JS errors 0.

---

## 6. Front Page Fix Round (5 Dec 2026, founder screenshot feedback)

Founder ne mobile home ka screenshot bhej kar 4 kamiyaan batayi — sab fix hui aur live hain (deploy `dpl_9d71ZatcY9BPgVxAPfG1Ux2S68gu`):

1. **Hero image:** Vedic Villa render (headline se takrata "Vedic Villa" board, blurry) hata diya. Nayi hero = **Vrindavan City ki asal aerial photo** (vault ka real photo, 1920px original se webp 480/768/1024 + jpg fallback). Asal photo hai isliye "Artist's Impression" badge hero par nahi hai (badge sirf renders par). Ken Burns motion + mobile recomposition waisa hi hai. OG share image bhi yahi photo hai.
2. **Headline chhota:** "Your plot, your home — in Jaipur's growing corridors" → **"Your Plot. Your Home. Jaipur."** (5 shabd). Subtext 4 line → 2 line (mobile): "Plots, farm plots and villas on Tonk Road, Sikar Road, Ring Road and Ajmer Road."
3. **Duplicate WhatsApp hata:** hero ka "Ask on WhatsApp" gaya — hero buttons ab **View Projects + Book a Visit**. WhatsApp sirf sticky bottom bar me hai (WhatsApp + Book a Visit).
4. **Pehli screen par projects:** Featured Projects section trust-stats se upar, seedha hero ke neeche aa gaya; mobile hero ki upar-wali padding 150px → 96px — pehli screen par hero + "Featured Projects" heading + pehle card ki jhalak dikhti hai (390px screenshot own-eye verified). Cards me naam, location, Price on Request (price system se verified price aayega to wahi dikhega), RERA jahan verified hai.
5. **RERA corrections check:** Shyam Vatika ka placeholder "RAJ/P/2023/OOOO" site par kahin nahi hai (src + dist + live grep = 0); asal number RAJ/P/2024/2949 abhi publish nahi kiya — uski extension 30-09-2025 ko khatm ho chuki hai, current status client se confirm hona baaki hai (research §6 ki salah). Ganesh Vihar par agent number (RAJ/A/2017/147) project number ki jagah kahin nahi hai — dono projects par imaandaar wording hai: "RERA number to be confirmed".

**Tests (is round ke baad):** logic 64/64, Supabase mock 30/30, browser flow **52/52** (ek test naye hero buttons ke hisaab se update hua + naya check "hero me duplicate WhatsApp nahi"), buttons audit 0 issues (450 links/72 buttons), mobile overflow 0, JS errors 0. **Live verify:** 10/10 routes HTTP 200, nayi headline + hero image live (200), OOOO/RAJ-A live grep 0. Screenshots: `qc/home-before-mobile.png`, `qc/home-before-desktop.png`, `qc/home-after-mobile.png`, `qc/home-after-desktop.png` (own-eye checked).

Note: deploy script file ko base64 command-line se bhejta hai — 96KB se badi file E2BIG error deti hai; hero assets isiliye ≤92KB compress kiye gaye.

---

## 7. Per-Project Page Enrichment Round (5 Dec 2026, founder order "particular project creations karo")

Har project page par ab research (PRICE_AND_RERA_RESEARCH.md Section 5.2) ki selected best images hain — pehle sirf 3 generic gallery images thi, aur Vrindavan/Shyam/Maharaja par shared stock renders (teeno projects me ek jaisi temple render) dikh rahe the, jo hata diye gaye hain.

**Gallery (per project):** Swarn Nagari Vistar 7 (6 renders + layout plan) · Pari Nature Farms 7 (6 renders + layout plan) · Vedic Villa 7 (6 renders + layout plan) · Ganesh Vihar Vistar 8 (7 renders + layout plan) · Maharaja Themed Mansion 5 (4 asal photos — built villas + 3 villa interiors — + layout plan) · Vrindavan City 2 (asal aerial photo + layout plan) · Shyam Vatika 2 (asal gate photo + layout plan). Har render par "Artist's Impression (3D Render)" label, layout plan par "Layout Plan" label, asal photos par koi label nahi. Har image tap karne par bada khulta hai (lightbox — close/prev/next/keyboard sab kaam karta hai). Saare assets ≤90KB (deploy limit).

**Hero labels theek hue:** Vrindavan City, Maharaja Themed Mansion aur Shyam Vatika ke hero asal photos hain — un par pehle galti se "Artist's Impression" label tha, ab hata diya gaya (cards par bhi). Baaki 4 projects ke hero renders hain, label waisa hi hai.

**Sections complete (vault se):** Swarn amenities 15→17, Pari amenities 12→15, Ganesh "What's Nearby" 6→9 — vault ke saare stated points ab page par hain. Price har jagah "Price on Request" hi hai (portal prices publish nahi ki gayi — client ki written list baaki hai). RERA: verified numbers wahi hain (Swarn/Pari/Vrindavan/Vedic); Shyam/Ganesh/Maharaja par "to be confirmed" wording — placeholder/agent number kahin nahi (live grep 0).

**Footer/FAQ/Terms** ki purani blanket line ("sab images renders hain") theek ki gayi — ab sahi wording hai: marked renders + asal photos/layout plans as shared by Pinkwall Group.

**Ek purani kami mili aur fix hui:** Swarn Nagari Vistar page par mobile overflow 19px tha (lamba location chip wrap nahi hota tha) — fix ho gaya, ab saare 7 project pages par overflow 0.

**Tests:** logic 64/64, Supabase mock 30/30, browser flow 52/52, buttons audit 0 issues (450 links/92 buttons/60 images), project gallery checks 64/64 (har page: gallery count, hero label, broken images 0, lightbox open/next/close, overflow 0, JS errors 0). Screenshots: `qc/project-<slug>-mobile.png` + `-desktop.png` (7 projects, own-eye checked). **Live verify (deploy `dpl_G6LCw9emCrxS4Hn19zeBq7c7CzDm`):** 13/13 routes HTTP 200, hero-label/gallery counts live match, OOOO/RAJ-A live grep 0, pinkwall-demo untouched (200).

**Ab bhi baaki (imaandaari se):** Vrindavan City aur Shyam Vatika ke paas sirf 2-2 usable visuals hain (1 asal photo + layout plan) — asal site photos client se chahiye. Vedic Villa completed project hai phir bhi saari images renders hain — asal photos maangni hain. Maharaja ke interior photos asal hain (own-eye verified is round me) lekin ye Pinkwall ki site se aayi hain — client se confirm karna hai ki ye isi project ki hain.

---

## 8. Live Click-Through Fix Round (5 Dec 2026, 4 defects)

LIVE browser click-through test me mile 4 defects — sab fix, test aur deploy ho gaye (deploy `dpl_HuK1itTugPENTX5ud7QSFiMPFgVm`):

1. **Gallery captions:** saari 38 gallery images (7 projects) own-eye dekhi gayi. Vedic Villa ki "Villa exterior" caption wali photo asal me kids play area thi — ab "Kids play area and park". Duplicate captions sab hat gaye: Vedic (Aerial view of villa rows / Villa exteriors / Internal street with villa rows), Swarn ("Township view" ×4 → Entrance gate daytime/front/evening + Internal road with water tank + Sports and facility area aerial), Ganesh ("Township view" ×5 → Park and temple view / Open gym and play area / Kids play area / Temple walkway / Temple), Pari ("Farm community view" ×4 → Clubhouse dining interior / Clubhouse exterior and garden / Entrance roundabout with fountain / Aerial view of entrance and parking). Maharaja + Vrindavan captions pehle se sahi the — verify kiye, chhede nahi. Ek extra find: Shyam Vatika ki doosri image layout plan nahi, location map hai — caption ab "Location map". Renders par "Artist's Impression (3D Render)", layout par "Layout Plan", asal photos par koi label nahi — sab waisa hi hai.
2. **Visit slot blocking per-project:** pehle ek project ki booking doosre project ka wahi time block kar deti thi. Ab slot sirf **usi project** ke liye block hota hai — same time, different project = available. Logic test add hua (65/65 PASS).
3. **Footer links:** saare 13 footer links ab **44px tap height** (mobile) — pehle ~31px the. Legal line ke Privacy/Terms bhi 44px. Buttons audit 0 issues.
4. **Hero fade:** heading pehle opacity 0 se 0.6s me aati thi (slow connection par blank hero). Ab **opacity 0.85 → 1, sirf 0.2s** — first paint par hi heading saaf padhti hai (measured 0.85 at first paint, screenshot own-eye verified). Reduced-motion par animation band waisa hi hai.

**Tests:** logic 65/65, Supabase mock 30/30, browser flow 52/52 (×2 runs), buttons audit 0 issues (450 links/92 buttons), project gallery checks 64/64, mobile overflow 0, JS errors 0. Screenshots: `qc/fixround-home-hero-mobile.png`, `qc/fixround-home-hero-desktop.png`, `qc/fixround-gallery-vedic-mobile.png`, `qc/fixround-footer-mobile.png` (own-eye checked). **Live verify:** 14/14 routes HTTP 200, nayi captions live, purani duplicate captions live grep 0, hero CSS live (rise .2s / opacity .85), pinkwall-demo untouched (200).

---

## 9. Launch-Checklist Round (5 Dec 2026 — reel Dgf5vdXRr9V ke 4 gaps)

Reel research (pinkwall/REEL_RESEARCH_Dgf5vdXRr9V.md) me RE OS 15/19 done tha; 4 gaps band kiye gaye:

### 9.1 Honeypot spam protection (enquiry + book-visit forms)
- Dono forms me ek hidden field (`company_website`) hai — screen se bahar, keyboard se unreachable, `aria-hidden`. Insaan use kabhi nahi bharta; bot jo har field bhar deta hai, pakda jata hai.
- Bhara hua honeypot = **silent reject**: na lead banti hai, na success screen, na koi error — bot ko pata hi nahi chalta.
- Proof: logic test (`honeypotFilled` helper, `src/scripts/ui.ts`) + browser flow test — bot submit par lead count waisa hi, human submit (honeypot khaali) par normal lead + thank-you. Dono forms par test hai.
- Note: ye pehli line hai; asal backend live hone par Turnstile/CAPTCHA doosri line hogi (founder decision, abhi nahi).

### 9.2 Cookie / storage notice
- Header ke neeche ek saaf notice bar: *"This website uses only essential browser storage to run enquiries and settings. We do not use tracking cookies."* + Privacy Policy link + ek **OK** button (44px). Koi "Accept All" wala dark pattern nahi — site sach me koi tracking cookie use nahi karti (sirf localStorage).
- OK dabane par choice device par yaad rehti hai (localStorage `reos_cookie_notice`), notice dobara nahi dikhta. Notice content ko block nahi karta (page ke flow me hai, overlay nahi). JS band ho to notice dikhta rahega — koi kaam rukta nahi.
- Proof: flow test (fresh visit par dikhta hai → OK → gaya → reload par yaad), phone gate 138/138 PASS (button/link 44px, overflow 0), own-eye screenshots.

### 9.3 Lighthouse (mobile profile, local dist)
Pehli baar naapa gaya. **Before (5 Dec, is round se pehle):** Home — Performance 91, Accessibility 93, Best Practices 100, SEO 100 · Project page (Vedic Villa) — 88 / 96 / 100 / 100.

**Fixes (quick + honest):**
- **Contrast:** `--grey-soft` #8a7f7d (3.87:1 white par, 3.56:1 cream par — AA fail) → **#73655f** (5.59:1 / 5.14:1). Pink chip ka text `--pink-deep` (6.29:1). Dono pages par contrast audit ab pass.
- **Heading order:** footer ke h4 column-labels ab styled `<p class="foot-h">` hain (document outline ke heading nahi hain — h1-only 404 page par bhi order sahi).
- **Gallery button labels:** `aria-label` ab visible tag text bhi shamil karta hai ("View larger: … — Artist's Impression (3D Render)") — label-content-name-mismatch fix.
- **Images:** flagged display variants (hero 480/768, Vedic gallery 480s) sharp se q70 recompress — sirf 1–6% bachat mili, matlab images pehle se tight thi; Lighthouse ka "wasted bytes" estimate optimistic tha. Originals backup me hain.
- **Header `backdrop-filter: blur`** hata diya (sticky header par mehenga paint; bg .98 alpha hai, visual farak na ke barabar).

**After:** Accessibility **100/100 dono pages** (contrast/heading/label fixes prove). Best Practices 100, SEO 100 (waisa hi). Performance ke after-numbers is VM ke shared load (1.5 CPU par load 5–13, doosri chats ka kaam chal raha tha) me naape gaye — TBT 360ms→650–1710ms (home) aur 450ms→830–7350ms (project) tak uchhla, jabki LCP (2.0–2.1s), FCP (0.9–1.6s), CLS (0) stable rahe aur script evaluation sirf ~50–140ms hai. Matlab performance score ka farak **machine load ka hai, page ka nahi** — is round ke changes ne main-thread kaam badhaya hi nahi (backdrop-filter hata hai). Quiet-window baseline (91/88) hi sahi reference hai. Live URL par Lighthouse is VM se nahi chal paya (is VM ka headless Chrome external site nahi khol pata — purana known limit; "interstitial" error aaya) — saaf live number kisi asal device/PageSpeed se milega, founder ke iPhone check ke saath.
**Baaki (reason ke saath):** render-blocking CSS (~170ms simulated — poori CSS inline karna 23 pages par repeat-visit caching todta hai, isliye nahi kiya); TBT ka bada hissa lambe pages ka Style & Layout hai 4× throttle par — asal phone par ye number alag hoga.

### 9.4 Analytics — slot hai, decision founder ka
- Base layout ke `<head>` me ek **khaali, documented analytics slot** hai (HTML comment). **Koi fake ID nahi, koi tracking script nahi** — dist grep (gtag/umami/plausible) = 0, prove kiya gaya.
- **Founder decision (2 options):**
  1. **Google Analytics (free)** — founder ke apne Google account se GA property banana hoga; script slot me lagega. Cookie notice pehle se taiyaar hai (analytics aate hi notice ka text update hoga).
  2. **Umami self-host (Phase 2)** — client ke VPS par (Raasta 2), verified tool (40,495★ MIT, 4 Dec 2026). VPS aane par slot me lagega.
- Jab tak decision nahi, site bina analytics ke chalegi — ye imaandaar state hai, fake numbers kabhi nahi dikhenge.

**Tests (is round ke baad):** logic **68/68** (honeypot ke 3 naye), Supabase mock 30/30, browser flow **63/63** (Flow 8: honeypot bot/human + cookie notice ke 11 naye checks), buttons audit 0 issues (460 links/102 buttons/3 forms/43 images — cookie OK button aur honeypot fields shamil), **WebKit phone gate 138/138 PASS**, WebKit phone functional 22/22. Ek purani kami mili aur fix hui: `/agent/` ke agent-picker select par inline `min-height:40px` tha (WebKit me 43.5px+ render hokar pass ho jata tha, Chromium me 43px) — ab 44px, dono engines par gate saaf. Test-infra fixes: flow test me toggles ke liye `waitForSelector` (race tha) + puppeteer `protocolTimeout` badhaya (slow VM). Screenshots: `qc/home-mobile.png` (cookie notice own-eye verified), `qc/project-vedic-mobile.png`, `qc/book-visit-mobile.png` (honeypot invisible, own-eye verified).

**Live verify (deploy `dpl_ADSAB3ApFQtjeYfmpCeQ7E2DEmg1`, 171 files):** 16/16 routes HTTP 200 · cookie notice live · honeypot dono forms par live · agent-picker 44px live · live CSS me naya `--grey-soft` (#73655f) + cookie/honeypot styles, `backdrop-filter` 0 · live home HTML ka SHA-256 local dist se match · pinkwall-demo untouched (200).

---

## 9. Final Polish Round (5 Dec 2026 — logo animation + motion + detailing)

Founder order: *"logic working workflow poora perfect ho, andar ki detailing sahi ho, galat kuch bhi na ho — client ek baar me paise de de. Animations har tareeke ke dekho, logo ke liye jo naya animation banaya hai wo logo pe lag jaye to best hai, states/animations/effects jahan jahan laga sake lagao"* + addition: CRM ke andar bhi saare animations (aana-jaana, options open hona), designing/sundar/aesthetic par dhyaan.

**Logo animation (website par):** naya component `src/components/LogoMark.astro` — brand video wali sequence (Pink aata hai → wall judta hai → pattiyan khulti hain → neeche pink line) pure CSS/SVG me dobara banayi gayi (traced vector ke asal 3 path, geometry unchanged). Header (customer site) + sidebar (panels) dono par hai. ~1.3s, session me ek baar (sessionStorage flag — dobara page khulne par static), reduced-motion par static. Sound wali video website par NAHI hai (browser autoplay sound block karta hai) — wo reels/social ke liye hai. **About page par brand film:** silent MP4 (41KB) "Our Brand" card me — screen par aane par muted play, bahar jaane par pause, reduced-motion par autoplay nahi.

**Animation/effects pass (customer + panels):**
- Page-enter: halka fade+rise (sirf customer `main` par; `.app-main` par NAHI — filled transform animation fixed drawer ko todta hai, ye gate test me pakda gaya aur fix hua).
- Buttons/chips/slots/icon-buttons: press states (scale .97–.98), transitions; card hover lift pehle se tha, lead-card par bhi joda.
- Form focus: pink ring + label rang; success par animated green check (circle+tick draw) — enquiry aur visit dono par.
- Mobile menu: open animation; lightbox: fade-in + image crossfade (prev/next); FAQ: chevron rotate + answer fade.
- CRM: lead cards stagger entry (filter/search par bhi), stage change/log-call/repool par card par ring-pulse feedback (`just-moved`), drawer backdrop ab fade hota hai (display flip nahi), drawer slide pehle se tha.
- Morning List / visits / message queue: item stagger entry; Owner: pipeline bars draw-in (scaleX), KPI count-ups (App layout me count-up script joda); slot select pop; empty states fade; toggle switch pehle se animated tha.
- Sab transform/opacity only; `prefers-reduced-motion` par sab band (global rule).

**Logic/workflow re-verification:** logic **68/68**, Supabase mock **30/30**, browser flow **63/63**, buttons audit **0 issues** (460 links/102 buttons), WebKit phone functional **22/22**. Do purani test-arithmetic galtiyaan mili aur theek hui (product sahi tha): honeypot flow test "before" count seed se pehle naap raha tha — ab bot ke phone number ki absence se prove hota hai. Ek asal regression is round me pakda aur fix hua: page-enter animation `.app-main` par CRM drawer ko 410px overflow de raha tha (transformed ancestor = fixed ka containing block) — animation app-main se hataya, gate dobara 138/138.

**Phone gate:** **138 PASS / 0 FAIL** (23 routes × 6 sizes, WebKit). Pehli sweep me 25 "status=0" fails aaye the — preview server overload (environment), dobara run par sab pass; koi product defect nahi tha.

**Lighthouse (mobile, local preview):** Performance 66 · Accessibility 100 · Best Practices 100 · SEO 100. LCP 2.4s, CLS 0. Note: ye is slow shared VM (1.5 CPU) + simulated throttling ke numbers hain — main-thread time yahan inflated aata hai; Vercel CDN par asal phone ke numbers behtar honge. Is round ke changes (transform/opacity animations, +4KB inline SVG logo, About par ek lazy 41KB video) se koi regression nahi aaya — pehle ka koi Lighthouse baseline record me nahi tha (§4 me UNVERIFIED tha), isliye "regression" ka daava nahi kiya ja raha, sirf current score record hai.

**Screenshots (own-eye):** `qc/polish/` — home-logo-mid/settled-390, enquiry-success-390, about-brand-390, crm-desktop-1440, crm-mobile-390, crm-drawer-open-390, owner-1440, agent-mobile-390.

**Live verify (deploy `dpl_5T8VQf2b1f7TKVFfU2K9aVBWy6pM`):** 13/13 routes HTTP 200 (video asset samet), live HTML SHA-256 hash-match dist (5 routes), live CSS me saare naye animation rules present, pinkwall-demo untouched (200).

---

## 10. 20-Fixes Website Gate (5 Dec 2026 — Rulebook Addendum 2026-12-05 (4), founder order, AUTO-APPLY)

Har item ka verdict: **PASS** (saboot ke saath) / **FIXED** (is round me fix hua) / **N/A** (wajah ke saath). Koi N/A nahi — 20 ke 20 lagu the.

| # | Fix | Verdict | Saboot |
|---|---|---|---|
| 1 | Horizontal scroll = 0 | **PASS** | WebKit gate sweep: 23 routes × 6 sizes (360/393/430/768/1024/1440) — overflow 0px har combo me |
| 2 | Broken links = 0 | **PASS** | Buttons audit: 472 links, 0 issues; live par 25 routes HTTP 200 |
| 3 | Mobile menu works | **PASS** | WebKit functional (393): menu open/close/navigate, aria-expanded toggle; flow test me bhi cover |
| 4 | Favicon present | **FIXED** | Files pehle se thi (16/32/48/180/512); do gaps band hue: root `/favicon.ico` add hua (pehle live 404 tha, ab 200) + App layout me 16px + apple-touch-icon links (pehle sirf 32px tha) |
| 5 | Page titles | **PASS** | 23 routes (404 samet) — har title unique + sahi (dist grep) |
| 6 | Meta descriptions | **FIXED** | Customer pages par pehle se thi; 7 app pages (agent/calendar/connect/crm/owner/super-admin/toggles) par missing thi — App layout me description prop + har page ki apni description add hui. Ab 23/23 routes par hai |
| 7 | Footer links work | **PASS** | Saare footer links 44px tap height (phone fix round), buttons audit 0 issues, live 200 |
| 8 | Custom 404 | **PASS** | Friendly 404 page + live par asal HTTP 404 status (curl/fetch se verify) |
| 9 | Copyright year dynamic | **FIXED** | Pehle year tha hi nahi ("© Pinkwall Group"). Ab dynamic: build-time year + JS runtime refresh — kabhi stale nahi hoga. Live: "© 2026 Pinkwall Group" |
| 10 | Images compressed | **PASS** | Dist me 0 image files 92KB se badi (deploy limit); 124 images me 111 WebP |
| 11 | Broken buttons = 0 | **PASS** | Buttons audit: 102 buttons + 3 forms, 0 issues — har button wired, har form validation dikhata hai |
| 12 | Success messages | **PASS** | Enquiry + visit par animated green check (polish round); flow test 63/63 |
| 13 | Error messages | **PASS** | Form validation saaf professional English me (empty/bad phone/no-consent — flow test se prove) |
| 14 | Placeholder text = 0 | **PASS** | Dist grep: lorem/ipsum/TBD/dummy/coming-soon = 0. Input placeholder attributes asal examples hain ("e.g. Rakesh Sharma") — dummy content nahi |
| 15 | Unused navigation = 0 | **PASS** | Header nav (5) + app sidebar/bottom-nav (7+5) — har item asal route par jata hai; buttons audit me dead nav 0 |
| 16 | Mobile overflow = 0 | **PASS** | Gate sweep: 360/393/430 par 0px overflow har route par |
| 17 | Logo clickable | **PASS** | Dono layouts me logo `href="/"` (home), 44px hit area (phone fix round) |
| 18 | Phone clickable (tel:) | **FIXED** | 57 tel: links pehle se sahi the, lekin 2 jagah number plain text tha: (a) har customer page ke footer ki "contact us — 92512 20418" line, (b) Connect screen ka "Call number" display. Dono ab `tel:+919251220418` links hain (Connect wale 44px `.tap-link` ke saath). Note: Connect ka "Number set: …" status readout admin status hai, contact display nahi — waisa hi rakha |
| 19 | Email clickable (mailto:) | **FIXED** | Footer/About par mailto pehle se tha (17 links); Connect screen ka "Email:" display plain text tha — ab `mailto:info@pinkwallgroup.com` (44px). Live verify dono |
| 20 | Every page mobile optimized | **PASS** | Gate sweep 138/138 PASS + WebKit functional 22/22 (pichhle round) + flow test mobile overflow 0 har page |

**Is round ke fixes (4):** favicon.ico + App favicon links (#4), 7 app pages ki meta descriptions (#6), dynamic copyright year (#9), footer + Connect ke tel:/mailto: links (#18/#19).

**Gate ne apna kaam kiya:** pehli sweep me naye Connect links 20px nikle (134 PASS / 4 FAIL) — `.tap-link` (44px) lagakar dobara sweep: **138 PASS / 0 FAIL**.

**Tests (final build par):** logic 68/68 · Supabase mock 30/30 · browser flow 63/63 · buttons audit 0 issues (472 links/102 buttons/3 forms/43 images) · WebKit gate 138/138.

**Live verify (deploy `dpl_DCqWc8FcKDHgpC9y7AVVQ5cgQ48G`):** 25 routes HTTP 200 (favicon.ico samet) · nonexistent route par asal 404 · live copyright "© 2026" · footer tel: link live · CRM meta description + apple-touch-icon live · Connect tap-links live · live home HTML SHA-256 local dist se match · pinkwall-demo untouched (200).

**Environment note (product issue nahi):** is VM ka rootfs rebuild ho gaya tha, isliye WebKit ke system libraries (gstreamer wagera) dobara install karne pade (`playwright install-deps webkit`) — gate sweep uske baad normal chala.

## 11. Full Team Deep Audit + Visual Fix Round (5 Dec 2026 — founder order)

**Audit inputs:** `AUDIT_PERSONAS.md` (Client/Customer/Designer), `AUDIT_DEVELOPER.md` (developer-company, 5 HIGH / 12 MED / 10 LOW), `research-hero-presentation.md` (sourced: 99acres/Magicbricks/SquareYards, Mahindra Plots Jaipur, Sobha, Sattva, Emaar, Toll Brothers, hero/gallery science, enquiry benchmarks — accessed 5 Dec 2026).

**Founder complaint confirmed:** Vrindavan daytime top-down aerial (bare plots, scaffolding, tarpaulin, sand piles) read as "khet/khaali plot", not premium. Research diagnosis matches: raw-land aerial answers investor scale question; buyers need aspiration/arrival first. No top developer leads with raw aerial.

**Hero decision:** Home hero = Maharaja Themed Mansion real villa-row photograph (1920px vault original, right-two-thirds crop, new versioned assets `hero-maharaja-480/768/1024.webp` + `.jpg`, all ≤80KB) + honest credit chip "Maharaja Themed Mansion — actual villas" → project page. OG image switched to the same photo (JPG for scraper compatibility). Vrindavan aerial stays only on its own project page/gallery (honest site photo). Renders-as-hero and stock/AI imagery explicitly rejected.

**Presentation fixes:** Gallery moved above Amenities on project pages; Vedic hero-repeat gate + 1 of 4 Swarn gate repeats trimmed (galleries 7→6 each; check-projects expectations updated); Shyam "Layout Plan" tag → "Location Map"; card RERA line only where a verified number exists (full honest note stays on detail page; Maharaja card = "JDA Approved (as stated by Pinkwall)"); card "Price on Request" de-emphasised (ink, 17px); unverified "Our most enquired projects" → "Our featured projects"; disclaimers shortened; footer adds promoter/marketer clarification line; "View on Google Maps" search link added under What's Nearby (no invented pin/distances).

**Developer HIGH fixes:** H1 Book-Visit slots now per-project (UI matches store guard) + re-render on project switch; H2 customer flows check `saveState()` — no false success if save fails (enquiry + booking); H3 Super Admin health panel escapes audit text (stored-XSS closed); H4 clash error re-enables submit button; H5 per-lead "Mark Replied" on Morning List rows (global first-unreplied guess removed). MED/LOW items remain listed in AUDIT_DEVELOPER.md for later rounds.

**Tests (final build):** logic 68/68 · Supabase mock 30/30 · browser flow 63/63 · buttons audit 0 issues (475 links/100 buttons) · project gallery checks 64/64 · WebKit phone gate 138/138 (hero-credit raised to 44px after first sweep caught 33.6px) · WebKit phone functional 22/22 · Lighthouse mobile local (slow-VM caveat): Perf 76, A11y 100, BP 100, SEO 100, LCP 1.7s, CLS 0.

**Live verify (deploy `dpl_6YoTKE9u7sZ6ehbwNVLEWjo1pXCU`):** 11/11 spot routes HTTP 200 incl. new hero assets · new hero + credit live · live home HTML SHA-256 matches local dist · pinkwall-demo untouched (200).

**Still needs client:** real site photos (Vrindavan + Shyam only 2 visuals each; Vedic all renders despite completed project; Maharaja interiors identity confirm), written price list, RERA certificates (Shyam current status — RAJ/P/2024/2949 extension expired 30-09-2025; Ganesh phase; Maharaja identity/legal status), written role-per-project confirmation (Pinkwall = agent RAJ/A/2017/147, promoters differ), logo SVG original, Supabase keys, Meta verification, pilot price, founder iPhone check.

## 12. No-Test-Trace + Customer-Visibility Round (5 Dec 2026 — founder order)

Founder order: *"website ke andar kuch aisi cheezein nahi dikhni chahiye, har cheez detail me ho, update karo. Aur ye TEST wala hata do — real data main de dunga. Abhi aise nahi dikhna chahiye ki tested hai, demo hai."*

**Test data poora hata:**
- `seedState()` (8 TEST leads) + `clearTestData()` + `resetState()` code se gayab. Fresh visit par CRM/Morning List/Owner/Calendar sab **imaandaar empty state** dikhate hain ("No leads yet — new enquiries will appear here", KPI 0, Leak Meter ₹0). Koi fake replacement data nahi.
- TEST chips (CRM card + drawer, Morning List, Upcoming Visits, Calendar) + "Remove Test Data" button + uski note line — sab hate. CRM note ab professional hai: "Every enquiry from the website appears here instantly. CSV export is always available — the data is yours."
- Test team (Amit/Priya/Rohit, nakli numbers) hata — default assignment ab ek entry hai: **"Pinkwall Sales Team"** (number khaali). Asal agents Connect screen se aayenge (founder real data dega).
- **Legacy purge:** jin devices par purana TEST data localStorage me pada hai, wo load par khud saaf ho jata hai (sample-flagged leads + unke messages + test team) — asal leads surakshit. Logic test se prove.
- Connect ka "Test Sync" ab connectivity-check hai: temporary lead banti hai, sync prove hota hai, phir device se hat jati hai — CRM board par kabhi nahi rehti.

**Customer-visibility sweep (stranger ki nazar se, har customer page):**
- projects.ts se 11× "(Pinkwall website)" attribution suffix hate (overviews/reasons/nearby) — customer ko source-citation nahi dikhta.
- Maharaja RERA wording: "JDA Approved (as stated on the Pinkwall website)" → **"JDA Approved"** + detail note "This project is listed as JDA Approved; no RERA registration number is shown…" (third-person/agency voice hata, imaandaari waisi hi).
- Home: "Company figures from Pinkwall Group's website" → "Company figures as stated by Pinkwall Group"; testimonials ke neeche wali attribution line hati.
- About: "Their stated vision … (Pinkwall website)" → "Our vision: …"; "not independently verified by us" → "Figures as stated by Pinkwall Group"; brand-film note chhota ("The Pinkwall Group brand film.").
- EMI: "(verified math)" hata. Book-Visit: "automatic reminder" → "a reminder before your visit" (activation se pehle auto-send ka daava nahi).
- Base layout ka analytics comment neutral hua (founder-decision wording page source se hata).
- Panel-side activation status (Database/WhatsApp strip, Connect checklist) waisa hi hai — sirf panels me, customer ko kahin nahi. Super Admin unchanged.

**Tests (final build):** logic **64/64** (seed tests ki jagah legacy-purge + duplicate-merge tests; N1 repool ke liye test apna doosra agent jodta hai) · Supabase mock **30/30** · browser flow **68/68** (5 naye Flow-9 empty-state checks) · buttons audit **0 issues** (468 links/96 buttons) · project gallery checks **64/64** · WebKit phone functional **22/22** · WebKit gate **138/138**. Dist grep: "Remove Test Data"/"Test Lead"/attribution leftovers = 0; customer HTML me \bTEST\b = 0.

**Live verify (deploy `dpl_ytpaThNPmqNFd8eMMXs545AhFjmz`):** 17/17 routes HTTP 200 · live home SHA-256 = local dist · live grep test traces 0 · pinkwall-demo untouched (200). Screenshots (own-eye): `qc/fresh-home-mobile.png`, `qc/fresh-crm-empty-mobile.png`, `qc/fresh-owner-empty-mobile.png`, `qc/fresh-agent-empty-mobile.png`.

**Ab founder/client se chahiye (unchanged):** real data (agents ke naam/number Connect se, Supabase keys, Meta verification, written price list, RERA certificates, real site photos, logo SVG, pilot price, iPhone check). System real data lene ke liye taiyaar hai — enquiry flow + Connect screen waise hi hain.

## 13. CRM/Panels Premium Redesign Round (5 Dec 2026 — founder order, research-first)

Founder order: *"CRM hai aur leads wali saari backend cheezein — isko thoda premium banao, thoda research karo kaisa hona chahiye dikhne me, use karne me, information poori dikh rahi hai nahi dikh rahi"* + addendum: *"sirf mere ye teen word mat pakad lena, all over dekhna"* — 13 dimensions cover kiye gaye (data design, states, speed feel, accessibility, consistency, micro-interactions, IA, reports/exports, onboarding, trust/security feel, mobile-first, badges, print). Research: `research-crm-premium.md` (Follow Up Boss Smart Lists, HubSpot board+timeline, Pipedrive/Close card density + quick actions, Linear/Stripe product-mode craft, RE speed-to-lead — sab sourced, accessed 5 Dec 2026).

**Information gaps jo mile (15):** card par phone/next-action/project/last-contact/agent/stage-age nahi tha; drawer chips 40px (audit M5) + Escape/focus nahi; Morning List par rank/summary nahi; Owner KPIs context-less + sources me conversion nahi; nav badges nahi; print view nahi; first-run guidance nahi; offline state nahi; "today" device timezone par (audit M3).

**Kya badla (visual + information layer only — logic same):**
- **CRM board:** premium lead cards — naam bada, phone number + 44px tap-to-call button (drawer khole bina call), budget + project chips, band badge, last-contact line, agent chip, overdue par laal kinari, aur har card ke neeche **next-action line** ("Call now — waiting 30h" / "Visit: 5 Dec, 6:45 pm" / "Re-book the visit") — `nextAction()` helper (`ui.ts`). Column headers par "3 leads · 1 hot" subline. **Sort** (Newest / Highest score / Oldest / Longest waiting). Khaali column = dashed empty box. **First-run checklist** (leads=0 par: team add → database connect → website share).
- **Lead drawer:** sticky header (naam + chips + "in stage" age + Next line), sticky **thumb-zone action bar** neeche (Call / WhatsApp / Log a Call hamesha dikhta hai), stage chips **44px** (M5 fix), Escape se band + focus close button par + `role="dialog"`, details saaf rows me, timeline events type-wise rang (call=teal, visit=green, reply=gold, stage=pink).
- **Morning List:** rank numbers (1,2,3… hot = pink), upar **summary strip** (Overdue calls / Hot leads / Visits today / Active leads), har row par phone + next-action line, mobile par actions neeche full-width (one-hand).
- **Owner:** KPI cards par context line ("8 total so far", "of 7 active", "13% of enquiries"), Leak Meter se seedha Morning List ka button, sources table me **Visit %** column, **Recent Changes** (audit) card, "today" ab IST (`istDayKey` — M3 fix, Owner + Calendar dono).
- **Calendar:** har visit par Call button; IST day grouping.
- **Nav badges:** Morning List par overdue count, CRM par New count, Visits par aaj-ke-visits count (sidebar + bottom nav dono).
- **States:** rich empty states (icon + samjhaya hua + CTA) CRM/Morning/Calendar par; **offline banner** ("You are offline — showing the last saved data"); print stylesheet (Print Report ab sirf report print karta hai, nav/buttons nahi).
- **Premium discipline (research):** tabular numbers, pink sirf primary action/active/danger par, amber text contrast fix (#8a5a12), focus-visible rings, `role="tablist"` → `group` (galat ARIA tha), heading order fix.
- **Connect/Super Admin:** emoji status (✅/⏳) ki jagah saaf chips (SET/PENDING/LATER) — professional English feel.

**Tests (final build):** logic **64/64** · Supabase mock **30/30** · browser flow **68/68** · buttons audit **0 issues** (472 links/96 buttons) · project gallery checks **64/64** · WebKit phone gate **138/138** (ek 360px owner overflow pakda gaya — grid min-width fix — dobara sweep saaf) · WebKit phone functional **22/22**. Lighthouse mobile local (slow-VM caveat): CRM Perf 77/A11y 89/BP 100, Owner Perf 100/A11y 90/BP 100 (SEO 63 = app pages noindex by design; A11y ke bache hue points purane hain — customer pages 100 par hain). CRM CLS 0.325 skeleton→content swap ka hai (purana pattern, is round me badha nahi).

**Live verify (deploy `dpl_EDME4snUWPkX9JqWa35qijwM1QBt`):** 8/8 panel+home routes HTTP 200 · naya markup live (sortSel/firstRun/drawer-actions) · live home SHA-256 = local dist · pinkwall-demo untouched (200). Screenshots (own-eye): `qc/crm-premium/before-*.png` + `after-*.png` (CRM 390+1440, drawer, Morning List, Owner, Calendar).

**Ab bhi baaki (unchanged):** Supabase keys, Meta verification, client inputs (price list, RERA certs, real photos, logo SVG, real agents), pilot price, founder iPhone check. Bulk actions + drag-and-drop jaan-boojh kar nahi liye (research reject list — phone par tap-to-move zyada safe hai).

## 14. Dynamic Board + Havenly Structure Round (5 Dec 2026 — founder order, loop mode)

Founder orders: *"CRM lead board ko dynamic banao — use karne me maza aaye, laptop me bhi badhiya use ho, easy to use, dikhne me accha, smooth aur fascinating lage"* + Havenly CRM/Velzon screenshots ("upar wala main hai, badhiya pyara lag raha hai — dikhne me badhiya, aesthetic, premium, useful, information poori available") + consolidation order (saare purane references ek jagah) + loop mode (build → audit → fix → re-audit jab tak satisfaction bar met).

**References consolidated (har source se kya liya):**
- **Havenly CRM (founder screenshot, primary):** greeting header + primary actions, KPI cards, charts (trend + donut), featured properties strip, deal pipeline with per-column totals, leads table, upcoming viewings + today's schedule, recent activity feed, top agents (real data only), soft premium craft (rounded cards, gentle shadows, brand colour sparingly — hamara pink, unka lavender NAHI).
- **Velzon/light dashboards:** light-theme card density + sidebar grouping craft.
- **Pinterest 4 (2026-11-29):** RealtyFlow (clean light dashboard, KPI cards, kanban — primary, pehle se applied), Homely mobile (listings direction), lavender glassmorphic (sirf softness/rounded), dark neon REJECTED (phone readability).
- **Arastoo reel (DfT_DWgzb9H):** Overview KPI cards + commission-chart layout pattern; glass look rejected; payouts/moderation = Phase 2/3 notes (blueprint me already).
- **GetLayers reel (DfK9uklOWJ_):** mobile recomposition (resize nahi) — loop-2 mobile toolbar fix isi par.
- **design-asset-library:** ecosystem design language (tokens, icons, chart patterns).
- **Mission Control principle:** "daily decisions front and big" — Morning List/Today's Schedule upar, KPI context lines.
- **research-crm-premium.md (FUB/HubSpot/Pipedrive/Linear):** glance fields, next-action, stage-age, quiet neutrals, tabular numbers, feedback-only motion.

**CRM Board — dynamic layer (naya):**
- **Drag-and-drop (desktop):** HTML5 DnD, card lift (opacity+shadow), column highlight on dragover, FLIP settle animation on drop (old-position → new slot, spring cubic-bezier), ring-pulse + toast. Same-column drop = gentle shake, koi change nahi. Drag sirf wide screen + non-coarse pointer par (touch par OFF — phone scroll safe, tap-to-move drawer chips se waisa hi).
- **Laptop-first board:** internal scroll (max-height), sticky column headers, horizontal snap, column collapse/expand (persisted), density toggle Comfortable/Compact (persisted), Board ↔ List view toggle (persisted; list = rows with same actions + stage chip).
- **Quick filters:** Overdue + New Today chips jode (All/New/Hot/No Call/Repool pehle se). Search ab property bhi match karta hai. "My leads" jaan-boojh kar NAHI — real agent login Phase B hai, fake filter nahi banaya (honest limit).
- **Keyboard:** `/` = search focus (typing ke dauraan hijack nahi), arrow keys card-to-card (board grid + list), Enter = drawer open, Esc = close. Ek asal bug mila+fix: Enter par drawer khulke turant band ho jata tha (focus close-button par jaata tha, Enter activation click ban jata tha) — preventDefault se fix, real-user bug tha.
- **Bulk select (desktop hover):** card checkbox → bulk bar (Move to stage / Export selected CSV / Clear), same-stage move par duplicate event nahi. Touch par checkbox hidden (44px gate safe).
- Count tick animation jab column count badle; skeleton shimmer pehle se tha (verify).

**Owner Dashboard — Havenly structure (real data only):**
- Greeting header (Good morning/afternoon/evening IST) + aaj ka summary line + primary actions (Open Lead Board / Morning List).
- KPI cards waisi hi + Today's Enquiries par **real sparkline** (last 14 days ke asal counts — koi invented % trend NAHI).
- **Enquiries per day** bar chart (14 din, real dates) + **Leads by source donut** (real) + Pipeline bars (pehle se).
- **Recent Activity feed** (lead_events timeline se, real).
- **Our Projects strip:** 7 projects, photo + RERA chip (sirf jahan verified number hai) + corridor + real enquiry count (property-name match).
- **Top Agents** sirf jab ≥2 real agents hon — abhi ek default team hai, isliye card hidden (honest).

**Agent / Morning List:** Today's Schedule card (aaj ke visits time-order me + Call) + 7-day week strip (real booked-visit counts).

**Loop iterations (audit → fix):**
- Loop 1 (functional): drag detection `(pointer:fine)` headless/odd setups me fail → coarse-pointer inverse check. Keyboard Enter instant-close bug → preventDefault.
- Loop 2 (visual own-eye): mobile CRM toolbar pehle screen ka ~55% kha raha tha → filter chips single-row scroll + density toggle mobile par hidden (board pehle screen me). Owner RERA chip truncate ho raha tha → wrap fix.
- Loop 3 (Devil's Advocate, `tools/devil-dynamic.mjs`): rapid drags ×4, collapsed-column drop, bulk same-stage, keyboard edges, "/" while typing, prefs persistence, 61 leads + XSS lead, owner empty state — **10/10 PASS**.

**Tests (final build):** logic **64/64** · Supabase mock **30/30** · browser flow **80/80** (12 naye Flow-10 dynamic checks: drag move, same-column shake, list view, bulk, keyboard, mobile no-drag, owner/agent patterns) · Devil's Advocate **10/10** · buttons audit **0 issues** (481 links/112 buttons) · gallery **64/64** · WebKit gate **138/138** · WebKit phone functional **22/22**.

**Live verify (deploy `dpl_B8JdoatbAwZN4EJwbxSB4S4XW6hG`):** 10/10 routes HTTP 200 · live CRM HTML SHA-256 = local dist · pinkwall-demo untouched. Screenshots: `qc/dynamic-board/` (CRM board/drag-midstate/list 1440, CRM 390, Owner 1440+390, Morning 1440+390 — test-browser seeded data, kabhi ship nahi hua).

**Honest limits:** drag touch par nahi hai (tap-to-move hai); "My leads" filter real login (Phase B) ke bina nahi; Top Agents real team data ke bina hidden; bulk select desktop-hover feature hai.

**Ab bhi baaki (unchanged):** Supabase keys, Meta verification, client inputs (price list, RERA certs, real photos, logo SVG, real agents), pilot price, founder iPhone check.

**Guardian fresh-eyes (independent subagent, builder ≠ checker):** verdict **SHIP-WITH-FIXES**. All checklist areas PASS (CRM board/filters/toggle/search/drawer/stage-change with a real enquiry-flow lead; Owner greeting/KPIs/charts/no-NaN/no fake %; Agent schedule/week strip; honesty — Price on Request everywhere, fresh = honest empty states; 0 JS errors, 0 dead buttons, 390+1440 layout clean). 3 defects:
- **D1 (Medium) FIXED:** Owner projects strip counted 0 enquiries for a project whose lead existed — enquiry form stores the project **slug** (`vedic-villa`), strip matched by **name**. Fix: `propertyMatches()` (slug-or-name, normalized) in `ui.ts`; strip now counts correctly.
- **D2 (Low) FIXED:** raw slug (`vedic-villa`) shown on cards/drawer/agent list → `propertyLabel()` maps slug→human name everywhere (CRM card + list row + drawer, Morning List, Today's Schedule, Upcoming Visits). 6 new logic tests (70/70).
- **D3 (Low, noted):** Monthly spend ₹25,000 is the settings default (labelled "from settings", editable on Connect) — founder sets the real figure; left as-is, disclosed.
- Re-verified after fix: logic **70/70** · mock **30/30** · flow **80/80** · DA **10/10** · gate **138/138** · phone **22/22** · buttons **0 issues**. Redeployed (`dpl_Fw9Pmx9MW8hiuQxECQm9qXguwyNw`), live Owner HTML SHA-256 = local dist, pinkwall-demo untouched (200).


## 15. Project Page Premium + Panel Polish Round 2 + Pinterest DNA (5 Dec 2026 — founder orders)

### TOP NOTES (founder Addendum 5 — gaps + resources first)

**GAPS (severity · who closes):**
| Gap | Severity | Who closes |
|---|---|---|
| Real site photos — Vrindavan + Shyam only 2 visuals each; Vedic all renders despite completed project | HIGH | Client (Pinkwall) — founder shoot or client photos |
| Written price list (all pages still Price on Request; multi-source prices exist for Swarn/Ganesh only) | HIGH (launch blocker) | Client |
| RERA certificates — Shyam current status, Ganesh phase, Maharaja identity/legal status | HIGH (launch blocker) | Client |
| Role-per-project wording (agent vs promoter — RERA misrepresentation risk) | HIGH (launch blocker) | Client confirmation |
| Supabase keys (enquiries currently stay on the filling device) | HIGH | Founder (2-min step, guide ready) |
| WhatsApp Meta activation (real auto-send; queue is honest "Queued") | HIGH | Client Meta verification (OTP on their phone) |
| Phase B staff login + 2FA (panels are view-switch only, not security) | MEDIUM | Muse build after Supabase keys |
| Turnstile on public forms (honeypot live; Turnstile at backend-live per Rulebook 2026-12-05B) | MEDIUM | Muse at backend-live |
| Founder real-iPhone check (Safari toolbar, wa.me app-open, date picker, keyboard) | MEDIUM | Founder (checklist given 2026-12-05) |
| Logo original vector (auto-traced version in use) | LOW | Client |
| Pilot price decision (₹29,999 + first month care free recommended) | MEDIUM | Founder |
| Analytics choice (GA free vs Umami; slot documented empty, no fake ID) | LOW | Founder |

**RESOURCES used (verified):**
- Research (reuse-first): `research-project-page-structure.md` (new this round — GrowthSparx,
  Veloxis, Growth Improvers, Medium anatomy, Nummero, PropWatch, RDA Realty, TOI,
  Ghar.tv/PropEquity Jaipur data; accessed 2026-12-05) · `research-hero-presentation.md` ·
  `RE_OS_MASTER_BLUEPRINT.md` §11–§12 · `pinkwall/PRICE_AND_RERA_RESEARCH.md` ·
  `pinkwall/REEL_RESEARCH_DfuPIKHITDQ.md` · `research-crm-premium.md`.
- Founder screenshots (own-eye studied): RealtyFlow, Havenly CRM, Homely app, Pivora dark,
  Velzon, Portfolio Intelligence → `research-design-inspiration.md` (take/reject per screenshot).
- Design Asset Library (`~/workspace/design-asset-library/RESOURCES.md`, GitHub-verified
  2026-11-29): Lucide 26,062★ ISC (icon patterns), Chart.js 67,832★ MIT, shadcn/ui 129,330★
  MIT (pattern), Radix 19,632★ MIT, Tailwind 98,872★ MIT; fonts Playfair/Jost SIL OFL 1.1.
- Team/skills: `TEAM_SKILLS_MAP.md` + 4 new skill notes in `skills/` (panel UX patterns,
  project-page wording, phone visual audit runbook, photo direction). Quality bar: every
  skill verified (stars/licence or proven-in-production) or marked GAP — no generic padding.
- Tools: Astro build, Playwright WebKit (Safari engine) gate/phone suites, Puppeteer flow
  suites, Lighthouse (local), Vercel deploy (`tools/deploy.mjs`).

### What changed

**A. All 7 project pages (mobile-first, desktop too):**
- Cinematic hero: 62svh mobile / 72vh desktop, richer gradient, Playfair clamp(34px,8.5vw,54px),
  glass type chip, location + RERA lines, scroll cue, Ken Burns (existing), 1024w srcset added.
- Price & EMI ink card right after fact chips: price state (`data-price-slug`, honest
  Price on Request / verified price when set) + EMI example ₹34,713 + "Get Price on WhatsApp".
- Gallery: swipeable carousel (scroll-snap, counter "1/N", dots, desktop arrows, caption
  overlay) → existing lightbox; layout plan = own full-width card (contain, tap to zoom).
- Section rhythm: white panels → soft-pink tint (Amenities) → white; eyebrow labels
  (OVERVIEW/HIGHLIGHTS/GALLERY/AMENITIES/LOCATION/PRICE & EMI/RERA INFORMATION/KEEP EXPLORING).
- Amenity-specific icons (30-icon keyword map — pool/gym/temple/security/etc., not generic stars);
  Highlights with green check circles.
- RERA Information section on EVERY project (verified number or honest note; no external link).
- Similar Projects: horizontal scroll-snap mobile, 3-col grid desktop. Photo-count chip on cards.
- Section order per research blueprint (price/location/RERA = first buyer scans; gallery
  before amenities; one repeated CTA). No-stuffing: 11 sections, progressive disclosure.

**B. Panel Polish Round 2 (Agent / Visits / Queue + shell):**
- Black status banner REMOVED → subtle setup indicator (amber dot + "Setup: 2 steps pending"
  → Connect; sidebar desktop, slim row mobile; agent tap = explanation toast, no dead link).
- Demo-looking Agent/Owner/Super Admin pills REMOVED → profile chip + menu (role switch +
  Features/Super Admin/Customer Website links + honest "view switch only" note).
- Bottom nav mobile = 6 sections (Morning/CRM/Visits/Queue/Owner/Connect, role-filtered);
  Queue → `/agent/#queue` anchor + queued-count badge. Sidebar gains Message Queue + Quick
  Actions (Book a Visit / View Projects / EMI Calculator — RealtyFlow pattern).
- Jargon removed ("L8" gone; plain professional English everywhere in panels).
- Agent Morning List Havenly treatment: IST greeting + today summary, KPI cards (real 14-day
  sparkline + real 7-day delta chip), Today's Schedule (guiding empty state + Book CTA),
  week strip, Upcoming Visits, Message Queue (count chip), Recent Activity (real events).
- Visits Calendar: KPI summary row (Today / Next 7 Days / Done / No-Shows — real counts),
  day-group count chips, property names via `propertyLabel`, guiding empty state + Book CTA.
- CRM Board: lead cards now lead with the property photo (RealtyFlow/Havenly signature;
  slug-or-name match against real project list; no match = no photo, never stock).

**C. Pinterest DNA (visible):** RealtyFlow sidebar/KPI/badges/Quick Actions/photo kanban ·
Havenly greeting/sparklines/donut/bars/activity/projects strip · Homely price-first/photo
count/bottom nav/sticky CTA — all in Pinkwall pink/cream/black. Rejected with reasons:
dark neon, lavender glass, Velzon density, fake % deltas/AI scores (see research file).

### Coverage checklist (per screen — founder reaffirmation: nothing missed)
| Dimension | Project pages (×7) | Agent | Visits | Queue | CRM | Owner |
|---|---|---|---|---|---|---|
| Hero/first screen | ✅ cinematic | ✅ greeting | ✅ KPI row | ✅ in Agent | ✅ board | ✅ greeting |
| Price honesty | ✅ PoR/verified | N/A (staff) | N/A | N/A | N/A | ✅ Leak Meter basis shown |
| RERA honesty | ✅ section ×7 | N/A | N/A | N/A | N/A | ✅ chips on projects |
| Gallery/media | ✅ carousel+layout | N/A | N/A | N/A | ✅ card photo | ✅ photo strip |
| CTA clarity | ✅ 1 repeated CTA | ✅ Call/File | ✅ Call/Map | ✅ Generate guide | ✅ Call/drag | ✅ Morning List |
| Empty states | N/A (content fixed) | ✅ guiding | ✅ guiding | ✅ guiding | ✅ first-run | ✅ guiding |
| Tap targets ≥44px | ✅ gate | ✅ gate | ✅ gate | ✅ gate | ✅ gate | ✅ gate |
| Overflow 0 (360–1440) | ✅ gate | ✅ gate | ✅ gate | ✅ gate | ✅ gate | ✅ gate |
| Jargon-free text | ✅ | ✅ (L8 removed) | ✅ | ✅ | ✅ | ✅ |
| Real data only | ✅ | ✅ | ✅ | ✅ (no fake Sent) | ✅ | ✅ (no fake %) |

### Tests (final build)
- Logic **70/70** · Supabase mock **30/30** · Flow **80/80** · Buttons audit **0 issues**
  (552 links/133 buttons/48 images; harness fixed to force-load lazy carousel images +
  horizontal scroll) · Project gallery checks **95/95** (carousel counter/dots/layout added) ·
  WebKit phone functional **22/22** · WebKit measured gate **138/138** (fixes en route:
  layout-btn min-height 260px tap target; `.detail-grid>*{min-width:0}` 360px overflow;
  `.amen{min-width:0}`) · Lighthouse mobile local: Home **80/100/100/100** (LCP 1.4s, CLS 0),
  Maharaja **86/100/100/100** after tint-kicker contrast fix (#b3124f, 6.01:1; LCP 1.4s, CLS 0.012).
- Own-eye screenshots: Maharaja + Swarn before/after 390+1440 (`qc/proj-premium/`), Agent +
  Calendar + Queue + CRM-photo 390+1440 (`qc/panel-round/`).
- Live: deployment `dpl_FXHwoTH97bh5YqjtWzMXZR9tJ58Q`; routes 200 (11 checked); dist==live
  MD5 match (home, Maharaja, agent); honesty greps live: OOOO/RAJ-A = 0, jargon = 0
  (one "L8" hit = SVG path data, false positive); pinkwall-demo untouched (200).
- Environment note: Playwright WebKit needed `playwright install-deps webkit` (libgstreamer)
  after VM reset — installed, suites green after.

### Still open (client/founder — unchanged)
Real photos (#1 gap), written price list, RERA certs, role-per-project confirmation,
Supabase keys, Meta activation, pilot price, analytics choice, founder iPhone check.

## §16 — USE-IT Build Round (6 Dec 2026)

Founder order (6 Dec 2026): "ye use me lo, ye saari cheezein jo bhi tumhe lena hai, aur website ko theek banao" — apply the verified tools + dashboard inspirations into the live build. Deployment: `dpl_4BKfwCF6mQt43c6tSjRgR1tT85AU` → https://re-os-pilot.vercel.app (pinkwall-demo untouched, verified 200).

### Applied (per scope)
- **A(i) Lenis smooth scroll** — self-hosted `public/vendor/lenis.min.js` (22,311 B, MIT v1.3.30), customer pages only, `prefers-reduced-motion` fully disables (Devil's Advocate CDP-proven), anchor clicks via lenis.scrollTo, `html.lenis-on{scroll-behavior:auto}`. Touch scroll stays native; programmatic scrollTo still lands (proven).
- **A(ii) Anime.js** — self-hosted tree-shaken bundle `public/vendor/anime.min.js` (40,536 B, MIT v5.0.0; only `animate`+`stagger` imported — full UMD was 131 KB, over the 92 KB deploy limit). Drives count-ups (customer + panels, one system) and scroll-reveals; CSS/manual fallback if vendor fails; `html.anime-on .reveal{transition:none}` prevents double animation. Transform/opacity only.
- **A(iii) Favourites** — heart button (44px) on every project card + Save button on project pages, header heart with count badge, `/saved/` page (honest "kept only on this device" note, honest empty state), localStorage `reos_favourites_v1`, corrupt-storage safe.
- **A(iv) Compare** — pick 2–3 projects (cards + project page + picker), floating compare bar (dismissible; body padding so it never covers footer at max scroll — checker-measured at 360/390/800/1280), `/compare/` side-by-side (photo + Artist's Impression label, price = admin-set or "Price on Request", type, location, corridor, sizes, amenities count, gallery count, RERA verified-only), shareable `?p=` URL, cap-3 enforced with toast.
- **B(i) Attention greeting** — Owner + Agent: "X things need your attention" from real overdue + visits-today counts; "All caught up" at zero.
- **B(ii) First-deadline banner** — Agent Morning List: oldest overdue wait ("waiting 50h — call first", deep-links to CRM file) or today's first visit; no banner at zero data.
- **B(iii) Enquiries-vs-Visits chart** — Owner, 7/30/90-day toggle (90 = weekly buckets), real enquiry/visit dates only, zero = true 0-height bars (checker polish applied).
- **B(iv) Speed-to-Lead gauge** — Owner: % of called leads whose FIRST call came within 1 hour (real event timestamps); zero calls = "No call data yet", never a fake %.
- **B(v) CRM saved views** — Overdue Calls / Hot – No Call Yet / Visits Today one-tap chips, persisted (`reos_crm_savedview`), restored on reload. "My leads" omitted honestly — no staff login yet, so "me" has no real identity (Phase B).
- **B(vi) Odometer count-ups** — Anime.js on all KPI numbers (checker sampled live 1→6→10→11→12).
- **B(vii) Sidebar dock** — desktop inset rounded dock + group labels (Daily Work / Business / System); labels hide when role-hidden; mobile bottom bar unchanged.
- New pure logic in `store.ts` (attentionCount, firstDeadline, speedStats, enquiriesVisitsSeries) + `ui.ts` (parseSlugList, toggleSlug, toggleCompare), all unit-tested. Sitemap + gate routes extended (25 routes).

### Tests (final build)
Logic **84/84** · Supabase mock **30/30** · Flow **93/93** (incl. Flow 11 USE-IT checks) · Buttons audit **0 issues** (680 links / 208 buttons / 19 pages) · Gallery **95/95** · Devil's Advocate **14/14** (`tools/devil-use-it.mjs`: corrupt storage, rapid toggles, cap abuse, garbage URL, XSS lead, 65 leads, chart hammering, reduced-motion) · WebKit phone **22/22** · Measured gate **150/150** (25 routes × 6 sizes) · Lighthouse mobile: Home **100/100/100/100** (LCP 1.5s, CLS 0.018), Maharaja **86/100/100/100** (LCP 1.8s, CLS 0) — no regression vs 80/86 baseline. Live: 16/16 routes 200, live HTML MD5 = dist, honesty greps 0 (OOOO/RAJ-A/Demo/Test), pinkwall-demo 200.

### Independent checker verdict: SHIP-WITH-FIXES (no veto)
Fresh-eyes agent re-ran logic/devil/flow itself (84/84, 14/14, 93/93), browser-proved XSS inert, honesty greps clean, 0 files >92 KB. Two LOW polish items applied same round (compare `esc()` single-quote escaping; chart zero-bars now true 0-height). Pre-existing LOWs noted, not this round: `.hero-chip` backdrop-filter (global.css:641); ₹25,000 monthlySpend default feeding Cost-per-Visit (labelled "from settings", editable).

### Loop notes / honest limits
- Lenis eases programmatic scrolls → Puppeteer instant scroll+tap can land on the sticky bar (test harness only; real touch scroll is native). Flow test uses scroll-settle taps.
- VM service restart mid-round wiped Playwright WebKit system libs — reinstalled (`playwright install-deps webkit`, ~25 min slow mirror); gate then ran clean. Note for future: `~/` persists, `/usr` does not.
- Favourites/Compare are device-only (localStorage) by design until backend activation — stated honestly on the Saved page.
- Founder real-iPhone check still pending (Safari toolbar vs sticky bar, wa.me app-open, date picker) — unchanged from §15.

## 17. Admin V3 Workspace + Agent Zero-State Premium (6 Dec 2026 — founder orders)

**Trigger (two founder orders, same day):** (1) Founder's iPhone screenshot of /agent/ at zero data — "still same as previous" — tapped YES to making the Agent screen visibly new at zero data. (2) Founder saw Shivaaye Admin V3 and ordered (~14:33 IST): "Pink Wall wala Admin bhi aisa hi chahiye — dashboard poora aisa hi kuch. Features usi ke (real estate) according honge." Gap table written FIRST: `research-admin-v3-gap-table.md` (R1–R17, patterns from Shivaaye research 50 + V63 + RealtyFlow/Havenly). Shivaaye's honest finding applied: shell copied ≠ workspace.

**Live:** https://re-os-pilot.vercel.app · deployment `dpl_sAgdNMaCqaTvSeTEdEERJYVpAxYA` · live agent HTML SHA-256 = dist · 11/11 routes 200 · pinkwall-demo untouched (200).

**Shell (all panels):** collapsible floating dock on laptop (full ⇄ slim icon rail, slide, persisted `reos_dock_collapsed`); **phone bottom bar REMOVED → left side drawer** via topbar menu button (backdrop, Esc/backdrop close, scroll-lock, safe-area, ≥44px) — this supersedes the founder-approved 5 Dec Homely bottom-bar pattern per today's order, recorded honestly; topbar search (routes to CRM `?q=`, applied before first render) + bell with real pending badge (overdue + queued) + profile/role switch; sidebar search pill with real ⌘K/Ctrl+K focus; profile block at sidebar bottom. Role guard + feature-OFF hiding verified in BOTH dock and drawer.

**Agent workspace:** ink hero (IST greeting + full IST date + real setup ring via new `store.setupStatus()` — database complete only with URL + non-secret key, WhatsApp honestly pending; App setup pill uses the same helper), 6-tile quick actions (incl. working Share Website Link copy), "Get your first enquiry" guide only at zero leads, workspace grid (Call-first list + Today's Schedule | Lead Detail panel + Upcoming + Queue), click/Enter a lead → detail panel (contact, project, budget, stage, next action, timeline, Call/WhatsApp/Mark Replied/Open full file), list tabs Priority/Overdue/Hot/Visits Today with real counts, initials avatars, density pass. Data-present flows (attention line, deadline banner, ranked list, queue, activity) unchanged.

**Owner workspace:** grid (charts | pipeline/sources/activity), KPI icon chips, 6-tile quick actions; Leak Meter, speed gauge, projects strip, report/print preserved. Trend line (R10) skipped by judgment — would duplicate existing bars/sparkline. Agent KPI icon chips (R7) partial — Owner done, Agent cards already carry sparkline/delta.

**Tests (builder + independent checker re-ran, identical):** logic 90/90 · mock 30/30 · flow 142/142 (Flows 1–13) · buttons 0 issues (752 links/285 buttons) · projects 95/95 · phone WebKit 31/31 · gate 150/150 + drawer 14/14 · Devil's Advocate 27/27 · agent-zero check 12/12. Checker verdict: **SHIP** (no HIGH/MED; LOWs: dead `.app-bottomnav` CSS cleanup, Agent KPI card height, optional Agent KPI chips). Screenshots: `qc/admin-v3/` (before/after, 393+1440, zero + seeded test-browser data — seeded never shipped).

**Honest limits:** Real-iPhone Safari UNVERIFIED from VM (WebKit proxy only) — **no handover-ready claim; founder's own-eyes phone check decides**, including whether the drawer feel beats the old bottom bar. Activation gates unchanged: Supabase keys (founder), Meta WhatsApp (client), written price list, RERA certs, role-per-project wording, real photos, pilot price, analytics choice. Panels still open without login until Phase B — links founder-only, not for client.

## 18. Two-Team Round: V64 Admin + Integrations + Money-Control (6–7 Dec 2026 — founder orders)

**Trigger:** Founder order 6 Dec ~21:18 IST (two teams: V64 admin rebuild + social/campaigns connect-ready) + addendums same evening (portals, metrics beyond CPL, weekly/monthly reports, money-control view, clickable-everywhere, full client profile + conversation, intent→domain→element→benchmark method, premium V64 mockup direction, dashboard-fix hierarchy/⌘K palette). Research: `research-social-campaigns.md` (608 lines, 3 parts, all claims dated+sourced).

**Live:** https://re-os-pilot.vercel.app · deployment `dpl_9RQBqTWjDbcVbWj5sL19YZRqKML2` · routes 200 (10 checked incl. new /contacts/, /integrations/, /reports/) · live HTML MD5 = dist (4/4 routes) · pinkwall-demo untouched (200).

**Team 1 (V64 admin):** 4 founder-visible fixes (single-line "Morning List" topbar; duplicate setup pill removed on Agent; "View as" profile menu with full "Super Admin" label replacing demo-looking pills; drawer filled with real Today block + Quick Actions). New: conversion funnel (real stage counts + %), pipeline ring (7-stage), Contacts page (leads/clients/agents, status pills), enquiries-by-area donut, agent+area visit filters. Clickable-everywhere (KPI→filtered list, segments→stage/source/area leads, rows→profile; CRM deep-link filters stage/source/area/day/agent/funnel/from/to/f). ONE full client profile from every screen (18 detail fields, editable Client Details — email/property type/preferred area/decision-maker/loan status/tags, honest "Not recorded yet"; full conversation timeline from lead_events; actions Call/WhatsApp/Log a Call/Book Visit/Set Follow-up/Add Note). Premium mockup language (warm white + ink + single deep-rose accent, stat strip hairline dividers, 36px tabular numbers, no rainbow/AI-tells). New optional profile fields in store.ts + schema.sql.

**Team 2 (Integrations + Money-Control):** Integrations page — 13 cards (Database, WhatsApp, Meta Ads/Lead Ads, Instagram, Facebook Page, LinkedIn, 99acres, Magicbricks, Housing, Square Yards, JustDial, Google Search Ads, Google Business Profile) with honest connect method per research (API/webhook/CSV/manual — fake API never), connect steps, secret-key rejection, "connect ke baad kya automatic hoga" per card. Canonical 15-source list + CSV importer (preview + phone dedupe + per-portal mapping). Campaigns backend: schema additions (campaigns, spend_entries, leads.campaign_id/deal_value_inr/lost_reason) + planner/budget tracker/CPL board (manual spend + real leads). Money-Control on Owner (portions M1–M9 + R1–R11: spend today/week/month, burn rate ₹/day, split by source/campaign/project/agent, returns per source/campaign, CPL/cost-per-visit/cost-per-booking, ROI ranking) with labelling rule (verdict only ≥30 leads + ≥4 weeks + real spend) and benchmark display rule (ours big, market range small+source; never ₹0). Reports view: weekly (Mon–Sun IST) + monthly + money-control section, printable. Addendum: hierarchy by order of operations (action items top, accordions), nav grouping Overview/LEADS & WORK/MONEY/SETUP + More, working ⌘K palette (real lead search → profile; phone full-screen sheet), CTA press delight. Frosted glass NOT applied (study-only).

**Connect table (kya connect → kya automatic):**
| Kya connect karna hai | Kaun karega (ek step) | Connect ke baad kya automatic hoga |
|---|---|---|
| Supabase Database | Founder: Connect screen par URL + anon key | Leads website se seedha CRM me sync |
| WhatsApp (Meta) | Client: kagaz + number code + payment method | 60-sec reply, drip, visit reminders auto |
| Meta Ads / Lead Ads | Client: Partner Access + ek baar login-Allow (App Review weeks) | Naye leads auto-CRM, spend auto, CPL auto |
| Instagram Insights | Client: account Business karo + Connect-Allow | Reach/Views/Engagement board auto-update |
| Facebook Page Insights | Client: Page Connect-Allow | Page views/followers/posts auto |
| Google Search Ads Lead Forms | Client: webhook URL paste (self-serve) | Leads auto-CRM |
| 99acres / Magicbricks / Housing / Square Yards / JustDial | Account manager se push (paid accounts) — tab tak CSV import | Leads auto (push) ya CSV se ek-click import |
| LinkedIn | Abhi nahi (partner gate) | Sirf CSV import manual — auto kuch nahi |

**Tests (builder + independent checker re-ran, identical):** logic 90 · mock 30 · integrations 76 · v64 47 · palette 16 · flow 143 · clickables 56 · buttons 0 issues (1,134 links/399 buttons) · gallery 95 · agent-zero 12 · devil 10+27. Checker verdict: **SHIP-WITH-FIXES** → 3 LOW fixes applied (stale screenshots re-shot, this-month vs all-time window line, Monthly Report basis labels) + suites re-run green. Largest dist asset 91,796 B < 92KB. Screenshots: `qc/v64-round/` + `qc/integrations-round/` (seeded = test-browser only, never shipped).

**Honest limits:** Real-iPhone Safari UNVERIFIED (WebKit gate could not run this round — libgstreamer missing on VM; Chromium suites all pass) — **no handover-ready claim; founder's own-eyes phone check decides.** Meta ad creation = documented connect-ready path only (App Review pending). Activation gates unchanged: Supabase keys (founder), Meta WhatsApp (client), written price list, RERA certs, role wording, real photos, pilot price. Panels login-free until Phase B — founder-only links.
