import type { ProjectStatus, HostingStatus } from "@prisma/client";

const PROJECT_STYLES: Record<ProjectStatus, { label: string; cls: string }> = {
  SUBMITTED: { label: "Submitted", cls: "bg-slate-100 text-slate-700" },
  GENERATING: { label: "Generating", cls: "bg-amber-100 text-amber-800" },
  IN_REVIEW: { label: "In review", cls: "bg-blue-100 text-blue-800" },
  PRICED: { label: "Quote ready", cls: "bg-purple-100 text-purple-800" },
  PAID: { label: "Paid", cls: "bg-emerald-100 text-emerald-800" },
  DECLINED: { label: "Declined", cls: "bg-rose-100 text-rose-700" },
  DELIVERED: { label: "Delivered", cls: "bg-emerald-100 text-emerald-800" },
};

const HOSTING_STYLES: Record<HostingStatus, { label: string; cls: string }> = {
  NONE: { label: "No hosting", cls: "bg-slate-100 text-slate-600" },
  PENDING: { label: "Hosting pending", cls: "bg-amber-100 text-amber-800" },
  ACTIVE: { label: "Hosted", cls: "bg-emerald-100 text-emerald-800" },
  PAST_DUE: { label: "Past due", cls: "bg-rose-100 text-rose-700" },
  CANCELED: { label: "Hosting canceled", cls: "bg-slate-100 text-slate-600" },
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const s = PROJECT_STYLES[status];
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${s.cls}`}>{s.label}</span>;
}

export function HostingBadge({ status }: { status: HostingStatus }) {
  const s = HOSTING_STYLES[status];
  if (status === "NONE") return null;
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${s.cls}`}>{s.label}</span>;
}
