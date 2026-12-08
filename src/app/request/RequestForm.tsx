"use client";

import { useActionState } from "react";
import { submitRequest, type ActionState } from "@/lib/actions/projects";
import { SubmitButton } from "@/components/SubmitButton";

const field = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-brand-500 focus:outline-none";

export function RequestForm({ loggedIn, userName }: { loggedIn: boolean; userName?: string }) {
  const [state, action] = useActionState<ActionState, FormData>(submitRequest, undefined);
  return (
    <form action={action} className="space-y-5">
      {state?.error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.error}</p>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700">Business / project name *</label>
        <input name="businessName" required className={field} placeholder="Acme Coffee Roasters" />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Industry</label>
        <input name="industry" className={field} placeholder="Cafe / food & drink" />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">What should the website achieve? *</label>
        <textarea
          name="goal"
          required
          rows={3}
          className={field}
          placeholder="Show our menu, location and hours, and let people book a table."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Pages / sections you want *</label>
        <input name="pages" required className={field} placeholder="Home, Menu, About, Gallery, Contact" />
        <p className="mt-1 text-xs text-slate-500">Comma-separated.</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Style & vibe</label>
        <textarea
          name="styleNotes"
          rows={2}
          className={field}
          placeholder="Warm and cozy, earth tones, lots of photos. Like the look of stumptown.com."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Contact info to show on the site</label>
        <input name="contactInfo" className={field} placeholder="hello@acme.coffee · (555) 123-4567 · 12 Bean St" />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Anything else?</label>
        <textarea name="extraNotes" rows={2} className={field} placeholder="We have a logo we can send you." />
      </div>

      {loggedIn ? (
        <p className="text-sm text-slate-500">Submitting as {userName}.</p>
      ) : (
        <fieldset className="rounded-xl border border-slate-200 p-4 space-y-4">
          <legend className="px-2 text-sm font-semibold text-slate-700">Create your account</legend>
          <p className="text-xs text-slate-500">
            We&apos;ll set up a free account so you can preview your site and chat with us.
          </p>
          <div>
            <label className="block text-sm font-medium text-slate-700">Your name *</label>
            <input name="name" required={!loggedIn} className={field} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Email *</label>
            <input name="email" type="email" required={!loggedIn} className={field} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Password *</label>
            <input name="password" type="password" required={!loggedIn} minLength={8} className={field} />
            <p className="mt-1 text-xs text-slate-500">At least 8 characters.</p>
          </div>
        </fieldset>
      )}

      <SubmitButton pendingText="Submitting…" className="w-full rounded-lg bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
        Submit my request
      </SubmitButton>
      <p className="text-center text-xs text-slate-500">Free to submit. No payment until you approve your site.</p>
    </form>
  );
}
