"use client";

import { useActionState, useState } from "react";
import { requestChanges, type ActionState } from "@/lib/actions/projects";
import { SubmitButton } from "@/components/SubmitButton";

export function RequestChangesPanel({ projectId }: { projectId: string }) {
  const [state, action] = useActionState<ActionState, FormData>(requestChanges, undefined);
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold">Need changes?</h2>
      <p className="mt-1 text-sm text-slate-600">
        Your site is delivered, but you can always ask for updates. We&apos;ll save your current
        version, make the changes, and send you a separate quote for the work.
      </p>

      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="mt-3 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Request changes
        </button>
      ) : (
        <form action={action} className="mt-3 space-y-3">
          <input type="hidden" name="projectId" value={projectId} />
          {state?.error && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.error}</p>
          )}
          <textarea
            name="description"
            required
            rows={3}
            placeholder="e.g. Add an online booking button and update our opening hours."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
          <div className="flex gap-2">
            <SubmitButton pendingText="Submitting…">Submit change request</SubmitButton>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-sm text-slate-500 hover:text-slate-700"
            >
              Cancel
            </button>
          </div>
          <p className="text-xs text-slate-400">
            We&apos;ll quote the work first — you only pay if you approve the new quote.
          </p>
        </form>
      )}
    </div>
  );
}
