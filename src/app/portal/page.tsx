import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { StatusBadge, HostingBadge } from "@/components/StatusBadge";
import { formatMoney } from "@/lib/pricing";

export default async function PortalPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role === "ADMIN") redirect("/admin");

  const projects = await prisma.project.findMany({
    where: { customerId: user.id },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My projects</h1>
          <p className="text-slate-600 text-sm">Welcome back, {user.name}.</p>
        </div>
        <Link
          href="/request"
          className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          + New website
        </Link>
      </div>

      <div className="mt-8 space-y-4">
        {projects.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
            You don&apos;t have any projects yet.{" "}
            <Link href="/request" className="text-brand-600 font-medium">
              Start your first website
            </Link>
            .
          </div>
        )}
        {projects.map((p) => (
          <Link
            key={p.id}
            href={`/portal/${p.id}`}
            className="block rounded-2xl border border-slate-200 bg-white p-5 hover:border-brand-300"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">{p.businessName}</h2>
              <div className="flex gap-2">
                <HostingBadge status={p.hostingStatus} />
                <StatusBadge status={p.status} />
              </div>
            </div>
            <p className="mt-1 text-sm text-slate-500 line-clamp-1">{p.goal}</p>
            <p className="mt-2 text-xs text-slate-400">
              Updated {new Date(p.updatedAt).toLocaleDateString()}
              {p.priceCents ? ` · Quote ${formatMoney(p.priceCents)}` : ""}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
