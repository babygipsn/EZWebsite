# EZWebsite — Business Plan

## 1. The idea in one sentence

EZWebsite turns a short brief into a finished website using AI plus a human touch, and the customer
**only pays if they like the result** — with optional one-click managed hosting as recurring revenue.

## 2. The problem

Small businesses and individuals need a website but face bad options:

- **DIY builders (Wix, Squarespace):** cheap but time-consuming and frustrating; the result often
  looks generic and takes hours to get right.
- **Freelancers/agencies:** great results but expensive, slow to quote, and risky (you pay up front,
  hope for the best).
- **Pure AI generators:** instant but unpolished, and you're on your own to fix and host them.

People want a *done-for-you* website without the agency price tag or the risk of paying before they
see what they're getting.

## 3. The solution

A guided service that combines speed and trust:

1. Customer fills a short brief (2 minutes).
2. AI produces a first draft instantly.
3. A human refines it and chats with the customer in a shared workspace.
4. The customer sees a live preview and requests changes.
5. We quote a fair price based on the actual effort. **The customer pays only if they want it.**
6. On payment: they get the files + an AI-written setup tutorial, and can opt into managed hosting.

The "pay only if you love it" model removes the customer's risk and is our core differentiator.

## 4. Target customers

- Local service businesses (cafes, salons, trades, studios, clinics).
- Solo professionals and freelancers (coaches, photographers, consultants).
- Small nonprofits and community groups.
- Event/landing pages (weddings, launches, portfolios).

These segments value a polished result, lack time/skill to DIY, and are price-sensitive enough that
"no payment until you approve" is highly persuasive.

## 5. Revenue model

Two streams:

| Stream                | Type        | Notes                                                        |
| --------------------- | ----------- | ------------------------------------------------------------ |
| **One-time build fee** | Transactional | Priced on time + complexity. Paid only on approval.         |
| **Managed hosting**    | Recurring    | Monthly or yearly subscription per hosted site.             |

Yearly hosting is billed at ~10 months of the monthly price (2 months free), which boosts cash flow
and retention. See [PRICING.md](PRICING.md) for the math.

### Why this mix works

- The build fee covers labor and makes each project profitable on its own.
- Hosting creates predictable MRR that compounds as the customer base grows.
- AI keeps the cost-to-deliver low, widening margins on both streams.

## 6. Unit economics (illustrative)

Assume an average build of **4 hours at $60/hr × 1.0 difficulty = ~$240**.

- AI generation cost per project: a few cents to a couple of dollars (stub mode is free in dev).
- Human refinement: the main cost; the AI draft cuts it roughly in half versus from-scratch.
- A customer who also takes **yearly hosting ($120/yr)** adds high-margin recurring revenue
  (hosting infra for a static site is cents/month).

Target: build fee covers acquisition + labor; hosting is where lifetime value accrues.

## 7. Competitive advantages

- **Risk reversal:** no payment until approval — almost nobody else offers this.
- **Speed:** AI draft in seconds means we engage the customer while intent is high.
- **Margin:** AI does the heavy lifting; humans polish, so we undercut agencies and still profit.
- **Built-in upsell:** hosting is one click at the moment of delight (just after approval).
- **Owned workflow:** the whole funnel (brief → preview → chat → pay → host) lives in one product,
  so we control the experience and the data.

## 8. Risks & mitigations

| Risk                                              | Mitigation                                                            |
| ------------------------------------------------- | -------------------------------------------------------------------- |
| People preview, then rebuild it themselves        | Deliver only on payment; drafts are watermarked/limited; the value is the *finished* site + tutorial + hosting. |
| Underpricing complex jobs                         | Effort-based pricing with a difficulty multiplier and a human override before quoting. |
| AI output quality varies                          | Human refinement is mandatory; AI is a starting point, not the product. |
| Hosting support burden                            | Keep sites static and self-contained; automate provisioning and renewals. |
| Chargebacks / non-payment                         | Payment is required before files unlock; nothing is delivered on decline. |

## 9. Go-to-market

1. **Niche down first** — pick one vertical (e.g. cafes) and template the brief + style presets.
2. **Local outreach** — show a business a *free* AI draft of their site; convert on the spot.
3. **Referral loop** — happy customers on hosting refer others; offer a free hosting month per referral.
4. **Content/SEO** — "free website draft" landing pages per niche.

## 10. Roadmap

- **MVP (this repo):** brief → AI draft → human edit → chat → quote → pay/decline → tutorial → hosting.
- **Phase 2:** real Stripe payments + subscriptions; transactional email; multi-page editor.
- **Phase 3:** real subdomain provisioning + custom domains; template library; team seats.
- **Phase 4:** customer self-serve edits, analytics, e-commerce add-ons.

See [OPERATIONS.md](OPERATIONS.md) for how to run day-to-day and what to wire up for production.
