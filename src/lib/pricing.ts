// Pricing logic for one-time builds and recurring hosting.
// One-time price = hours * hourly_rate * difficulty_multiplier.
// The team always reviews/overrides the suggested number before sending it.

export function hourlyRate(): number {
  return Number(process.env.PRICE_HOURLY_RATE || 60);
}

// Difficulty band (1..5) -> multiplier. Easy work bills near rate; hard, custom work bills more.
export function difficultyMultiplier(difficulty: number): number {
  const map: Record<number, number> = {
    1: 0.9,
    2: 1.0,
    3: 1.25,
    4: 1.6,
    5: 2.0,
  };
  return map[Math.min(5, Math.max(1, Math.round(difficulty)))] ?? 1.0;
}

// Returns suggested one-time build price in cents.
export function suggestBuildPriceCents(hoursSpent: number, difficulty: number): number {
  const base = Math.max(0, hoursSpent) * hourlyRate() * difficultyMultiplier(difficulty);
  // Minimum floor so trivial builds still cover overhead.
  const floored = Math.max(base, 99);
  return Math.round(floored * 100);
}

export function hostingMonthlyCents(): number {
  return Math.round(Number(process.env.HOSTING_MONTHLY_PRICE || 12) * 100);
}

// Yearly is billed at ~10 months of the monthly price (2 months free).
export function hostingYearlyCents(): number {
  const explicit = process.env.HOSTING_YEARLY_PRICE;
  if (explicit) return Math.round(Number(explicit) * 100);
  return hostingMonthlyCents() * 10;
}

export function hostingPriceCents(plan: "MONTHLY" | "YEARLY"): number {
  return plan === "YEARLY" ? hostingYearlyCents() : hostingMonthlyCents();
}

export function formatMoney(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}
