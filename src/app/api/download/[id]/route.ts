import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { slugifySubdomain } from "@/lib/hosting";

// Lets a paying customer (or admin) download their finished site as index.html.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Not authorized", { status: 403 });

  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return new NextResponse("Not found", { status: 404 });

  const allowed = user.role === "ADMIN" || user.id === project.customerId;
  if (!allowed) return new NextResponse("Not authorized", { status: 403 });

  const paid = project.status === "PAID" || project.status === "DELIVERED";
  if (!paid) return new NextResponse("Payment required", { status: 402 });

  const filename = `${slugifySubdomain(project.businessName)}-index.html`;
  return new NextResponse(project.generatedHtml, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
