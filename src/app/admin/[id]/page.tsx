import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { generateDraft } from "@/lib/actions/projects";
import { StatusBadge, HostingBadge } from "@/components/StatusBadge";
import { Chat } from "@/components/Chat";
import { PreviewFrame } from "@/components/PreviewFrame";
import { AdminEditor } from "@/components/AdminEditor";
import { ArchivePanel } from "@/components/ArchivePanel";
import { SubmitButton } from "@/components/SubmitButton";
import { hourlyRate } from "@/lib/pricing";
import { aiStatus } from "@/lib/ai";
import { fullHostname } from "@/lib/hosting";
import { archiveCap } from "@/lib/archive";

export default async function AdminProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/portal");

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      customer: true,
      messages: { include: { author: true }, orderBy: { createdAt: "asc" } },
      events: { orderBy: { createdAt: "desc" } },
      hosting: true,
      revisions: { orderBy: { round: "desc" } },
      archives: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!project) notFound();

  const hasDraft = project.generatedHtml.length > 0;
  const ai = aiStatus();
  const openRevision = project.revisions.find((r) =>
    ["REQUESTED", "IN_PROGRESS", "PRICED"].includes(r.status)
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/admin" className="text-sm text-brand-600">← Dashboard</Link>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{project.businessName}</h1>
          <p className="text-sm text-slate-500">
            {project.customer.name} · {project.customer.email}
          </p>
        </div>
        <div className="flex gap-2">
          <HostingBadge status={project.hostingStatus} />
          <StatusBadge status={project.status} />
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Left: brief + generate + editor */}
        <div className="space-y-6">
          {openRevision && (
            <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/60 p-5">
              <h2 className="font-semibold text-amber-800">
                Open change request #{openRevision.round}
              </h2>
              <p className="mt-2 text-sm text-slate-700">{openRevision.description}</p>
              <p className="mt-2 text-xs text-amber-700">
                Make the changes below, then set a quote — it will be billed as a separate change fee.
                {openRevision.status === "PRICED" && " (Quote sent — waiting on the customer.)"}
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm">
            <h2 className="font-semibold">Customer brief</h2>
            <dl className="mt-3 space-y-2 text-slate-600">
              <Row label="Goal" value={project.goal} />
              <Row label="Industry" value={project.industry} />
              <Row label="Pages" value={project.pages} />
              <Row label="Style" value={project.styleNotes} />
              <Row label="Contact" value={project.contactInfo} />
              <Row label="Extra" value={project.extraNotes} />
            </dl>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">AI generation</h2>
              <span className={`text-xs ${ai.live ? "text-emerald-600" : "text-amber-600"}`}>
                {ai.label}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {hasDraft
                ? "Re-generate to replace the current draft, or edit it below."
                : "Generate the first draft from the brief, then refine it."}
            </p>
            {project.aiNotes && <p className="mt-2 text-xs text-slate-400">{project.aiNotes}</p>}
            <form action={generateDraft.bind(null, project.id)} className="mt-3">
              <SubmitButton pendingText="Generating…">
                {hasDraft ? "Re-generate draft" : "Generate first draft"}
              </SubmitButton>
            </form>
          </div>

          <AdminEditor
            projectId={project.id}
            html={project.generatedHtml}
            hoursSpent={project.hoursSpent}
            difficulty={project.difficulty}
            hourlyRate={hourlyRate()}
            currentPriceDollars={project.priceCents ? project.priceCents / 100 : undefined}
            priceNote={project.priceNote}
          />
        </div>

        {/* Right: preview + chat */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold">Preview</h2>
            <div className="mt-3">
              <PreviewFrame projectId={project.id} hasContent={hasDraft} />
            </div>
            {project.hostingStatus === "ACTIVE" && project.subdomain && (
              <p className="mt-3 text-sm text-emerald-700">
                Live at {fullHostname(project.subdomain)}
              </p>
            )}
          </div>

          <Chat
            projectId={project.id}
            messages={project.messages}
            currentUserId={user.id}
            subtitle={`Chat with ${project.customer.name}.`}
          />

          <ArchivePanel archives={project.archives} cap={archiveCap()} canRestore={true} />

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-sm">Activity</h2>
            <ul className="mt-3 space-y-2 text-xs text-slate-500">
              {project.events.map((e) => (
                <li key={e.id} className="flex justify-between gap-2">
                  <span>{e.detail || e.kind}</span>
                  <span className="shrink-0 text-slate-400">
                    {new Date(e.createdAt).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div>
      <dt className="font-medium text-slate-700">{label}</dt>
      <dd className="whitespace-pre-wrap">{value}</dd>
    </div>
  );
}
