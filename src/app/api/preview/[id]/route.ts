import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

// Serves the raw generated HTML for a project.
// - Owners and admins can always view (used by the in-dashboard preview iframe).
// - Anyone can view once hosting is ACTIVE (this simulates the public hosted site).
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    select: {
      generatedHtml: true,
      customerId: true,
      hostingStatus: true,
      businessName: true,
    },
  });

  if (!project) {
    return new NextResponse("Not found", { status: 404 });
  }

  const isPublic = project.hostingStatus === "ACTIVE";
  if (!isPublic) {
    const user = await getCurrentUser();
    const allowed = user && (user.role === "ADMIN" || user.id === project.customerId);
    if (!allowed) return new NextResponse("Not authorized", { status: 403 });
  }

  const html =
    project.generatedHtml ||
    `<!DOCTYPE html><html><body style="font-family:system-ui;padding:2rem;color:#475569">
     <h1>${project.businessName}</h1><p>This site hasn't been generated yet.</p></body></html>`;

  return new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
