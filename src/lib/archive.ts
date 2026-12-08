import { prisma } from "./db";

// How many old website versions we keep per project before pruning the oldest.
export function archiveCap(): number {
  const n = Number(process.env.ARCHIVE_MAX_PER_PROJECT || 10);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 10;
}

// Save a snapshot of the current site, then prune to the cap.
export async function archiveCurrent(
  projectId: string,
  html: string,
  tutorialMd: string,
  label: string
): Promise<void> {
  if (!html) return; // nothing to snapshot
  await prisma.websiteArchive.create({ data: { projectId, html, tutorialMd, label } });
  await pruneArchive(projectId);
}

// Keep only the newest `archiveCap()` snapshots for a project.
export async function pruneArchive(projectId: string): Promise<void> {
  const cap = archiveCap();
  const all = await prisma.websiteArchive.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
    select: { id: true },
  });
  if (all.length <= cap) return;
  const toDelete = all.slice(cap).map((a) => a.id);
  await prisma.websiteArchive.deleteMany({ where: { id: { in: toDelete } } });
}
