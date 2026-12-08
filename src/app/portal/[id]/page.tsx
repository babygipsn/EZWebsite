import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { StatusBadge, HostingBadge } from "@/components/StatusBadge";
import { Chat } from "@/components/Chat";
import { PreviewFrame } from "@/components/PreviewFrame";
import { PayPanel } from "@/components/PayPanel";
import { RequestChangesPanel } from "@/components/RequestChangesPanel";
import { ArchivePanel } from "@/components/ArchivePanel";
import { renderMarkdown } from "@/lib/markdown";
import { formatMoney, hostingMonthlyCents, hostingYearlyCents } from "@/lib/pricing";
import { fullHostname } from "@/lib/hosting";
import { archiveCap } from "@/lib/archive";

export default async function PortalProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      messages: { include: { author: true }, orderBy: { createdAt: "asc" } },
      events: { orderBy: { createdAt: "desc" } },
      hosting: true,
      revisions: { orderBy: { round: "desc" } },
      archives: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!project) notFound();
  if (user.role !== "ADMIN" && project.customerId !== user.id) notFound();

  const delivered = project.status === "DELIVERED" || project.status === "PAID";
  const hasDraft = project.generatedHtml.length > 0;

  const openRevision = project.revisions.find((r) =>
    ["REQUESTED", "IN_PROGRESS", "PRICED"].includes(r.status)
  );
  const paidRevisions = project.revisions.filter((r) => r.status === "PAID");
  const isRevisionQuote = project.status === "PRICED" && Boolean(openRevision);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/portal" className="text-sm text-brand-600">← All projects</Link>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{project.businessName}</h1>
        <div className="flex gap-2">
          <HostingBadge status={project.hostingStatus} />
          <StatusBadge status={project.status} />
        </div>
      </div>
      <p className="mt-1 text-slate-600">{project.goal}</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Live preview</h2>
              {project.status === "GENERATING" && (
                <span className="text-sm text-amber-600">Building your draft…</span>
              )}
            </div>
            <div className="mt-3">
              <PreviewFrame projectId={project.id} hasContent={hasDraft} />
            </div>
            {hasDraft && !delivered && (
              <p className="mt-3 text-sm text-slate-500">
                Want changes? Just describe them in the chat and we&apos;ll update your site.
              </p>
            )}
          </div>

          {delivered && project.tutorialMd && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">
              <h2 className="font-semibold text-emerald-800">Your setup tutorial</h2>
              <div
                className="prose-tutorial mt-3"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(project.tutorialMd) }}
              />
              <a
                href={`/api/download/${project.id}`}
                className="mt-4 inline-block rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Download website (index.html)
              </a>
            </div>
          )}

          <Chat
            projectId={project.id}
            messages={project.messages}
            currentUserId={user.id}
            subtitle="Chat with the EZWebsite team about your site."
          />
        </div>

        {/* Side column */}
        <div className="space-y-6">
          {project.status === "PRICED" && project.priceCents && (
            <PayPanel
              projectId={project.id}
              priceLabel={formatMoney(project.priceCents)}
              priceNote={project.priceNote}
              monthlyLabel={formatMoney(hostingMonthlyCents())}
              yearlyLabel={formatMoney(hostingYearlyCents())}
              showHosting={!isRevisionQuote && project.hostingStatus !== "ACTIVE"}
              heading={isRevisionQuote ? "Your changes are ready" : "Your quote is ready"}
              blurb={
                isRevisionQuote
                  ? "Approve and pay to apply the requested changes to your live site. Decline to keep your current version unchanged."
                  : "One-time payment for your finished website plus an AI-written setup tutorial. Pay only if you want it — there's no obligation."
              }
            />
          )}

          {/* Change request submitted, awaiting the team's quote */}
          {openRevision && project.status !== "PRICED" && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 text-sm">
              <h2 className="font-semibold text-amber-800">Change request #{openRevision.round}</h2>
              <p className="mt-2 text-slate-700">{openRevision.description}</p>
              <p className="mt-2 text-amber-700">
                We&apos;ve saved your current site and are preparing a quote for these changes.
                You&apos;ll be able to approve or decline it here.
              </p>
            </div>
          )}

          {/* Request changes after delivery */}
          {delivered && !openRevision && <RequestChangesPanel projectId={project.id} />}

          {project.status === "DECLINED" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
              You declined this quote, so the project is closed. Changed your mind? Send us a message
              and we can reopen it.
            </div>
          )}

          {delivered && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold">Delivery</h2>
              <p className="mt-2 text-sm text-slate-600">
                Paid {project.paidAt ? new Date(project.paidAt).toLocaleDateString() : ""} ·{" "}
                {project.priceCents ? formatMoney(project.priceCents) : ""}
              </p>
              {project.hostingStatus === "ACTIVE" && project.subdomain && (
                <div className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm">
                  <div className="font-medium text-emerald-800">Your site is live 🎉</div>
                  <a
                    href={`/api/preview/${project.id}`}
                    target="_blank"
                    rel="noopener"
                    className="text-brand-600 break-all"
                  >
                    {fullHostname(project.subdomain)}
                  </a>
                  {project.hosting && (
                    <div className="mt-1 text-emerald-700">
                      {project.hosting.plan === "YEARLY" ? "Yearly" : "Monthly"} plan ·{" "}
                      {formatMoney(project.hosting.priceCents)} · renews{" "}
                      {new Date(project.hosting.renewsAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
              )}

              {paidRevisions.length > 0 && (
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <h3 className="text-xs font-semibold text-slate-500">Paid changes</h3>
                  <ul className="mt-2 space-y-1 text-xs text-slate-600">
                    {paidRevisions.map((r) => (
                      <li key={r.id} className="flex justify-between gap-2">
                        <span className="truncate">#{r.round} {r.description}</span>
                        <span className="shrink-0 text-slate-400">
                          {r.priceCents ? formatMoney(r.priceCents) : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <ArchivePanel archives={project.archives} cap={archiveCap()} canRestore={delivered} />

          {/* Brief recap */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm">
            <h2 className="font-semibold">Your brief</h2>
            <dl className="mt-3 space-y-2 text-slate-600">
              <Detail label="Industry" value={project.industry} />
              <Detail label="Pages" value={project.pages} />
              <Detail label="Style" value={project.styleNotes} />
              <Detail label="Contact" value={project.contactInfo} />
            </dl>
          </div>

          {/* Timeline */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-sm">Activity</h2>
            <ul className="mt-3 space-y-2 text-xs text-slate-500">
              {project.events.map((e) => (
                <li key={e.id} className="flex justify-between gap-2">
                  <span>{e.detail || e.kind}</span>
                  <span className="shrink-0 text-slate-400">
                    {new Date(e.createdAt).toLocaleDateString()}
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

function Detail({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div>
      <dt className="font-medium text-slate-700">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
