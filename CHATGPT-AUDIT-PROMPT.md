# CHATGPT AUDIT PROMPT — paste this into ChatGPT with this folder

You are auditing a real-estate software product called RE OS (Real Estate Operating System), built for Pink Wall Group, Jaipur, India. The live site is https://re-os-pilot.vercel.app (you may not be able to open it — this repository contains labelled screenshots of every screen (in `screenshots/`, stored as `.svg` files with the original PNG embedded — open them as images), the full source code (in the `code/` folder, as real files), and all project documents (in `docs/`); treat them as your eyes).

IMPORTANT CONTEXT:
- Screenshots labelled ZERO show honest empty states (no data yet). Screenshots labelled SEEDED-TESTDATA show test data in a test browser only — it is NOT real client data; judge the design/logic, not the numbers.
- The product deliberately shows "Price on Request" (no invented prices), "Setup pending" for unconnected integrations, and no fake statistics. Honesty is a feature — flag any place where the product might mislead.
- Panels currently have no staff login (Phase B later) — known limit, already disclosed.

PLEASE AUDIT AND REPORT IN THIS STRUCTURE:

1. **Design & Visual Quality** — Does it look premium/big-company or generic/AI-made? Brand consistency (Pink Wall pink/cream/black, Playfair+Jost)? Spacing, hierarchy, typography, photo treatment? Compare phone (393px) vs laptop (1440px) screenshots. List every visual defect with screenshot filename.
2. **UX & Flows** — Customer journey (browse → enquiry → visit), agent journey (Morning List → call → stage move), owner journey (money-control → report). Where would a first-time user get stuck? Is every element clickable to its detail? Any dead ends?
3. **Logic & Money Maths** — Check the algorithms in 00-MASTER-DETAILS.md §2 and docs/research-social-campaigns.md: lead scoring, follow-up schedule, CPL/cost-per-visit/cost-per-booking, burn rate, ROI labelling rules, EMI formula. Any wrong maths, missing metric, or misleading number?
4. **Features — Missing or Weak** — What would a top real-estate CRM (Follow Up Boss, LeadSquared, Sell.do) have that this lacks? Rank by value for a Jaipur developer/agent. What is built but weak?
5. **Honesty & Compliance** — RERA presentation, price handling, render labelling, DPDP consent, WhatsApp official-API-only rule. Any legal/compliance risk?
6. **Code Quality** (from the `code/` folder) — Structure, security (XSS, secret handling, RLS design in schema.sql), performance risks, maintainability. Top 5 code issues with file references.
7. **Mistakes List** — Every mistake, inconsistency, or risk you can find, severity-rated (Critical/High/Medium/Low), each with: where (file/screenshot), why it matters, how to fix.
8. **Verdict** — Would a real-estate client pay for this? What are the top 5 fixes before showing it to the client? What is genuinely good and should not change?

Be specific and evidence-based. Do not invent facts about the product — if something is not in the folder, say "not visible in pack". Give your report in simple, clear language (the founder is non-technical), with technical detail in brackets where needed.
