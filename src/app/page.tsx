import Link from "next/link";
import { hourlyRate, formatMoney, hostingMonthlyCents, hostingYearlyCents } from "@/lib/pricing";

const STEPS = [
  {
    n: 1,
    title: "Tell us what you need",
    body: "Fill out a short brief: your business, the pages you want, and the vibe. Takes a couple of minutes.",
  },
  {
    n: 2,
    title: "We build it with AI + a human touch",
    body: "Our AI generates a first draft instantly. Then a real person refines it and chats with you about changes.",
  },
  {
    n: 3,
    title: "Preview & request changes",
    body: "See your live website right in your dashboard. Tell us what to tweak — as many rounds as you like.",
  },
  {
    n: 4,
    title: "Pay only if you love it",
    body: "We quote a fair price based on the work involved. Love it? Pay and download. Not for you? Walk away free.",
  },
  {
    n: 5,
    title: "Launch (we can host it)",
    body: "Get an AI-written setup guide, or let us host it on your own subdomain with one click. Cancel anytime.",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-600 to-brand-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-24 text-center">
          <span className="inline-block rounded-full bg-white/15 px-4 py-1 text-sm font-medium mb-6">
            AI-built · Human-perfected · Pay only if you love it
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-3xl mx-auto">
            Your website, done for you.
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-brand-50/90 max-w-2xl mx-auto">
            Tell us what you need. We generate it with AI, perfect it by hand, and you only pay when
            you&apos;re happy. Optional one-click hosting on your own subdomain.
          </p>
          <div className="mt-10 flex flex-wrap gap-4 justify-center">
            <Link
              href="/request"
              className="rounded-full bg-white px-8 py-3 font-semibold text-brand-700 hover:bg-brand-50"
            >
              Start my website — free to try
            </Link>
            <Link
              href="/#how"
              className="rounded-full border border-white/40 px-8 py-3 font-semibold text-white hover:bg-white/10"
            >
              See how it works
            </Link>
          </div>
          <p className="mt-4 text-sm text-brand-100/80">No payment until you approve the result.</p>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-3xl font-bold text-center">How it works</h2>
        <p className="text-center text-slate-600 mt-3">Five simple steps from idea to live website.</p>
        <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="h-10 w-10 rounded-full bg-brand-100 text-brand-700 font-bold flex items-center justify-center">
                {s.n}
              </div>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-slate-600 text-sm leading-relaxed">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-white border-y border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="text-3xl font-bold text-center">Simple, fair pricing</h2>
          <p className="text-center text-slate-600 mt-3">
            You see the price before you pay. No surprises, no obligation.
          </p>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 p-8">
              <h3 className="text-lg font-semibold">One-time build</h3>
              <p className="mt-2 text-3xl font-bold">
                from {formatMoney(hourlyRate() * 100)}
                <span className="text-base font-normal text-slate-500"> / hr of work</span>
              </p>
              <p className="mt-3 text-sm text-slate-600">
                Priced on time spent and complexity. You approve the quote before paying — and only
                pay if you want the finished site.
              </p>
            </div>
            <div className="rounded-2xl border-2 border-brand-500 p-8 relative">
              <span className="absolute -top-3 left-8 rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white">
                Most popular
              </span>
              <h3 className="text-lg font-semibold">Hosting — Monthly</h3>
              <p className="mt-2 text-3xl font-bold">
                {formatMoney(hostingMonthlyCents())}
                <span className="text-base font-normal text-slate-500"> / mo</span>
              </p>
              <p className="mt-3 text-sm text-slate-600">
                We host your site on your own subdomain. SSL, uptime, and updates handled. Cancel
                anytime.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-8">
              <h3 className="text-lg font-semibold">Hosting — Yearly</h3>
              <p className="mt-2 text-3xl font-bold">
                {formatMoney(hostingYearlyCents())}
                <span className="text-base font-normal text-slate-500"> / yr</span>
              </p>
              <p className="mt-3 text-sm text-slate-600">
                Pay for the year and get <strong>2 months free</strong> versus monthly. Same managed
                hosting, less hassle.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h2 className="text-3xl font-bold">Ready to see your website?</h2>
        <p className="mt-3 text-slate-600">It&apos;s free to start. You&apos;ll have a draft to look at fast.</p>
        <Link
          href="/request"
          className="mt-8 inline-block rounded-full bg-brand-600 px-8 py-3 font-semibold text-white hover:bg-brand-700"
        >
          Start my website
        </Link>
      </section>
    </div>
  );
}
