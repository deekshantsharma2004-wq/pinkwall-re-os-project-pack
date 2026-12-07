# WhatsApp Activation Guide — RE OS Pilot (Pink Wall Group)

**Date:** 4 December 2026 · **System:** RE OS Pilot — abhi https://re-os-pilot.vercel.app par live hai
**Abhi ki sthiti:** Website + CRM live hai. WhatsApp par abhi **simulator** chal raha hai — koi message asal me nahi jaata. Asal WhatsApp send Meta ki manzoori ke baad hoga.
**Database:** Supabase connect founder ki keys se hoga (Connect screen par) — ye is guide se alag step hai.

> **OTP ke baare me saaf baat:** Meta ke saare OTP/code sirf client (Pink Wall Group) ya founder ke apne phone par aayenge, aur wahi khud type karenge. **Hum OTP kabhi nahi lete, kabhi nahi maangte.** Ye niyam har step par lagu hai.

---

## 1. Pehle se kya-kya taiyaar rakhein (checklist)

| # | Cheez | Kyun chahiye | Kaun dega |
|---|---|---|---|
| 1 | **Facebook account** (client ke naam par) | Meta Business Portfolio usi se banta hai | Client |
| 2 | **Business ka legal naam, poora address, phone, website** — bilkul waisa jaisa sarkari kagaz par hai | Meta kagaz se milata hai; naam me chhota sa bhi farak hua to reject | Client |
| 3 | **Ek sarkari business document** — GST registration certificate sabse best; ya Certificate of Incorporation (company/LLP), business PAN, Shop & Establishment licence, Udyam/MSME certificate | Business Verification ke liye | Client |
| 4 | **Chalti hui website** jo HTTPS par khule aur usi business naam ko dikhaye | Meta website check karta hai | Hum (RE OS site taiyaar hai — custom domain judne par aur mazboot hogi, dekhein DOMAIN_GUIDE.md) |
| 5 | **WhatsApp ke liye phone number** — SMS ya call par code aa sake | Number register karne ke liye | Client (neeche Section 3 padhein) |
| 6 | **Payment method** (card/UPI — Meta ke niyam ke hisaab se) | Message ka kharcha Meta wahi se kaatega. Bina payment method ke free limit ke baad message ruk jata hai | Client |

**Documents ki asal list:** Meta ka official niyam ye hai ki document sarkar ya official body ka ho, us par **legal business naam + address ya phone** dikhe, aur document expired na ho. India ke liye aam taur par GST certificate, Certificate of Incorporation, business PAN, Shop & Establishment, Udyam certificate kaam karte hain. Utility bill ya bank statement sirf sahayata ke liye hai, main document nahi.
Source: Meta Business Help Center ke niyam, jo kai Indian guides me 1–25 Nov 2026 ko check karke likhe gaye hain (Fast2SMS, Superlane, Meapi — neeche Sources dekhein). Meta India ke liye alag list nahi chhapta; reviewer hi tay karta hai ki document chalega ya nahi — isliye GST certificate ko pehli pasand rakhein.

---

## 2. Step-by-step: kya hoga, kaun karega, kitna time

### Step 1 — Meta Business Portfolio banana (Business Manager)
- **Kya hai:** Meta par business ka khata, jisme WhatsApp account, Facebook Page, sab judta hai.
- **Kaun karega:** Client apne Facebook account se (business.facebook.com). Hum screen-share par saath baith kar guide karenge; login/password client khud daalega.
- **Time:** ~15–30 minute (hamara andaaz — Meta ne koi time nahi diya hai).

### Step 2 — Business Verification (Security Center)
- **Kya hai:** Meta pakka karta hai ki business asal hai. Meta Business Suite → Settings → Security Center → "Start verification". Legal naam, address, phone, website document jaisa hi bharna hai, phir document upload.
- **Kaun karega:** Client (sirf "full control" wala admin ye kar sakta hai). Document client ke paas se aayega; hum form bharne me madad karenge.
- **Time:** Meta kehta hai faisla **14 business days tak** lag sakta hai. Aam taur par 1–3 din me aa jata hai; kabhi 10 minute me bhi ho jata hai. (Source: Meta Help Center, Nov 2026 me check kiya gaya.)
- **Agar Meta aur jaankari maange:** ~1 hafte ke andar jawab dena hota hai, warna dobara shuru karna padta hai.
- **Verification se kya milta hai:** Bina verification ke naya account sirf **250 naye customers ko 24 ghante me** business ki taraf se message bhej sakta hai. Verification ke baad limit **2,000** ho jati hai (quality achhi rehne par aage aur badhti hai). Display name ki manzoori aur blue tick (Official Business Account) ke liye bhi verification zaroori hai. **Note:** Verification se khud koi tick/badge nahi milta — badge alag cheez hai (Section 6).

### Step 3 — WhatsApp Business Account (WABA) + phone number jodna
- **Kya hai:** WhatsApp Manager me number register hota hai. Number par SMS ya call se **6-digit code** aata hai — client khud type karega. **Hum code kabhi nahi lete.**
- **Kaun karega:** Client ke phone par code; baaki setting hum saath me karenge.
- **Time:** Number jodna kuch minute ka kaam hai (code turant aata hai). **UNVERIFIED:** Meta ne is step ka koi official time nahi diya — ye hamara andaaz hai. Verify-step: activation ke din asal time note karke is guide me update karein.

### Step 4 — Display Name (customer ko dikhne wala naam)
- **Kya hai:** Customer ko number ki jagah "Pink Wall Group" jaisa naam dikhta hai. Meta har naam ko check karta hai.
- **Niyam (Meta ke):** Naam business se saaf juda ho, website/logo/legal naam se milta ho; 3–75 akshar; URL, emoji, phone number, "WhatsApp/Facebook/Meta" shabd nahi; sirf generic shabd (jaise "Real Estate") nahi chalega.
- **Kaun karega:** Naam hum salah denge, client manzoori dega; submit WhatsApp Manager se hoga.
- **Time:** Aam taur par **1–3 business days**. (Source: Meta ke display name niyam, Nov 2026 me check kiye gaye.)
- **Dhyaan dein:** Naam 30 din me zyada se zyada 10 baar badla ja sakta hai, aur har badlav par dobara review hota hai — isliye pehli baar hi sahi naam chunein. Display name ki manzoori ke liye aam taur par pehle Business Verification ya 2,000 messages ka volume chahiye hota hai (scaling path).

### Step 5 — Message Templates ki manzoori
- **Kya hai:** Business ki taraf se pehla message (jab customer ne 24 ghante ke andar jawab na diya ho) sirf pehle se manzoor **template** se ja sakta hai. RE OS ke liye templates lagenge: enquiry ka turant jawab (60-sec reply), visit reminder (T-24h, T-2h), drip follow-ups (Day 0/2/5/10/15/21/30), visit confirm.
- **Kaun karega:** Template ka text hum likhenge (client se manzoor karwa kar), submit WhatsApp Manager se hoga.
- **Time:** Meta kehta hai faisla **24 ghante tak** lag sakta hai; kai templates kuch minute me manzoor ho jate hain. Kuch guides 48 ghante tak ka kehte hain (manual review wale). Plan hamesha 24 ghante maan kar banayein. (Source: Meta template review docs, Nov 2026.)
- **Template ki 3 kismein:** **Marketing** (offer/promo), **Utility** (customer ke kiye kaam par update — jaise visit confirm, reminder), **Authentication** (OTP code — RE OS me abhi nahi chahiye).
- **Reject kyun hota hai:** Galat category, variable ({{1}}) se shuru/khatam hona, namuna (sample) na dena, duplicate text, galat daave. Reject ho to sudhaar kar dobara bhej sakte hain; appeal ka faisla bhi 24 ghante me aata hai.

### Step 6 — Payment method jodna
- **Kya hai:** Meta Business Suite me payment method jodna hota hai; Meta har delivered message ka paisa wahi se kaatega.
- **Kaun karega:** Client khud (uske card/account se). **Hum payment detail kabhi nahi lete.**
- **Dhyaan dein:** Bina payment method ke, har mahine ke 1,000 free service messages ke baad message ruk jayega (Meta ke pricing niyam).

### Step 7 — RE OS system se jodna (hamara kaam)
- Meta ki manzoori ke baad hum RE OS ko WhatsApp se jodenge: enquiry par asal 60-sec reply, drip, visit reminders, no-show chain — jo abhi simulator me dikhta hai, wahi asal me jaane lagega (Section 7).
- **Time:** **UNVERIFIED** — ye hamare build ka kaam hai, Meta ke time se alag. Verify-step: Meta approval ke baad build estimate alag se diya jayega; is guide me koi pakki tareekh nahi likhi hai.

---

## 3. Phone number: naya ya purana? ⚠️ Zaroor padhein

| Option | Fayda | Nuksan / Warning |
|---|---|---|
| **Naya number** (sirf WhatsApp API ke liye) — **hamari salah** | Koi purani chat nahi tootti; team ka purana WhatsApp app chalta rehta hai | Customers ko naya number batana padega (website, board, visiting card par) |
| **Purana number** (jo abhi WhatsApp Business app par hai) | Customers wahi number pehchante hain | ⚠️ **Number API par jaate hi WhatsApp Business app se hat jayega.** Phone par wo number kaam nahi karega — calls, status, phone se jawab dena band. Purani chat history phone se nahi aayegi. Groups se bhi hat jayega. Team ko jawab system ke inbox se dena hoga. |

- Ek hi number app + API dono par rakhne ka ek official rasta hai — **WhatsApp Coexistence** — lekin ye sirf Meta ke Tech Provider ke through hota hai, har setup me nahi milta. **UNVERIFIED** ki ye RE OS ke route par milega ya nahi. Verify-step: provider chunne se pehle Coexistence ki uplabdhata pakki karein.
- **Personal number kabhi na lein** — number business ke naam par ho, taaki kal ko staff badle to number business ke paas rahe.
- Landline number bhi chal sakta hai (call par code aata hai), lekin mobile number aasan padta hai. VoIP, toll-free, premium number nahi chalte (WhatsApp ke niyam).

---

## 4. Kharcha (Meta ko dena hai) — sahi jaankari, date ke saath

> ⚠️ **Badi baat:** Purana "per-conversation" (24-ghante ki baatcheet par paisa) wala model **1 July 2025 se band** hai. Ab Meta **per delivered message** (har pahunche hue message par) paisa leta hai. Purani guides me per-conversation rates dikhenge — wo ab lagu nahi hain.

**Meta ke official India rates — rate card effective 1 October 2026** (Meta for Developers pricing page, updated 30 Sep 2026; Nov 2026 me kai sources se cross-check kiya gaya). Rates par **18% GST alag** lagega:

| Message ki kism | Kya hai | Meta ka rate (India, +91 number par) |
|---|---|---|
| **Marketing** | Offer, launch, dobara bulana (drip follow-ups isme aa sakte hain) | **₹0.8631 / message** |
| **Utility** | Customer ke kiye kaam ka update — visit confirm, reminder | **₹0.115 / message** |
| **Authentication** | OTP code (RE OS me abhi nahi chahiye) | **₹0.115 / message** |
| **Service** | Customer ke message ke 24 ghante ke andar hamara jawab | **Har mahine pehle 1,000 free** (har number par), uske baad **₹0.115 / message** |

- Customer ki taraf se aaya message **hamesha free** hai. Paisa sirf business ke bheje, **delivered** message par lagta hai.
- Rate customer ke number ke desh se banta hai (India ke number par India ka rate).
- Meta rates sirf saal ki 4 tareekhon par badalta hai (1 Jan, 1 Apr, 1 Jul, 1 Oct) — budget banane se pehle rate card dobara dekhein. **Agli sambhav badlav tareekh: 1 January 2027.**
- India ke businesses ko **31 December 2026 tak INR (rupee) billing** par aana hai (Meta ka niyam) — setup ke time hi rupee billing chunein.
- **Andaaz (sirf samjhane ke liye, Meta ke rates se hisaab):** 1,000 marketing messages ≈ ₹863 + GST. 1,000 utility messages ≈ ₹115 + GST. RE OS ka asal mahina-kharcha is par nirbhar karega ki kitni enquiries aati hain aur kitne drip messages jaate hain — pehle mahine asal number naap kar batayenge, koi vaada nahi.

### Provider (BSP) ka kharcha — alag se
- Do raste hain: **(a) Meta Cloud API seedha** — sirf Meta ke per-message rates, koi alag platform fee Meta nahi leta; lekin jodne ka kaam developer (hum) karenge. **(b) Provider (BSP)** jaise Interakt/Wati/AiSensy — ready-made dashboard milta hai, lekin monthly platform fee + per-message par markup lagta hai.
- Provider ke rates har company ke alag hain aur badalte rehte hain — **is guide me koi provider rate nahi likha hai** (bina pakki jaankari ke number nahi denge). Verify-step: provider chunne se pehle 2–3 providers ki official pricing page se usi din ke rates lekar compare karein.
- **Hamari salah (founder ka faisla baki):** RE OS ke liye seedha Meta Cloud API route sasta padega kyunki system humara khud ka hai; provider tabhi lein jab ready-made shared inbox chahiye ho. Ye salah hai, faisla founder/client ka hoga.

---

## 5. Kul time ka andaaz

| Step | Time |
|---|---|
| Business Portfolio banana | ~30 minute (andaaz) |
| Business Verification | 1–3 din aam taur par; Meta ke hisaab se 14 business days tak |
| Number jodna + code | Kuch minute (andaaz, UNVERIFIED) |
| Display Name manzoori | 1–3 business days |
| Template manzoori | Kuch minute se 24 ghante (Meta ka kaha hua max) |
| **Kul (sab sahi chale to)** | **~3–7 din** — lekin verification me atak gaya to 2–3 hafte bhi lag sakte hain. **Koi pakki tareekh ka vaada nahi.** |

---

## 6. Blue tick (Official Business Account) — alag cheez hai

- Verification ≠ blue tick. Blue tick Meta deta hai, kharida nahi ja sakta (app walo ke liye Meta Verified subscription alag hai).
- Shartein: business verified ho, display name manzoor ho, two-step verification ON ho, number **kam se kam 30 din** se platform par ho, aur business Meta ki nazar me "notable" (jaana-maana) ho. Reject ho to 30 din baad dobara apply kar sakte hain.
- **RE OS ke liye:** Pehle activation + 30 din ka saaf istemal, phir blue tick ke liye apply karenge. Pehle din se tick ka vaada koi nahi kar sakta.

---

## 7. Activation ke baad RE OS me kya ON hoga

Abhi ye sab **simulator** me hai (screen par label ke saath — koi asal message nahi jaata). Meta manzoori ke baad ye asal ho jayega:

1. **60-second auto-reply:** Website enquiry aate hi customer ko WhatsApp par turant jawab.
2. **Drip follow-ups:** Day 0/2/5/10/15/21/30 par follow-up messages — customer jawab de to drip khud band (N2 auto-pause, pehle se bana hai).
3. **Visit reminders:** Visit se 24 ghante pehle aur 2 ghante pehle reminder; no-show par dobara bulane wali chain.
4. **Morning List ka WhatsApp send** (roz subah agent ko) — Phase 2 item hai, activation ke baad alag se jodenge.
5. **Connect screen** par "Meta pending" ki jagah asal number + status dikhega.

**Jo activation se nahi hoga:** Database (Supabase) connect alag step hai — founder Connect screen par Supabase URL + publishable (anon) key daalenge, phir Test Sync hoga. Secret/service key kabhi nahi daalni — screen khud mana kar deti hai. Schema file taiyaar hai: `supabase/schema.sql`.

---

## 8. UNVERIFIED list (jo abhi pakka nahi hai)

| Baat | Kyun UNVERIFIED | Pakka karne ka step |
|---|---|---|
| Number jodne ka exact time | Meta ne official time nahi diya | Activation ke din note karke update karein |
| Coexistence (purana number app + API dono par) milega ya nahi | Sirf Tech Provider route par milta hai | Provider/route chunne se pehle pakka karein |
| Provider (BSP) ke rates | Har provider ke alag, badalte rehte hain | Chunne se pehle official pricing page se usi din ke rates lein |
| RE OS ko WhatsApp se jodne ka build time | Meta approval ke baad ka kaam hai | Approval ke baad alag estimate diya jayega |
| Blue tick milega ya nahi | Meta ka faisla hai, "notable" shart hai | 30 din ke istemal ke baad apply karke dekhein |
| Mahine ka asal WhatsApp kharcha | Enquiry ki sankhya par nirbhar hai | Pehle mahine naap kar batayenge |

---

## Sources (4 December 2026 ko check kiye gaye)

- Meta for Developers — WhatsApp Business Platform pricing (updated 30 Sep 2026) + INR rate card effective 1 Oct 2026: Marketing ₹0.8631, Utility/Auth/Service ₹0.115, 1,000 free service messages/mahina/number. (Cross-check: Eldor AI, Conceev Digital, PingTalks, Vibidsoft — sab Nov 2026 me Meta ke pages se check karke likhe gaye.)
- Meta Business Help Center — Business Verification: faisla 14 business days tak; documents legal naam + address/phone dikhayein. (Cross-check: Fast2SMS, Superlane, Meapi, InstantDM — 1–25 Nov 2026.)
- Meta template review: faisla 24 ghante tak. (Cross-check: Twilio docs, Mailchimp, WatsBerry — Nov 2026.)
- Meta display name guidelines: 1–3 business days review; 30 din me 10 badlav. (Cross-check: Vonage, Waloops, ChakraHQ — Nov 2026.)
- Meta messaging limits: naya portfolio 250 customers/24h; verification ke baad 2,000. (Meta docs, Dec 2026.)
- Number migration warning: API par gaya number WhatsApp Business app par nahi chalta. (Cross-check: RC Studio Coexistence guide, ORVL, ConnectWABA — Nov 2026.)
- RE OS ki asal sthiti: `BUILD_REPORT.md` (Honest Pending) + `website/src/pages/connect.astro` — 4 Dec 2026.

*Meta ke niyam aur rates badalte rehte hain. Activation shuru karne se pehle Meta ke official pages par rates aur niyam ek baar dobara check karein.*
