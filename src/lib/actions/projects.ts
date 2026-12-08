"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  getCurrentUser,
  requireUser,
  requireAdmin,
  hashPassword,
  createSession,
} from "@/lib/auth";
import { generateWebsite, generateTutorial, type Brief } from "@/lib/ai";
import { suggestBuildPriceCents, hostingPriceCents } from "@/lib/pricing";
import { reserveSubdomain } from "@/lib/hosting";
import { archiveCurrent } from "@/lib/archive";
import type { Project } from "@prisma/client";

export type ActionState = { error?: string } | undefined;

function briefOf(p: Project): Brief {
  return {
    businessName: p.businessName,
    industry: p.industry,
    goal: p.goal,
    pages: p.pages,
    styleNotes: p.styleNotes,
    contactInfo: p.contactInfo,
    extraNotes: p.extraNotes,
  };
}

async function event(projectId: string, kind: string, detail = "") {
  await prisma.projectEvent.create({ data: { projectId, kind, detail } });
}

// The open change-request round for a project, if any (not yet paid or declined).
export async function activeRevision(projectId: string) {
  return prisma.projectRevision.findFirst({
    where: { projectId, status: { in: ["REQUESTED", "IN_PROGRESS", "PRICED"] } },
    orderBy: { round: "desc" },
  });
}

// Verify the current user owns the project (or is admin). Returns the project.
async function authorizeProject(projectId: string, opts: { adminOnly?: boolean } = {}) {
  const user = await requireUser();
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new Error("NOT_FOUND");
  if (opts.adminOnly && user.role !== "ADMIN") throw new Error("FORBIDDEN");
  if (user.role !== "ADMIN" && project.customerId !== user.id) throw new Error("FORBIDDEN");
  return { user, project };
}

// ---------------------------------------------------------------------------
// 1. Customer submits a request (public). Creates an account inline if needed.
// ---------------------------------------------------------------------------
export async function submitRequest(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const get = (k: string) => String(formData.get(k) || "").trim();

  const businessName = get("businessName");
  const industry = get("industry");
  const goal = get("goal");
  const pages = get("pages");
  const styleNotes = get("styleNotes");
  const contactInfo = get("contactInfo");
  const extraNotes = get("extraNotes");

  if (!businessName || !goal || !pages) {
    return { error: "Business name, goal, and pages are required." };
  }

  let user = await getCurrentUser();

  // Not logged in -> create an account from the included fields.
  if (!user) {
    const name = get("name");
    const email = get("email").toLowerCase();
    const password = String(formData.get("password") || "");
    if (!name || !email || !password) {
      return { error: "Please fill in your name, email, and a password to create your account." };
    }
    if (password.length < 8) return { error: "Password must be at least 8 characters." };
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return { error: "That email already has an account. Log in first, then submit your request." };
    }
    const created = await prisma.user.create({
      data: { name, email, passwordHash: await hashPassword(password) },
    });
    await createSession(created.id);
    user = { id: created.id, email: created.email, name: created.name, role: created.role };
  }

  const project = await prisma.project.create({
    data: {
      customerId: user.id,
      businessName,
      industry: industry || "General",
      goal,
      pages,
      styleNotes: styleNotes || "Clean and modern",
      contactInfo: contactInfo || "",
      extraNotes,
    },
  });
  await event(project.id, "created", `Request submitted for "${businessName}".`);
  redirect(`/portal/${project.id}`);
}

// ---------------------------------------------------------------------------
// 2. Team generates the AI draft.
// ---------------------------------------------------------------------------
export async function generateDraft(projectId: string): Promise<void> {
  const { project } = await authorizeProject(projectId, { adminOnly: true });
  // If there's an open change request, feed it to the generator so the draft reflects it.
  const rev = await activeRevision(projectId);
  const prevStatus = project.status;
  await prisma.project.update({ where: { id: projectId }, data: { status: "GENERATING" } });
  try {
    const { html, notes } = await generateWebsite(briefOf(project), rev?.description);
    await prisma.project.update({
      where: { id: projectId },
      data: { generatedHtml: html, aiNotes: notes, status: "IN_REVIEW" },
    });
    await event(projectId, "generated", notes);
  } catch (err) {
    // Don't strand the project in GENERATING if the provider fails (common with free models).
    const message = err instanceof Error ? err.message : "Generation failed.";
    await prisma.project.update({
      where: { id: projectId },
      data: { status: prevStatus === "SUBMITTED" ? "SUBMITTED" : "IN_REVIEW", aiNotes: message },
    });
    await event(projectId, "generate_failed", message);
  }
  revalidatePath(`/admin/${projectId}`);
  revalidatePath(`/portal/${projectId}`);
}

// ---------------------------------------------------------------------------
// 3. Team edits the site / effort tracking.
// ---------------------------------------------------------------------------
export async function saveEdits(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const projectId = String(formData.get("projectId") || "");
  await authorizeProject(projectId, { adminOnly: true });
  const html = String(formData.get("generatedHtml") || "");
  const hoursSpent = Number(formData.get("hoursSpent") || 0);
  const difficulty = Number(formData.get("difficulty") || 2);
  await prisma.project.update({
    where: { id: projectId },
    data: {
      generatedHtml: html,
      hoursSpent: isNaN(hoursSpent) ? 0 : hoursSpent,
      difficulty: isNaN(difficulty) ? 2 : difficulty,
      status: "IN_REVIEW",
    },
  });
  await event(projectId, "edited", `Saved manual edits (${hoursSpent}h, difficulty ${difficulty}).`);
  revalidatePath(`/admin/${projectId}`);
  revalidatePath(`/portal/${projectId}`);
  return { error: undefined };
}

// ---------------------------------------------------------------------------
// 4. Team sets the price -> customer is asked to decide.
// ---------------------------------------------------------------------------
export async function setPrice(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const projectId = String(formData.get("projectId") || "");
  await authorizeProject(projectId, { adminOnly: true });
  const dollars = Number(formData.get("price") || 0);
  if (!dollars || dollars <= 0) return { error: "Enter a price greater than 0." };
  const priceNote = String(formData.get("priceNote") || "");
  const priceCents = Math.round(dollars * 100);

  // If there's an open change request, this quote is for that round.
  const rev = await activeRevision(projectId);
  if (rev) {
    await prisma.projectRevision.update({
      where: { id: rev.id },
      data: { priceCents, priceNote, status: "PRICED" },
    });
  }

  await prisma.project.update({
    where: { id: projectId },
    data: { priceCents, priceNote, status: "PRICED" },
  });
  await event(
    projectId,
    "priced",
    rev ? `Change request #${rev.round} quoted at $${dollars.toFixed(2)}.` : `Price set to $${dollars.toFixed(2)}.`
  );
  revalidatePath(`/admin/${projectId}`);
  revalidatePath(`/portal/${projectId}`);
  return { error: undefined };
}

// Suggested price helper used by the admin UI.
export async function suggestPrice(projectId: string): Promise<number> {
  const { project } = await authorizeProject(projectId, { adminOnly: true });
  return suggestBuildPriceCents(project.hoursSpent, project.difficulty);
}

// ---------------------------------------------------------------------------
// 5. Either party sends a chat message.
// ---------------------------------------------------------------------------
export async function sendMessage(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const projectId = String(formData.get("projectId") || "");
  const { user } = await authorizeProject(projectId);
  const body = String(formData.get("body") || "").trim();
  if (!body) return { error: undefined };
  await prisma.message.create({ data: { projectId, authorId: user.id, body } });
  revalidatePath(`/admin/${projectId}`);
  revalidatePath(`/portal/${projectId}`);
  return { error: undefined };
}

// ---------------------------------------------------------------------------
// 6. Customer pays (or declines). Payment is simulated here.
// ---------------------------------------------------------------------------
export async function payAndDeliver(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const projectId = String(formData.get("projectId") || "");
  const { project } = await authorizeProject(projectId);
  if (project.status !== "PRICED" && project.status !== "PAID") {
    return { error: "This project isn't ready for payment yet." };
  }
  if (!project.priceCents) return { error: "No price has been set yet." };

  // --- Paying for a post-delivery change request ---
  const rev = await activeRevision(projectId);
  if (rev) {
    await prisma.projectRevision.update({
      where: { id: rev.id },
      data: { status: "PAID", paidAt: new Date(), priceCents: project.priceCents },
    });
    await event(projectId, "revision_paid", `Change request #${rev.round} paid (simulated).`);
    // The site changed, so refresh the tutorial; keep the existing hosting/subdomain.
    const tutorial = await generateTutorial(briefOf(project), project.subdomain ?? undefined);
    await prisma.project.update({
      where: { id: projectId },
      data: { tutorialMd: tutorial, status: "DELIVERED" },
    });
    await event(projectId, "delivered", "Updated website delivered.");
    revalidatePath(`/portal/${projectId}`);
    revalidatePath(`/admin/${projectId}`);
    return { error: undefined };
  }

  const wantsHosting = formData.get("hosting") === "on";
  const plan = (String(formData.get("plan") || "MONTHLY") === "YEARLY" ? "YEARLY" : "MONTHLY") as
    | "MONTHLY"
    | "YEARLY";

  // --- Simulated one-time payment success ---
  await prisma.project.update({
    where: { id: projectId },
    data: { status: "PAID", paidAt: new Date() },
  });
  await event(projectId, "paid", "One-time build payment received (simulated).");

  // --- Generate the setup tutorial ---
  let subdomain: string | undefined;

  if (wantsHosting) {
    subdomain = await reserveSubdomain(project.businessName);
    const priceCents = hostingPriceCents(plan);
    const renewsAt = new Date();
    if (plan === "YEARLY") renewsAt.setFullYear(renewsAt.getFullYear() + 1);
    else renewsAt.setMonth(renewsAt.getMonth() + 1);

    await prisma.hostingSubscription.create({
      data: { projectId, plan, status: "ACTIVE", priceCents, renewsAt },
    });
    await prisma.project.update({
      where: { id: projectId },
      data: { hostingStatus: "ACTIVE", subdomain },
    });
    await event(projectId, "hosting_active", `Hosting active on ${subdomain} (${plan}).`);
  }

  const tutorial = await generateTutorial(briefOf(project), subdomain);
  await prisma.project.update({
    where: { id: projectId },
    data: { tutorialMd: tutorial, status: "DELIVERED" },
  });
  await event(projectId, "delivered", "Website and setup tutorial delivered.");

  revalidatePath(`/portal/${projectId}`);
  revalidatePath(`/admin/${projectId}`);
  return { error: undefined };
}

export async function declineProject(projectId: string): Promise<void> {
  await authorizeProject(projectId);
  const rev = await activeRevision(projectId);
  if (rev) {
    // Declining a change quote leaves the already-delivered site intact.
    await prisma.projectRevision.update({ where: { id: rev.id }, data: { status: "DECLINED" } });
    await prisma.project.update({ where: { id: projectId }, data: { status: "DELIVERED" } });
    await event(projectId, "revision_declined", `Change request #${rev.round} declined.`);
  } else {
    await prisma.project.update({ where: { id: projectId }, data: { status: "DECLINED" } });
    await event(projectId, "declined", "Customer declined the quote.");
  }
  revalidatePath(`/portal/${projectId}`);
  revalidatePath(`/admin/${projectId}`);
}

// ---------------------------------------------------------------------------
// 7. Customer requests changes after delivery -> a new paid revision round.
// ---------------------------------------------------------------------------
export async function requestChanges(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const projectId = String(formData.get("projectId") || "");
  const { user, project } = await authorizeProject(projectId);
  if (project.status !== "DELIVERED") {
    return { error: "You can request changes once your website has been delivered." };
  }
  if (await activeRevision(projectId)) {
    return { error: "There's already an open change request on this project." };
  }
  const description = String(formData.get("description") || "").trim();
  if (!description) return { error: "Please describe what you'd like changed." };

  // Snapshot the current site so the old version isn't lost.
  const last = await prisma.projectRevision.findFirst({
    where: { projectId },
    orderBy: { round: "desc" },
  });
  const round = (last?.round ?? 0) + 1;
  await archiveCurrent(projectId, project.generatedHtml, project.tutorialMd, `Before change request #${round}`);

  await prisma.projectRevision.create({ data: { projectId, round, description, status: "REQUESTED" } });
  await prisma.project.update({
    where: { id: projectId },
    data: { status: "IN_REVIEW", priceCents: null, priceNote: "" },
  });
  await prisma.message.create({
    data: { projectId, authorId: user.id, body: `Change request #${round}: ${description}` },
  });
  await event(projectId, "change_requested", `Change request #${round} submitted.`);
  revalidatePath(`/portal/${projectId}`);
  revalidatePath(`/admin/${projectId}`);
  return { error: undefined };
}

// ---------------------------------------------------------------------------
// 8. Restore an archived version of the website.
// ---------------------------------------------------------------------------
export async function restoreVersion(archiveId: string): Promise<void> {
  const archive = await prisma.websiteArchive.findUnique({ where: { id: archiveId } });
  if (!archive) throw new Error("NOT_FOUND");
  const { project } = await authorizeProject(archive.projectId);
  // Snapshot the current site first so restoring doesn't lose it.
  await archiveCurrent(project.id, project.generatedHtml, project.tutorialMd, "Before restore");
  await prisma.project.update({
    where: { id: project.id },
    data: { generatedHtml: archive.html },
  });
  await event(project.id, "restored", `Restored archived version: "${archive.label}".`);
  revalidatePath(`/portal/${project.id}`);
  revalidatePath(`/admin/${project.id}`);
}

export async function cancelHosting(projectId: string): Promise<void> {
  await authorizeProject(projectId);
  await prisma.hostingSubscription.updateMany({
    where: { projectId },
    data: { status: "CANCELED", canceledAt: new Date() },
  });
  await prisma.project.update({ where: { id: projectId }, data: { hostingStatus: "CANCELED" } });
  await event(projectId, "hosting_canceled", "Hosting subscription canceled.");
  revalidatePath(`/portal/${projectId}`);
  revalidatePath(`/admin/${projectId}`);
}
