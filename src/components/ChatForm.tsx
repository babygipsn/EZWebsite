"use client";

import { useActionState, useEffect, useRef } from "react";
import { sendMessage, type ActionState } from "@/lib/actions/projects";
import { SubmitButton } from "@/components/SubmitButton";

export function ChatForm({ projectId }: { projectId: string }) {
  const [, action] = useActionState<ActionState, FormData>(sendMessage, undefined);
  const ref = useRef<HTMLFormElement>(null);

  // Clear the textarea after a successful submit.
  useEffect(() => {
    ref.current?.reset();
  });

  return (
    <form
      ref={ref}
      action={action}
      className="mt-3 flex gap-2"
    >
      <input type="hidden" name="projectId" value={projectId} />
      <input
        name="body"
        required
        autoComplete="off"
        placeholder="Type a message…"
        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
      />
      <SubmitButton pendingText="Sending…">Send</SubmitButton>
    </form>
  );
}
