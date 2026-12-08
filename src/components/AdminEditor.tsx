"use client";

import { useActionState, useState } from "react";
import { saveEdits, setPrice, type ActionState } from "@/lib/actions/projects";
import { SubmitButton } from "@/components/SubmitButton";

const MULT: Record<number, number> = { 1: 0.9, 2: 1.0, 3: 1.25, 4: 1.6, 5: 2.0 };

export function AdminEditor({
  projectId,
  html,
  hoursSpent,
  difficulty,
  hourlyRate,
  currentPriceDollars,
  priceNote,
}: {
  projectId: string;
  html: string;
  hoursSpent: number;
  difficulty: number;
  hourlyRate: number;
  currentPriceDollars?: number;
  priceNote: string;
}) {
  const [editState, editAction] = useActionState<ActionState, FormData>(saveEdits, undefined);
  const [priceState, priceAction] = useActionState<ActionState, FormData>(setPrice, undefined);

  const [hours, setHours] = useState(hoursSpent);
  const [diff, setDiff] = useState(difficulty);

  const suggested = Math.max(hours * hourlyRate * (MULT[diff] ?? 1), 99);

  return (
    <div className="space-y-6">
      {/* Editor */}
      <form action={editAction} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Website source (HTML)</h2>
          {editState && !editState.error && <span className="text-xs text-emerald-600">Saved ✓</span>}
        </div>
        <input type="hidden" name="projectId" value={projectId} />
        <textarea
          name="generatedHtml"
          defaultValue={html}
          rows={16}
          spellCheck={false}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs focus:border-brand-500 focus:outline-none"
        />
        <div className="grid grid-cols-2 gap-4">
          <label className="text-sm">
            <span className="font-medium text-slate-700">Hours spent</span>
            <input
              name="hoursSpent"
              type="number"
              step="0.25"
              min="0"
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            <span className="font-medium text-slate-700">Difficulty (1–5, ×{MULT[diff]})</span>
            <input
              name="difficulty"
              type="number"
              min="1"
              max="5"
              value={diff}
              onChange={(e) => setDiff(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
        </div>
        <SubmitButton pendingText="Saving…">Save edits</SubmitButton>
      </form>

      {/* Pricing */}
      <form action={priceAction} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="font-semibold">Set the quote</h2>
        <input type="hidden" name="projectId" value={projectId} />
        <p className="text-sm text-slate-600">
          Suggested from effort:{" "}
          <span className="font-semibold text-brand-700">${suggested.toFixed(2)}</span>{" "}
          <span className="text-slate-400">
            ({hours}h × ${hourlyRate} × {MULT[diff] ?? 1})
          </span>
        </p>
        {priceState?.error && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{priceState.error}</p>
        )}
        <div className="flex gap-3">
          <label className="flex-1 text-sm">
            <span className="font-medium text-slate-700">Quote price ($)</span>
            <input
              name="price"
              type="number"
              step="0.01"
              min="0"
              defaultValue={currentPriceDollars ?? Number(suggested.toFixed(2))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
        </div>
        <label className="block text-sm">
          <span className="font-medium text-slate-700">Note to customer (optional)</span>
          <input
            name="priceNote"
            defaultValue={priceNote}
            placeholder="Includes 3 rounds of revisions and a contact form."
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <SubmitButton pendingText="Sending…">Send quote to customer</SubmitButton>
      </form>
    </div>
  );
}
