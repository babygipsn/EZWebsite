# EZWebsite — Operations Playbook

How to run EZWebsite day to day, and what to wire up before going live.

## 1. The standard project flow (team side)

Each project moves through these statuses (visible on both dashboards):

```
SUBMITTED → GENERATING → IN_REVIEW → PRICED → PAID → DELIVERED
                                        └────────────→ DECLINED
```

**Per request, the team:**

1. **Pick up the request** (`SUBMITTED`) from the admin dashboard (`/admin`). New requests sort to
   the top.
2. **Generate the first draft** — click *Generate first draft*. AI produces a self-contained HTML
   site from the brief (`GENERATING` → `IN_REVIEW`).
3. **Refine by hand** — edit the HTML in the admin editor. Use the chat to ask the customer
   questions and confirm direction.
4. **Log effort** — set *hours spent* and *difficulty* as you work. These drive the price suggestion.
5. **Send the quote** — review the suggested price, adjust if needed, add a note, *Send quote to
   customer* (`PRICED`).
6. **Customer decides** — they pay (`PAID` → `DELIVERED`) or decline (`DECLINED`).
7. **On payment** — the AI tutorial is generated automatically; if the customer chose hosting, a
   subdomain is reserved and the subscription starts.

### Handling post-delivery change requests

When a delivered customer requests changes, the project returns to your dashboard with an **open
change request** banner describing what they want. Treat it like a mini build:

1. The customer's current site is auto-archived (you can restore it any time from the Version
   archive panel).
2. Make the edits, log the change hours/difficulty, and **send a separate quote** for the change.
3. The customer pays (changes apply, tutorial refreshes, hosting/subdomain unchanged) or declines
   (their existing site stays exactly as it was).

The archive keeps the newest `ARCHIVE_MAX_PER_PROJECT` versions (default 10); the oldest is pruned
when full. Anyone with access can restore an older version — the current site is snapshotted first.

### Choosing an AI provider

The active provider is shown on each admin project page. For free testing, set `AI_PROVIDER=openrouter`
with a `:free` model; for production quality, use `AI_PROVIDER=anthropic`. `stub` needs no key at all.

### Response-time targets (suggested SLAs)

| Step                        | Target            |
| --------------------------- | ----------------- |
| First draft after request   | within 1 business day |
| Reply to a customer message | within 1 business day |
| Revision turnaround         | 1–2 business days |

## 2. Pricing discipline

- Always set difficulty honestly — it keeps quotes consistent across the team.
- Use the *note to customer* to spell out what's included (revision rounds, contact form, etc.).
- For repeat scope creep, re-quote rather than absorbing the work; communicate before billing.

See [PRICING.md](PRICING.md).

## 3. Hosting operations

- On payment with hosting selected, `reserveSubdomain()` picks a free `<name>.ezwebsite.app`.
- The subscription is created `ACTIVE` with a `renewsAt` date (1 month or 1 year out).
- **Renewals & cancellation:** customers can cancel anytime (stops future charges; site goes offline
  at period end). In this MVP renewal billing is not yet automated — see "Going to production".

## 4. Going to production — what to wire up

This repo is a complete, runnable MVP with simulated payments and DB-level subdomain reservation.
Before charging real customers, implement:

### a) Payments (Stripe)

- Replace the simulated success in `payAndDeliver` ([`src/lib/actions/projects.ts`](../src/lib/actions/projects.ts)) with:
  - **Stripe Checkout** (mode `payment`) for the one-time build fee.
  - **Stripe Subscription** (mode `subscription`) for hosting (monthly/yearly Prices).
- Only mark the project `PAID` / hosting `ACTIVE` from the **webhook** (`checkout.session.completed`,
  `invoice.paid`), never from the client.
- Handle `invoice.payment_failed` → set hosting `PAST_DUE`; `customer.subscription.deleted` →
  `CANCELED`.

### b) Real subdomain hosting

- After `reserveSubdomain`, create the DNS record and a route in your edge/proxy (or push the static
  HTML to an object store / static host) so `<name>.ezwebsite.app` actually serves the site.
- Add custom-domain support (CNAME instructions + automated TLS).

### c) Email notifications

- Quote ready, payment received, hosting live, renewal upcoming, payment failed.

### d) Hardening

- Set a strong `SESSION_SECRET`.
- Move from SQLite to Postgres (`DATABASE_URL` + Prisma `provider = "postgresql"`).
- Add rate limiting on the public request form and auth endpoints.
- Add a "reopen" path for declined projects (the portal already hints at messaging us).

## 5. Admin accounts

Admins are users with `role = ADMIN`. Seed creates `team@ezwebsite.app`. To promote a user manually:

```bash
npx prisma studio   # open the User table and set role = ADMIN
```

In production, add an invite flow for team members rather than editing the DB by hand.

## 6. Support & quality bar

- Every site ships only after a human has reviewed it — AI output is never sent unedited.
- Keep delivered sites **self-contained** (inline CSS/JS, no external calls) so they're trivial to
  host, download, and hand over.
- Save reusable patterns as templates/presets per niche to speed up future builds.
