"use client";

import { useActionState, useState } from "react";
import { payAndDeliver, declineProject, type ActionState } from "@/lib/actions/projects";
import { SubmitButton } from "@/components/SubmitButton";

export function PayPanel({
  projectId,
  priceLabel,
  priceNote,
  monthlyLabel,
  yearlyLabel,
  showHosting = true,
  heading = "Your quote is ready",
  blurb = "One-time payment for your finished website plus an AI-written setup tutorial. Pay only if you want it — there's no obligation.",
}: {
  projectId: string;
  priceLabel: string;
  priceNote: string;
  monthlyLabel: string;
  yearlyLabel: string;
  showHosting?: boolean;
  heading?: string;
  blurb?: string;
}) {
  const [state, action] = useActionState<ActionState, FormData>(payAndDeliver, undefined);
  const [hosting, setHosting] = useState(showHosting);
  const [plan, setPlan] = useState<"MONTHLY" | "YEARLY">("YEARLY");

  return (
    <div className="rounded-2xl border-2 border-brand-500 bg-white p-6">
      <h2 className="text-lg font-semibold">{heading}</h2>
      <p className="mt-1 text-3xl font-bold text-brand-700">{priceLabel}</p>
      {priceNote && <p className="mt-1 text-sm text-slate-600">{priceNote}</p>}
      <p className="mt-2 text-sm text-slate-500">{blurb}</p>

      {state?.error && (
        <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.error}</p>
      )}

      <form action={action} className="mt-5 space-y-4">
        <input type="hidden" name="projectId" value={projectId} />

        {showHosting && (
          <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-4 cursor-pointer">
            <input
              type="checkbox"
              name="hosting"
              checked={hosting}
              onChange={(e) => setHosting(e.target.checked)}
              className="mt-1"
            />
            <span>
              <span className="font-medium">Also host my site with EZWebsite</span>
              <span className="block text-sm text-slate-500">
                We put your site live on your own subdomain automatically — SSL & uptime handled.
              </span>
            </span>
          </label>
        )}

        {showHosting && hosting && (
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPlan("MONTHLY")}
              className={`rounded-xl border p-3 text-left text-sm ${
                plan === "MONTHLY" ? "border-brand-500 ring-1 ring-brand-500" : "border-slate-200"
              }`}
            >
              <span className="font-semibold">Monthly</span>
              <span className="block text-slate-500">{monthlyLabel}/mo</span>
            </button>
            <button
              type="button"
              onClick={() => setPlan("YEARLY")}
              className={`rounded-xl border p-3 text-left text-sm ${
                plan === "YEARLY" ? "border-brand-500 ring-1 ring-brand-500" : "border-slate-200"
              }`}
            >
              <span className="font-semibold">Yearly</span>
              <span className="block text-slate-500">{yearlyLabel}/yr · 2 months free</span>
            </button>
          </div>
        )}
        <input type="hidden" name="plan" value={plan} />

        <SubmitButton
          pendingText="Processing payment…"
          className="w-full rounded-lg bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          Pay {priceLabel} & get my website
        </SubmitButton>
        <p className="text-center text-xs text-slate-400">
          Demo build: payment is simulated — no card is charged.
        </p>
      </form>

      <form
        action={async () => {
          await declineProject(projectId);
        }}
        className="mt-3 text-center"
      >
        <button className="text-sm text-slate-500 hover:text-rose-600">
          No thanks, I&apos;ll pass
        </button>
      </form>
    </div>
  );
}
