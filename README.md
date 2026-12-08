# EZWebsite

**AI-built, human-perfected websites on demand — pay only if you love it.**

A customer describes the website they want. EZWebsite generates a first draft with AI, the team
refines it by hand and chats with the customer, and the customer previews the result live. When
they're happy, the team sets a price based on effort; the customer pays (and gets the site + an
AI-written setup tutorial) or declines and walks away free. Optionally, the site is auto-hosted on a
subdomain via a monthly or yearly subscription.

This repo is a working full-stack implementation of that business.

---

## Tech stack

| Layer        | Choice                                            |
| ------------ | ------------------------------------------------- |
| Framework    | Next.js 15 (App Router, React 19, TypeScript)     |
| Styling      | Tailwind CSS                                       |
| Database     | Prisma ORM + SQLite (swap `DATABASE_URL` for Postgres in prod) |
| Auth         | Cookie sessions (signed HMAC), bcrypt passwords   |
| AI           | Pluggable: **Claude**, **OpenRouter** (free models), or a free **stub** |

No external services are required to run it locally.

## Key features

- Public brief → instant AI draft → human refinement → live preview → chat
- Quote on approval; **pay only if you love it** (or decline, free)
- AI-written setup tutorial + downloadable `index.html` on payment
- Optional managed hosting on a subdomain (monthly / yearly ≈ 10 months)
- **Post-purchase change requests** — a delivered site can get new changes quoted and billed as a
  separate fee (its own mini quote→pay cycle)
- **Version archive** — every change snapshots the current site (capped, oldest pruned) and any
  saved version can be **restored**
- **Switchable AI provider** — test for free on OpenRouter models, or run Claude live

---

## Quick start

```bash
npm install
cp .env.example .env        # defaults work out of the box
npm run setup               # creates the SQLite DB + seeds demo data
npm run dev                 # http://localhost:3000
```

`npm run setup` runs `prisma db push` and the seed. Re-run `npm run db:seed` any time to top up demo data.

### Demo logins

| Role     | Email                  | Password       |
| -------- | ---------------------- | -------------- |
| Team     | `team@ezwebsite.app`   | `admin1234`    |
| Customer | `sam@acme.coffee`      | `customer1234` |

---

## Try the full flow

1. **As a visitor** — open `/`, click **Start a website**, fill the brief (it creates your account).
2. **As the team** — log in as the admin, open the new project in `/admin`, click **Generate first
   draft**, tweak the HTML, log hours + difficulty, then **Send quote to customer**.
3. **As the customer** — log back in, open the project in `/portal`, preview the site, chat for
   changes, then **Pay** (choose hosting + monthly/yearly) or **decline**.
4. On payment you get the **AI setup tutorial**, a **download** of `index.html`, and — if you chose
   hosting — a live subdomain.

---

## AI generation: choosing a provider

Set `AI_PROVIDER` in `.env` to `auto` (default), `anthropic`, `openrouter`, or `stub`.

| Provider     | Setup                                                                 | Cost            |
| ------------ | --------------------------------------------------------------------- | --------------- |
| `stub`       | nothing — realistic mock site + tutorial                              | free, offline   |
| `openrouter` | `OPENROUTER_API_KEY` + `OPENROUTER_MODEL` (use a `:free` model id)     | free models avail. |
| `anthropic`  | `ANTHROPIC_API_KEY` + `ANTHROPIC_MODEL`                               | paid (best quality) |

`auto` picks Anthropic if its key is set, else OpenRouter, else stub. For **free testing**, grab a key
at [openrouter.ai/keys](https://openrouter.ai/keys), set `AI_PROVIDER="openrouter"`, and pick any model
from [openrouter.ai/models?max_price=0](https://openrouter.ai/models?max_price=0) (e.g.
`meta-llama/llama-3.3-70b-instruct:free`). Prompts and the provider dispatch live in
[src/lib/ai.ts](src/lib/ai.ts). The admin project page shows which provider is active.

> Smaller free models sometimes wrap output in code fences or add chatter — `extractHtml()` cleans
> that up, and a failed generation won't strand the project (it reverts and logs the error).

## Post-purchase changes & the archive

A **delivered** project shows a *Request changes* panel to the customer. Submitting it:

1. snapshots the current site into the **archive** (capped by `ARCHIVE_MAX_PER_PROJECT`, default 10);
2. opens a change-request round and moves the project back to the team;
3. the team edits + sets a **separate quote**; the customer pays (changes apply) or declines (the
   delivered site is untouched).

Any archived version can be **restored** with one click (the current site is snapshotted first, so
nothing is lost). See `ProjectRevision` / `WebsiteArchive` in [prisma/schema.prisma](prisma/schema.prisma).

---

## How the code is organized

```
prisma/schema.prisma        Data model (users, projects, messages, hosting, events)
prisma/seed.ts              Demo accounts + projects
src/lib/
  db.ts                     Prisma client singleton
  auth.ts                   Sessions, password hashing, role guards
  ai.ts                     Claude generation + free stub fallback
  pricing.ts                Build-price + hosting-price math
  hosting.ts                Subdomain reservation
  markdown.ts               Tiny markdown renderer for tutorials
  actions/                  Server actions (auth + the whole project workflow)
src/app/
  page.tsx                  Marketing landing page
  request/                  Public brief submission funnel
  login/                    Auth
  portal/                   Customer dashboard (preview, chat, pay, hosting, tutorial)
  admin/                    Team dashboard (generate, edit, price, chat)
  api/preview/[id]/         Serves the generated HTML (iframe + public hosted site)
  api/download/[id]/        Downloads index.html after payment
  legal/                    Terms + privacy
src/components/             Shared UI (Chat, PreviewFrame, PayPanel, AdminEditor, …)
docs/                       Business plan, pricing model, operations playbook
```

## Project lifecycle (status flow)

```
SUBMITTED → GENERATING → IN_REVIEW → PRICED → PAID → DELIVERED
                              │                  └─ hosting: NONE | ACTIVE
                              └────────────→ DECLINED

DELIVERED ──"request changes"──▶ IN_REVIEW → PRICED → DELIVERED   (a paid ProjectRevision round)
```

---

## Production notes

This is a complete, runnable MVP. Before going live you'd want to:

- **Payments:** replace the simulated `payAndDeliver` action with a real Stripe Checkout + webhooks
  (one-time charge for the build, a Subscription for hosting). See [docs/OPERATIONS.md](docs/OPERATIONS.md).
- **Hosting provisioning:** `reserveSubdomain` reserves a name in the DB; wire it to real DNS + a
  reverse proxy / static host to actually serve customer subdomains.
- **Database:** point `DATABASE_URL` at Postgres and change the Prisma `provider` to `postgresql`.
- **Email:** add transactional email for quote-ready / paid / renewal notifications.
- **Secrets:** set a strong `SESSION_SECRET`.

See [docs/](docs/) for the business model, pricing rationale, and operating procedures.
