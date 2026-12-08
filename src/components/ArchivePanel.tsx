import { restoreVersion } from "@/lib/actions/projects";
import { SubmitButton } from "@/components/SubmitButton";

type ArchiveItem = { id: string; label: string; createdAt: Date };

// Shows saved old versions of the site with a one-click restore.
// `cap` is the max kept per project (older ones are pruned automatically).
export function ArchivePanel({
  archives,
  cap,
  canRestore,
}: {
  archives: ArchiveItem[];
  cap: number;
  canRestore: boolean;
}) {
  if (archives.length === 0) return null;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-sm">Version archive</h2>
        <span className="text-xs text-slate-400">
          {archives.length}/{cap} kept
        </span>
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Older versions are saved here. When the archive is full, the oldest is removed.
      </p>
      <ul className="mt-3 space-y-2">
        {archives.map((a) => (
          <li
            key={a.id}
            className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2"
          >
            <div className="min-w-0">
              <div className="truncate text-sm text-slate-700">{a.label}</div>
              <div className="text-[11px] text-slate-400">
                {new Date(a.createdAt).toLocaleString()}
              </div>
            </div>
            {canRestore && (
              <form action={restoreVersion.bind(null, a.id)}>
                <SubmitButton
                  pendingText="Restoring…"
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-400 hover:text-brand-700 disabled:opacity-60"
                >
                  Restore
                </SubmitButton>
              </form>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
