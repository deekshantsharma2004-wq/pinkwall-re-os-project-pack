# Domain Guide — RE OS Pilot (Pink Wall Group)

**Date:** 4 December 2026 · **Abhi ka link:** https://re-os-pilot.vercel.app (Vercel ka free subdomain)
**Is guide ka matlab:** Apna khud ka domain (jaise `pinkwallgroup.com`) kaise lein aur RE OS website se kaise jodein — taaki customer ko professional link mile.

> **Pehle ye samjhein:** Domain = website ka pata (naam). Vercel = jahan website rehti hai. Domain kharidna aur Vercel se jodna do alag kaam hain. Domain lene ke baad bhi website Vercel par hi rahegi — kuch tootega nahi.

---

## 1. Domain kahan se lein — options aur andaaz kharcha

Neeche ke rates **3 December 2026 ko har registrar ki official price page se** liye gaye hain (Digital Pritam ki tulna report). Har rate par **18% GST alag** lagega. Rates badalte rehte hain — kharidne se pehle checkout page par asal rate dekhein. **Sabse zaroori baat: pehle saal ka sasta rate mat dekho, renewal (har saal ka) rate dekho — wahi har saal dena padega.**

| Registrar | .com pehla saal | .com renewal (har saal) | .in renewal | Payment |
|---|---|---|---|---|
| **Cloudflare Registrar** | Wholesale rate par (~$10.44 ≈ ₹992) | Wahi ~$10.44 (koi markup nahi) | ❌ .in nahi milta | Card (international) |
| **Porkbun** | $11.81 | $11.81 | $7.83 | Card (international) |
| **Hostinger India** | ₹1 (3 saal ke plan par) / ₹569 (1 saal promo) | ₹1,499 | ₹899 | UPI, card — rupee billing |
| **BigRock** | ₹749 (1 saal) | ₹1,479 | ₹899 | UPI, card — rupee billing |
| **GoDaddy India** | ₹1 (3 saal ke plan par) | ₹1,699 | ₹899 | UPI, card — rupee billing |
| **Namecheap** | $12.08 (sale) | $19.98 | $11.98 | Card (international) |

**Hamari salah:**
- **.com lena hai + card chalega → Cloudflare Registrar** (sabse sasta lambe samay me, har saal wahi rate). Dhyaan dein: Cloudflare par domain lene ke liye uske nameservers use karne padte hain, aur GST invoice nahi milta.
- **.in lena hai ya UPI se dena hai → Hostinger India ya BigRock** (rupee billing, UPI chalta hai, GST invoice milta hai).
- **.in ke liye e-KYC zaroori hai** (Dec 2025 se NIXI ka niyam) — PAN ya GST certificate taiyaar rakhein.
- Domain **client (Pink Wall Group) ke apne account** me lein — hum kabhi apne naam par client ka domain nahi lete. Kharidte time auto-renewal ON rakhein taaki domain kabhi expire na ho.

**UNVERIFIED:** Upar ke rates 3 Dec 2026 ke hain; kharidne wale din checkout par rate badal sakta hai. Verify-step: kharidne se pehle registrar ke checkout page par pehla saal + renewal dono rates screenshot karke confirm karein.

---

## 2. Vercel me domain jodne ke steps (exact)

**Kaun karega:** Vercel project hamare paas hai — domain jodna hum karenge. DNS records registrar ke panel me dalne hain — uske liye client ke registrar account ka access chahiye hoga (client khud login karega, hum guide karenge; password hum kabhi nahi lete).

### Step 1 — Vercel me domain add karein (hum karenge)
1. Vercel dashboard → project **`re-os-pilot`** → **Settings → Domains** → **Add Existing**
2. Domain likhein (jaise `pinkwallgroup.com`). Vercel `www` wala version bhi add karne ko kahega — **dono add karein**.
3. Vercel screen par exact DNS records dikhayega — **wahi values copy karni hain** (har project ki values alag ho sakti hain; purani guide se copy na karein).

### Step 2 — Registrar ke DNS panel me records dalen

| Type | Name | Value | Kiske liye |
|---|---|---|---|
| **A** | `@` (root domain) | Vercel screen par dikha IP — aam taur par `76.76.21.21` (naye projects me `216.198.79.1` bhi ho sakta hai — **screen wala hi dalen**) | Bina www wala pata (`pinkwallgroup.com`) |
| **CNAME** | `www` | Vercel screen par dikha target — jaise `d1d4fc829fe7bc7c.vercel-dns-017.com` (har project ka alag hota hai) | www wala pata (`www.pinkwallgroup.com`) |

- Agar registrar panel me pehle se `@` par koi purana **A ya AAAA record** hai to use **hata dein** — warna website kabhi idhar kabhi udhar jayegi. (Vercel external DNS par IPv6/AAAA support nahi karta.)
- Agar domain pehle kisi aur Vercel account me use hua hai, to Vercel ek **TXT record** (`_vercel` naam par) maangega — wo bhi screen par dikhega, waisa hi dalen.
- **www ko main (primary) rakhein** — Vercel ki salah hai (CNAME zyada bharosemand hota hai). Dusra wala apne aap main wale par redirect ho jayega.

### Step 3 — Wait + SSL (apne aap hoga)
- DNS badlav ko duniya bhar me failne me **kuch minute se 24 ghante** lag sakte hain (aam taur par 1 ghante ke andar ho jata hai).
- DNS judte hi Vercel **Let's Encrypt ka SSL certificate bilkul free** me khud laga deta hai aur har saal khud renew karta hai (expiry se 14–30 din pehle). **HTTPS ke liye kuch kharidna ya set karna nahi padta.** HTTP apne aap HTTPS par chala jayega.
- Vercel screen par domain ke saamne green tick / "Valid Configuration" dikhe to samjhein ho gaya.

Source: Vercel official docs — "Adding & Configuring a Custom Domain" (vercel.com/docs) + Vercel SSL docs, Nov 2026 me check kiye gaye.

---

## 3. Purana link (re-os-pilot.vercel.app) ka kya hoga?

- **Purana link band nahi hoga.** Vercel ka `re-os-pilot.vercel.app` pata hamesha chalta rehta hai — dono pate ek hi website dikhayenge.
- Iska matlab: agar purana link kisi ko bheja gaya hai, wo khulta rahega. Naya domain judne ke baad hum saari jagah (WhatsApp message, visiting card, Google profile) naya domain denge.
- Agar chaahein to baad me purane link ko naye domain par redirect bhi kar sakte hain — ye founder/client ka faisla hoga, abhi zaroorat nahi.

---

## 4. Email (jaise info@pinkwallgroup.com) — alag cheez hai

Domain lene se email apne aap nahi banta. Business email ke liye alag service leni padti hai. Do mashhoor options (rates **29 Oct 2026 ko official India pricing pages se** check kiye gaye; per user per month, saal ke plan par, GST alag):

| Service | Sabse sasta plan | Kya milta hai |
|---|---|---|
| **Zoho Mail** | **₹59/user/month** (Mail Lite, 5 GB; 10 GB wala ₹75) | Sirf email + calendar. Sabse sasta proper business email. Data India me rehta hai |
| **Google Workspace** | **₹270/user/month** (Business Starter, 30 GB) — chhoti team ke liye ₹99 wala Business Base plan bhi hai (max 20 users) | Gmail + Drive + Docs + Meet sab. Team pehle se Gmail use karti ho to sabse aasan |

- **Hamari salah:** Sirf email chahiye aur budget kam hai → **Zoho Mail (₹59)**. Team Gmail/Drive me rehti hai → **Google Workspace (₹270)**.
- Email set karne me domain par kuch aur DNS records (MX, SPF, DKIM) dalne padte hain — ye kaam hum karenge, client ko sirf account banana aur payment karna hoga.
- **RE OS ke liye abhi email zaroori nahi hai** — ye baad ka step hai. Pehle domain + website, phir email jab client chahe.

**UNVERIFIED:** Email ke rates Oct 2026 ke hain; lene se pehle official pricing page par dobara check karein. Verify-step: workspace.google.com / zoho.com/en-in par usi din ke rates dekhein.

---

## 5. Kul time ka andaaz

| Kaam | Time |
|---|---|
| Domain kharidna (registrar par account + payment) | 15–30 minute (andaaz) |
| Vercel me domain add + DNS records dalna | 15–30 minute (andaaz) |
| DNS failna (propagation) | Kuch minute se 24 ghante (aam taur par ~1 ghanta) |
| SSL certificate | DNS judte hi apne aap, kuch minute me |
| **Kul** | **Aam taur par usi din website naye domain par live.** Pakki tareekh ka vaada nahi — DNS kabhi-kabhi der karta hai |

---

## 6. UNVERIFIED list

| Baat | Kyun UNVERIFIED | Pakka karne ka step |
|---|---|---|
| Registrar ke exact rates | 3 Dec 2026 ke hain, badalte rehte hain | Kharidne se pehle checkout page par confirm karein |
| Email service ke rates | Oct 2026 ke hain | Lene se pehle official pricing page dekhein |
| DNS propagation ka time | Internet par nirbhar hai, pakka nahi hota | Records dalne ke baad Vercel screen par status dekhein |
| Kaunsa domain naam milega (available hai ya nahi) | Kharidne ke time hi pata chalta hai | Registrar par search karke dekhein — 2–3 naam taiyaar rakhein |

---

## Sources (4 December 2026 ko check kiye gaye)

- Vercel official docs: "Adding & Configuring a Custom Domain" (vercel.com/docs) — Settings → Domains → Add Existing; apex par A record, subdomain par CNAME; SSL Let's Encrypt se automatic. (Cross-check: ssl.sh Vercel SSL guide, domain-sdk.dev — Nov 2026.)
- Domain prices: Digital Pritam registrar comparison — har registrar ki official price page 3 Dec 2026 ko padhi gayi; TechnicalAdda (20 Oct 2026). Cloudflare at-cost ~$10.44, Porkbun $11.81, Hostinger renewal ₹1,499, BigRock ₹1,479, GoDaddy ₹1,699, Namecheap renewal $19.98.
- .in e-KYC: NIXI niyam Dec 2025 se (GrabOn domain guide, June 2026 data).
- Email prices: DevOps TechLab / HostMinute — official India pages (workspace.google.com, zoho.com/en-in) 29 Oct 2026 ko check: Zoho Mail Lite ₹59, Google Workspace Starter ₹270, Base ₹99.
- RE OS ki asal sthiti: `BUILD_REPORT.md` — live URL https://re-os-pilot.vercel.app, Vercel project `re-os-pilot`.

*Rates aur niyam badalte rehte hain. Kharidne/jodne se pehle official pages par ek baar dobara check karein.*
