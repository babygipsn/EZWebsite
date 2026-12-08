export function PreviewFrame({ projectId, hasContent }: { projectId: string; hasContent: boolean }) {
  if (!hasContent) {
    return (
      <div className="flex h-96 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-500">
        Your website preview will appear here once we&apos;ve built the first draft.
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <div className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-100 px-3 py-2">
        <span className="h-3 w-3 rounded-full bg-rose-400" />
        <span className="h-3 w-3 rounded-full bg-amber-400" />
        <span className="h-3 w-3 rounded-full bg-emerald-400" />
        <a
          href={`/api/preview/${projectId}`}
          target="_blank"
          rel="noopener"
          className="ml-auto text-xs font-medium text-brand-600 hover:underline"
        >
          Open full preview ↗
        </a>
      </div>
      <iframe
        title="Website preview"
        src={`/api/preview/${projectId}`}
        className="h-[640px] w-full bg-white"
      />
    </div>
  );
}
