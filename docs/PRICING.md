# EZWebsite — Pricing Model

Pricing has two parts: a **one-time build fee** and an optional **recurring hosting subscription**.
All numbers below are configurable via environment variables (see `.env.example`) and the team can
always override the suggested build price before sending the quote.

## 1. One-time build fee

The suggested price is computed from the effort logged by the team:

```
suggested_price = max( hours_spent × hourly_rate × difficulty_multiplier , floor )
```

- `hourly_rate` — `PRICE_HOURLY_RATE` (default **$60/hr**).
- `floor` — a minimum so trivial builds still cover overhead (default **$99**).
- `difficulty_multiplier` — a 1–5 band the team sets per project:

| Difficulty | Multiplier | Typical job                                  |
| ---------- | ---------- | -------------------------------------------- |
| 1          | 0.90       | One-page site, minimal customization         |
| 2          | 1.00       | Standard small-business site                 |
| 3          | 1.25       | Multi-section site, custom styling           |
| 4          | 1.60       | Heavy customization, integrations, lots of copy |
| 5          | 2.00       | Complex, bespoke, high-touch                  |

### Worked examples

| Hours | Difficulty | Multiplier | Suggested price |
| ----- | ---------- | ---------- | --------------- |
| 2     | 1          | 0.90       | $108            |
| 4     | 2          | 1.00       | $240            |
| 6     | 3          | 1.25       | $450            |
| 8     | 4          | 1.60       | $768            |
| 10    | 5          | 2.00       | $1,200          |

The team sees this suggestion in the admin editor and can adjust the final quote up or down with a
note to the customer (e.g. "includes 3 revision rounds and a contact form").

> Implementation: [`src/lib/pricing.ts`](../src/lib/pricing.ts) → `suggestBuildPriceCents()`.

## 2. Hosting subscription

Optional managed hosting on a subdomain we provide (`<name>.ezwebsite.app`).

| Plan    | Env var                 | Default | Effective rate          |
| ------- | ----------------------- | ------- | ----------------------- |
| Monthly | `HOSTING_MONTHLY_PRICE` | $12/mo  | $144/yr if paid monthly |
| Yearly  | `HOSTING_YEARLY_PRICE`  | $120/yr | = **10 months** → 2 months free |

If `HOSTING_YEARLY_PRICE` is unset, yearly is automatically computed as `monthly × 10`.

### Why ~10 months for yearly

- It's a clear, honest discount ("2 months free") that's easy to market.
- Annual prepayment improves cash flow and dramatically reduces churn.
- Static-site hosting costs us very little per month, so the discount stays profitable.

> Implementation: `hostingMonthlyCents()`, `hostingYearlyCents()`, `hostingPriceCents()`.

## 3. Change-request fees (post-delivery)

After a site is delivered, the customer can request changes. Each change request is its own paid
round, priced with the **same effort × rate × difficulty** formula as a build. The team logs the
hours for the change, sets a separate quote, and the customer approves or declines it — declining
leaves the already-delivered site untouched. This turns ongoing tweaks into recurring transactional
revenue without giving away unbounded free work.

## 4. When the customer pays

At the moment of approval the customer chooses:

1. **Build only** — pay the one-time fee, download the site, follow the AI tutorial, self-host.
2. **Build + hosting** — pay the one-time fee and start a monthly/yearly subscription; we provision
   the subdomain automatically and the site goes live.

Declining the quote costs nothing and unlocks nothing.

## 4. Tuning the model

Adjust these as you learn your market:

- Raise `PRICE_HOURLY_RATE` as your portfolio and demand grow.
- Use difficulty bands consistently so quotes feel fair and predictable.
- Consider niche flat-rate packages (e.g. "Cafe Starter — $299") layered on top of the effort model
  for marketing simplicity.
