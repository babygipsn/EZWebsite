import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { StatusBadge, HostingBadge } from "@/components/StatusBadge";
import { formatMoney } from "@/lib/pricing";

const ORDER: Record<string, number> = {
  SUBMITTED: 0,
  GENERATING: 1,
  IN_REVIEW: 2,
  PRICED: 3,
  PAID: 4,
  DELIVERED: 5,
  DECLINED: 6,
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/portal");

  const projects = await prisma.project.findMany({
    include: { customer: true, _count: { select: { messages: true } } },
    orderBy: { updatedAt: "desc" },
  });

  const sorted = [...projects].sort((a, b) => (ORDER[a.status] ?? 9) - (ORDER[b.status] ?? 9));
  const openCount = projects.filter((p) => !["DELIVERED", "DECLINED"].includes(p.status)).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-2xl font-bold">Team dashboard</h1>
      <p className="text-slate-600 text-sm">
        {projects.length} projects · {openCount} need attention
      </p>

      <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Business</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Hosting</th>
              <th className="px-4 py-3 font-medium">Quote</th>
              <th className="px-4 py-3 font-medium">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/admin/${p.id}`} className="font-medium text-brand-700 hover:underline">
                    {p.businessName}
                  </Link>
                  <div className="text-xs text-slate-400">{p._count.messages} messages</div>
                </td>
                <td className="px-4 py-3 text-slate-600">{p.customer.name}</td>
                <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                <td className="px-4 py-3"><HostingBadge status={p.hostingStatus} /></td>
                <td className="px-4 py-3 text-slate-600">
                  {p.priceCents ? formatMoney(p.priceCents) : "—"}
                </td>
                <td className="px-4 py-3 text-slate-400 text-xs">
                  {new Date(p.updatedAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                  No requests yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
